import { Address } from './order.model';

export interface CustomerProfile {
  id: number;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  billingAddress: Address;
  shippingAddress: Address;
}

export interface AuthSession {
  userId: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface LoginInput {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  billingAddress: Address;
  shippingAddress: Address;
}
