import { Injectable, inject } from '@angular/core';
import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_INBOX_POSTS,
  SEED_ORDERS,
  SEED_PRODUCTS,
} from '../data/seed-data';
import { Coupon } from '../models/cart.model';
import { InboxPost } from '../models/inbox.model';
import { CreateOrderInput, Order, OrderStatus } from '../models/order.model';
import { Category, Product, ProductWithStock, VariationWithStock } from '../models/product.model';
import { AuthSession, CustomerProfile, LoginInput, RegisterInput } from '../models/user.model';
import { StorageService } from './storage.service';
import { StoreRepository } from './store.repository';

const STORAGE_KEYS = {
  CUSTOMERS: 'alif_v2_customers',
  ORDERS: 'alif_v2_orders',
  SESSION: 'alif_v2_session',
  READ_INBOX: 'alif_v2_read_inbox',
  CART: 'alif_v2_cart',
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

@Injectable({ providedIn: 'root' })
export class LocalMockStoreRepository implements StoreRepository {
  private readonly storage = inject(StorageService);

  private async loadCustomers(): Promise<CustomerProfile[]> {
    const stored = await this.storage.getJson<CustomerProfile[]>(STORAGE_KEYS.CUSTOMERS);
    if (stored && stored.length > 0) {
      return stored;
    }
    const seeded = clone(SEED_CUSTOMERS);
    await this.storage.setJson(STORAGE_KEYS.CUSTOMERS, seeded);
    return seeded;
  }

  private async loadOrders(): Promise<Order[]> {
    const stored = await this.storage.getJson<Order[]>(STORAGE_KEYS.ORDERS);
    if (stored) {
      return stored;
    }
    const seeded = clone(SEED_ORDERS);
    await this.storage.setJson(STORAGE_KEYS.ORDERS, seeded);
    return seeded;
  }

  private computeKeepMap(orders: Order[]): Map<string, number> {
    const keepMap = new Map<string, number>();
    for (const order of orders) {
      if (order.status !== 'pending') {
        continue;
      }
      for (const item of order.lineItems) {
        const key = item.variationId
          ? `${item.productId}:${item.variationId}`
          : `${item.productId}`;
        keepMap.set(key, (keepMap.get(key) ?? 0) + item.quantity);

        if (item.variationId) {
          const parentKey = `${item.productId}`;
          keepMap.set(parentKey, (keepMap.get(parentKey) ?? 0) + item.quantity);
        }
      }
    }
    return keepMap;
  }

  private enrichProduct(product: Product, keepMap: Map<string, number>): ProductWithStock {
    const variations: VariationWithStock[] = product.variations.map((v) => {
      const keepQty = keepMap.get(`${product.id}:${v.id}`) ?? 0;
      const availableQty = Math.max(0, v.stockQuantity - keepQty);
      return {
        ...clone(v),
        keepQty,
        availableQty,
      };
    });

    const keepQty =
      variations.length > 0
        ? variations.reduce((sum, v) => sum + v.keepQty, 0)
        : (keepMap.get(`${product.id}`) ?? 0);

    const totalStock =
      variations.length > 0
        ? variations.reduce((sum, v) => sum + v.stockQuantity, 0)
        : product.stockQuantity;

    const availableQty = Math.max(0, totalStock - keepQty);

    return {
      ...clone(product),
      stockQuantity: totalStock,
      keepQty,
      availableQty,
      variations,
    };
  }

  async getCategories(): Promise<Category[]> {
    return clone(SEED_CATEGORIES);
  }

  async getProducts(options?: {
    categorySlug?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ items: ProductWithStock[]; total: number; hasMore: boolean }> {
    const orders = await this.loadOrders();
    const keepMap = this.computeKeepMap(orders);

    let filtered = SEED_PRODUCTS.filter((p) => p.inStock);

    if (options?.categorySlug) {
      filtered = filtered.filter((p) => p.categorySlugs.includes(options.categorySlug!));
    }

    if (options?.search && options.search.trim().length > 0) {
      const q = options.search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.categoryNames.some((c) => c.toLowerCase().includes(q)) ||
          p.shortDescription.toLowerCase().includes(q),
      );
    }

    const total = filtered.length;
    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? total;
    const start = (page - 1) * pageSize;
    const slice = filtered.slice(start, start + pageSize);

    return {
      items: slice.map((p) => this.enrichProduct(p, keepMap)),
      total,
      hasMore: start + slice.length < total,
    };
  }

  async getFeaturedProducts(limit = 5): Promise<ProductWithStock[]> {
    const orders = await this.loadOrders();
    const keepMap = this.computeKeepMap(orders);
    const featured = SEED_PRODUCTS.filter((p) => p.featured && p.inStock).slice(0, limit);
    return featured.map((p) => this.enrichProduct(p, keepMap));
  }

  async getProductById(id: number): Promise<ProductWithStock | null> {
    const product = SEED_PRODUCTS.find((p) => p.id === id);
    if (!product) {
      return null;
    }
    const orders = await this.loadOrders();
    const keepMap = this.computeKeepMap(orders);
    return this.enrichProduct(product, keepMap);
  }

  async getCoupons(): Promise<Coupon[]> {
    return clone(SEED_COUPONS);
  }

  async getCouponByCode(code: string): Promise<Coupon | null> {
    const normalized = code.trim().toUpperCase();
    const found = SEED_COUPONS.find((c) => c.code.toUpperCase() === normalized);
    return found ? clone(found) : null;
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const customers = await this.loadCustomers();
    const key = input.usernameOrEmail.trim().toLowerCase();
    const found = customers.find(
      (c) =>
        (c.email.toLowerCase() === key || c.username.toLowerCase() === key) &&
        c.password === input.password,
    );

    if (!found) {
      throw new Error('Username/Email atau password tidak sesuai.');
    }

    const session: AuthSession = {
      userId: found.id,
      username: found.username,
      email: found.email,
      firstName: found.firstName,
      lastName: found.lastName,
    };
    await this.storage.setJson(STORAGE_KEYS.SESSION, session);
    return session;
  }

  async register(input: RegisterInput): Promise<AuthSession> {
    const customers = await this.loadCustomers();
    const emailLower = input.email.trim().toLowerCase();
    if (customers.some((c) => c.email.toLowerCase() === emailLower)) {
      throw new Error('Email sudah terdaftar. Silakan gunakan email lain atau login.');
    }

    const nextId = customers.reduce((max, c) => Math.max(max, c.id), 10) + 1;
    const username = emailLower.split('@')[0] + nextId;
    const newCustomer: CustomerProfile = {
      id: nextId,
      username,
      email: emailLower,
      password: input.password,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      billingAddress: clone(input.billingAddress),
      shippingAddress: clone(input.shippingAddress),
    };

    customers.push(newCustomer);
    await this.storage.setJson(STORAGE_KEYS.CUSTOMERS, customers);

    const session: AuthSession = {
      userId: newCustomer.id,
      username: newCustomer.username,
      email: newCustomer.email,
      firstName: newCustomer.firstName,
      lastName: newCustomer.lastName,
    };
    await this.storage.setJson(STORAGE_KEYS.SESSION, session);
    return session;
  }

  async getSession(): Promise<AuthSession | null> {
    return this.storage.getJson<AuthSession>(STORAGE_KEYS.SESSION);
  }

  async logout(): Promise<void> {
    await this.storage.remove(STORAGE_KEYS.SESSION);
  }

  async getCustomerById(id: number): Promise<CustomerProfile | null> {
    const customers = await this.loadCustomers();
    const found = customers.find((c) => c.id === id);
    return found ? clone(found) : null;
  }

  async isEmailRegistered(email: string): Promise<boolean> {
    const customers = await this.loadCustomers();
    const normalized = email.trim().toLowerCase();
    return customers.some((c) => c.email.toLowerCase() === normalized);
  }

  async getOrdersByCustomer(
    customerId: number,
    status?: OrderStatus | OrderStatus[],
  ): Promise<Order[]> {
    const orders = await this.loadOrders();
    const statuses = status ? (Array.isArray(status) ? status : [status]) : null;
    return orders
      .filter((o) => o.customerId === customerId && (!statuses || statuses.includes(o.status)))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map((o) => clone(o));
  }

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const orders = await this.loadOrders();
    const nextId = orders.reduce((max, o) => Math.max(max, o.id), 5000) + 1;
    const isKeep = input.paymentMethodId === 'other_payment';
    const status: OrderStatus = isKeep ? 'pending' : 'on-hold';
    const totalPcs = input.lineItems.reduce((sum, item) => sum + item.quantity, 0);

    const newOrder: Order = {
      id: nextId,
      orderNumber: String(nextId),
      customerId: input.customerId,
      status,
      createdAt: new Date().toISOString(),
      paymentMethodId: input.paymentMethodId,
      paymentMethodTitle: input.paymentMethodTitle,
      paid: !isKeep,
      billing: clone(input.billing),
      shipping: clone(input.shipping),
      note: input.note.trim() || 'Pesanan via Aplikasi Ionic 9',
      lineItems: clone(input.lineItems),
      couponCode: input.couponCode,
      subtotal: input.subtotal,
      totalDiscount: input.totalDiscount,
      totalShipping: input.totalShipping,
      total: input.total,
      totalWeight: input.totalWeight,
      totalPcs,
    };

    orders.unshift(newOrder);
    await this.storage.setJson(STORAGE_KEYS.ORDERS, orders);
    return clone(newOrder);
  }

  async updateOrderStatus(orderId: number, status: OrderStatus): Promise<Order | null> {
    const orders = await this.loadOrders();
    const index = orders.findIndex((o) => o.id === orderId);
    if (index === -1) {
      return null;
    }

    const updated: Order = {
      ...orders[index],
      status,
      paid: status === 'on-hold' || status === 'processing' || status === 'completed',
      paymentMethodId: status === 'pending' ? 'other_payment' : 'bacs',
      paymentMethodTitle: status === 'pending' ? 'Keep' : 'Bank Transfer',
    };
    orders[index] = updated;
    await this.storage.setJson(STORAGE_KEYS.ORDERS, orders);
    return clone(updated);
  }

  async getInboxPosts(): Promise<InboxPost[]> {
    return clone(SEED_INBOX_POSTS).sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  }

  async getInboxPostById(id: number): Promise<InboxPost | null> {
    const found = SEED_INBOX_POSTS.find((p) => p.id === id);
    return found ? clone(found) : null;
  }

  async getReadInboxIds(): Promise<number[]> {
    const ids = await this.storage.getJson<number[]>(STORAGE_KEYS.READ_INBOX);
    return ids ?? [];
  }

  async markInboxPostRead(postId: number): Promise<number[]> {
    const current = await this.getReadInboxIds();
    if (!current.includes(postId)) {
      const updated = [...current, postId];
      await this.storage.setJson(STORAGE_KEYS.READ_INBOX, updated);
      return updated;
    }
    return current;
  }

  async resetAllData(): Promise<void> {
    await this.storage.clearKeys(Object.values(STORAGE_KEYS));
  }
}
