import { Injectable, computed, inject, signal } from '@angular/core';
import { CartAdjustment, CartItem, CartSummary, Coupon } from '../models/cart.model';
import { ProductWithStock, VariationWithStock } from '../models/product.model';
import { StorageService } from '../repositories/storage.service';
import { STORE_REPOSITORY } from '../repositories/store.repository';

const CART_STORAGE_KEY = 'alif_v2_cart';
const COUPON_STORAGE_KEY = 'alif_v2_coupon';

export interface CartActionResult {
  ok: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly repo = inject(STORE_REPOSITORY);
  private readonly storage = inject(StorageService);

  readonly items = signal<CartItem[]>([]);
  readonly appliedCoupon = signal<Coupon | null>(null);
  readonly initialized = signal(false);

  readonly itemCount = computed(() => this.items().length);
  readonly totalQty = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly totalWeight = computed(() =>
    this.items().reduce((sum, item) => sum + item.weight * item.quantity, 0),
  );
  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  );
  readonly discountAmount = computed(() =>
    this.calculateCouponDiscount(this.items(), this.appliedCoupon()),
  );
  readonly totalPrice = computed(() => Math.max(0, this.subtotal() - this.discountAmount()));

  readonly summary = computed<CartSummary>(() => ({
    itemCount: this.itemCount(),
    totalQty: this.totalQty(),
    subtotal: this.subtotal(),
    discountAmount: this.discountAmount(),
    totalPrice: this.totalPrice(),
    totalWeight: this.totalWeight(),
  }));

  async init(): Promise<void> {
    if (this.initialized()) {
      return;
    }
    const [saved, savedCoupon] = await Promise.all([
      this.storage.getJson<CartItem[]>(CART_STORAGE_KEY),
      this.storage.getJson<Coupon>(COUPON_STORAGE_KEY),
    ]);
    if (saved) {
      this.items.set(saved);
    }
    if (savedCoupon) {
      this.appliedCoupon.set(savedCoupon);
    }
    this.initialized.set(true);
  }

  private async persist(): Promise<void> {
    await this.storage.setJson(CART_STORAGE_KEY, this.items());
  }

  private buildKey(productId: number, variationId?: number): string {
    return variationId ? `${productId}:${variationId}` : `${productId}`;
  }

  async addProduct(
    product: ProductWithStock,
    variation?: VariationWithStock,
    qty = 1,
  ): Promise<CartActionResult> {
    const key = this.buildKey(product.id, variation?.id);
    const availableQty = variation ? variation.availableQty : product.availableQty;
    const currentItems = [...this.items()];
    const existingIndex = currentItems.findIndex((i) => i.key === key);
    const existingQty = existingIndex >= 0 ? currentItems[existingIndex].quantity : 0;

    if (availableQty <= 0) {
      return { ok: false, message: 'Maaf, stok sisa produk ini sedang habis (sedang di-keep).' };
    }

    if (existingQty + qty > availableQty) {
      return {
        ok: false,
        message: `Stok sisa hanya ${availableQty} pcs. Tidak dapat melebihi stok tersedia.`,
      };
    }

    if (existingIndex >= 0) {
      currentItems[existingIndex] = {
        ...currentItems[existingIndex],
        quantity: existingQty + qty,
      };
    } else {
      const variationLabel = variation
        ? variation.attributes.map((a) => a.option).join(' / ')
        : undefined;

      currentItems.push({
        key,
        productId: product.id,
        variationId: variation?.id,
        title: product.title,
        variationLabel,
        categorySlugs: [...product.categorySlugs],
        unitPrice: variation ? variation.price : product.price,
        weight: variation ? variation.weight : product.weight,
        quantity: qty,
        featuredSrc: variation?.image ?? product.featuredSrc,
      });
    }

    this.items.set(currentItems);
    await this.persist();
    return {
      ok: true,
      message: `${product.title} ditambahkan ke keranjang.`,
    };
  }

  async updateQuantity(key: string, nextQty: number): Promise<CartActionResult> {
    if (nextQty <= 0) {
      await this.removeItem(key);
      return { ok: true, message: 'Produk dihapus dari keranjang.' };
    }

    const currentItems = [...this.items()];
    const index = currentItems.findIndex((i) => i.key === key);
    if (index === -1) {
      return { ok: false, message: 'Produk tidak ditemukan di keranjang.' };
    }

    const target = currentItems[index];
    const latestProduct = await this.repo.getProductById(target.productId);
    if (!latestProduct) {
      return { ok: false, message: 'Produk tidak lagi tersedia.' };
    }

    const availableQty = target.variationId
      ? (latestProduct.variations.find((v) => v.id === target.variationId)?.availableQty ?? 0)
      : latestProduct.availableQty;

    if (nextQty > availableQty) {
      return {
        ok: false,
        message: `Maksimal stok sisa tersedia adalah ${availableQty} pcs.`,
      };
    }

    currentItems[index] = { ...target, quantity: nextQty };
    this.items.set(currentItems);
    await this.persist();
    return { ok: true, message: 'Jumlah diperbarui.' };
  }

  async removeItem(key: string): Promise<void> {
    this.items.set(this.items().filter((i) => i.key !== key));
    await this.persist();
  }

  async clear(): Promise<void> {
    this.items.set([]);
    this.appliedCoupon.set(null);
    await Promise.all([
      this.storage.remove(CART_STORAGE_KEY),
      this.storage.remove(COUPON_STORAGE_KEY),
    ]);
  }

  async applyCoupon(code: string): Promise<CartActionResult> {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      return { ok: false, message: 'Masukkan kode kupon terlebih dahulu.' };
    }

    const coupon = await this.repo.getCouponByCode(trimmed);
    if (!coupon) {
      return { ok: false, message: `Kupon "${trimmed}" tidak ditemukan.` };
    }

    if (new Date() > new Date(coupon.expiryDate)) {
      return { ok: false, message: `Kupon "${coupon.code}" sudah kedaluwarsa.` };
    }

    if (coupon.minimumSpend && this.subtotal() < coupon.minimumSpend) {
      return {
        ok: false,
        message: `Minimal belanja untuk kupon ${coupon.code} adalah Rp ${coupon.minimumSpend.toLocaleString('id-ID')}.`,
      };
    }

    const discount = this.calculateCouponDiscount(this.items(), coupon);
    if (discount <= 0) {
      return {
        ok: false,
        message: `Kupon "${coupon.code}" tidak berlaku untuk produk di keranjang Anda.`,
      };
    }

    this.appliedCoupon.set(coupon);
    await this.storage.setJson(COUPON_STORAGE_KEY, coupon);
    return {
      ok: true,
      message: `Kupon ${coupon.code} berhasil diterapkan!`,
    };
  }

  removeCoupon(): void {
    this.appliedCoupon.set(null);
    void this.storage.remove(COUPON_STORAGE_KEY);
  }

  calculateCouponDiscount(items: CartItem[], coupon: Coupon | null): number {
    if (!coupon || items.length === 0) {
      return 0;
    }

    if (new Date() > new Date(coupon.expiryDate)) {
      return 0;
    }

    const rawSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    if (coupon.minimumSpend && rawSubtotal < coupon.minimumSpend) {
      return 0;
    }

    const eligibleItems = items.filter((item) => {
      if (coupon.excludeProductIds?.includes(item.productId)) {
        return false;
      }
      if (
        coupon.excludeCategorySlugs?.some((slug) => item.categorySlugs.includes(slug))
      ) {
        return false;
      }
      if (
        coupon.includeProductIds &&
        coupon.includeProductIds.length > 0 &&
        !coupon.includeProductIds.includes(item.productId)
      ) {
        return false;
      }
      if (
        coupon.includeCategorySlugs &&
        coupon.includeCategorySlugs.length > 0 &&
        !coupon.includeCategorySlugs.some((slug) => item.categorySlugs.includes(slug))
      ) {
        return false;
      }
      return true;
    });

    if (eligibleItems.length === 0) {
      return 0;
    }

    const eligibleSubtotal = eligibleItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    if (coupon.type === 'percent') {
      return Math.round((eligibleSubtotal * coupon.amount) / 100);
    }

    if (coupon.type === 'fixed_product') {
      const eligibleQty = eligibleItems.reduce((sum, item) => sum + item.quantity, 0);
      return Math.min(eligibleSubtotal, coupon.amount * eligibleQty);
    }

    return Math.min(eligibleSubtotal, coupon.amount);
  }

  async validateCartAgainstLiveKeep(): Promise<{
    valid: boolean;
    adjustments: CartAdjustment[];
  }> {
    const adjustments: CartAdjustment[] = [];
    const nextItems: CartItem[] = [];

    for (const item of this.items()) {
      const latestProduct = await this.repo.getProductById(item.productId);
      const availableQty = !latestProduct
        ? 0
        : item.variationId
          ? (latestProduct.variations.find((v) => v.id === item.variationId)?.availableQty ?? 0)
          : latestProduct.availableQty;

      if (availableQty <= 0) {
        adjustments.push({
          key: item.key,
          title: item.title,
          reason: 'out_of_stock',
          previousQty: item.quantity,
          newQty: 0,
        });
      } else if (item.quantity > availableQty) {
        adjustments.push({
          key: item.key,
          title: item.title,
          reason: 'reduced_stock',
          previousQty: item.quantity,
          newQty: availableQty,
        });
        nextItems.push({ ...item, quantity: availableQty });
      } else {
        nextItems.push(item);
      }
    }

    if (adjustments.length > 0) {
      this.items.set(nextItems);
      await this.persist();
    }

    return {
      valid: adjustments.length === 0,
      adjustments,
    };
  }
}
