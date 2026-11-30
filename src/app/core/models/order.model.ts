export type OrderStatus = 'pending' | 'on-hold' | 'processing' | 'completed' | 'cancelled';

export type PaymentMethodId = 'bacs' | 'other_payment';

export interface PaymentMethodOption {
  methodId: PaymentMethodId;
  methodTitle: string;
  description: string;
}

export interface Address {
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  phone: string;
}

export interface OrderLineItem {
  productId: number;
  variationId?: number;
  name: string;
  variationName?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  total: number;
  weight: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethodId: PaymentMethodId;
  paymentMethodTitle: string;
  paid: boolean;
  billing: Address;
  shipping: Address;
  note: string;
  lineItems: OrderLineItem[];
  couponCode?: string;
  subtotal: number;
  totalDiscount: number;
  totalShipping: number;
  total: number;
  totalWeight: number;
  totalPcs: number;
}

export interface CreateOrderInput {
  customerId: number;
  customerEmail: string;
  paymentMethodId: PaymentMethodId;
  paymentMethodTitle: string;
  billing: Address;
  shipping: Address;
  note: string;
  lineItems: OrderLineItem[];
  couponCode?: string;
  subtotal: number;
  totalDiscount: number;
  totalShipping: number;
  total: number;
  totalWeight: number;
}
