export type CouponType = 'percent' | 'fixed_cart' | 'fixed_product';

export interface Coupon {
  id: number;
  code: string;
  type: CouponType;
  amount: number;
  description: string;
  expiryDate: string;
  minimumSpend?: number;
  includeProductIds?: number[];
  excludeProductIds?: number[];
  includeCategorySlugs?: string[];
  excludeCategorySlugs?: string[];
}

export interface CartItem {
  key: string;
  productId: number;
  variationId?: number;
  title: string;
  variationLabel?: string;
  categorySlugs: string[];
  unitPrice: number;
  weight: number;
  quantity: number;
  featuredSrc: string;
}

export interface CartAdjustment {
  key: string;
  title: string;
  reason: 'out_of_stock' | 'reduced_stock';
  previousQty: number;
  newQty: number;
}

export interface CartSummary {
  itemCount: number;
  totalQty: number;
  subtotal: number;
  discountAmount: number;
  totalPrice: number;
  totalWeight: number;
}
