import { InjectionToken } from '@angular/core';
import { Coupon } from '../models/cart.model';
import { InboxPost } from '../models/inbox.model';
import { CreateOrderInput, Order, OrderStatus } from '../models/order.model';
import { Category, ProductWithStock } from '../models/product.model';
import { AuthSession, CustomerProfile, LoginInput, RegisterInput } from '../models/user.model';

export interface StoreRepository {
  getCategories(): Promise<Category[]>;
  getProducts(options?: {
    categorySlug?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ items: ProductWithStock[]; total: number; hasMore: boolean }>;
  getFeaturedProducts(limit?: number): Promise<ProductWithStock[]>;
  getProductById(id: number): Promise<ProductWithStock | null>;
  getCoupons(): Promise<Coupon[]>;
  getCouponByCode(code: string): Promise<Coupon | null>;

  login(input: LoginInput): Promise<AuthSession>;
  register(input: RegisterInput): Promise<AuthSession>;
  getSession(): Promise<AuthSession | null>;
  logout(): Promise<void>;
  getCustomerById(id: number): Promise<CustomerProfile | null>;
  isEmailRegistered(email: string): Promise<boolean>;

  getOrdersByCustomer(customerId: number, status?: OrderStatus | OrderStatus[]): Promise<Order[]>;
  createOrder(input: CreateOrderInput): Promise<Order>;
  updateOrderStatus(orderId: number, status: OrderStatus): Promise<Order | null>;

  getInboxPosts(): Promise<InboxPost[]>;
  getInboxPostById(id: number): Promise<InboxPost | null>;
  getReadInboxIds(): Promise<number[]>;
  markInboxPostRead(postId: number): Promise<number[]>;

  resetAllData(): Promise<void>;
}

export const STORE_REPOSITORY = new InjectionToken<StoreRepository>('STORE_REPOSITORY');
