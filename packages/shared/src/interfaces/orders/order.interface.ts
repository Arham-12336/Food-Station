import type { Discount } from '../billing/bill.interface.js';
import type { PricingUnit } from '../menu/menu-item.interface.js';

export const ORDER_TYPES = ['DineIn', 'Takeaway', 'Delivery'] as const;
export type OrderType = (typeof ORDER_TYPES)[number];

export const ORDER_STATUSES = ['Open', 'Paid', 'Cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['Cash', 'Card'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const ORDER_LIMITS = {
  customerName: 100,
  customerPhone: 20,
  customerAddress: 255,
  cancelReason: 255,
  minCancelReason: 3,
  maxItemsPerOrder: 200,
  maxAmountReceived: 10_000_000,
} as const;

export interface OrderCustomer {
  phone: string;
  name: string;
  address: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  pricingUnit: PricingUnit;
  unitPrice: number;
  quantity: number;
  discount: Discount | null;
  grossAmount: number;
  discountAmount: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  branchId: string;
  orderNumber: number;
  businessDate: string;
  type: OrderType;
  status: OrderStatus;
  tableId: string | null;
  tableName: string | null;
  customer: OrderCustomer | null;
  items: OrderItem[];
  billDiscount: Discount | null;
  deliveryCharge: number;
  subtotal: number;
  billDiscountAmount: number;
  taxRatePercent: number;
  taxAmount: number;
  roundingAdjustment: number;
  total: number;
  paymentMethod: PaymentMethod | null;
  amountReceived: number | null;
  changeGiven: number | null;
  createdById: string;
  paidShiftId: string | null;
  createdAt: string;
  paidAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
}

export interface AddOrderItemRequest {
  menuItemId: string;
  quantity: number;
  discount?: Discount;
}

export interface UpdateOrderItemRequest {
  quantity?: number;
  discount?: Discount | null;
}

export interface CreateOrderRequest {
  type: OrderType;
  tableId?: string;
  customer?: OrderCustomer;
  deliveryCharge?: number;
  items?: AddOrderItemRequest[];
}

export interface UpdateOrderRequest {
  billDiscount?: Discount | null;
  deliveryCharge?: number;
  customer?: OrderCustomer;
}

export interface PayOrderRequest {
  paymentMethod: PaymentMethod;
  amountReceived?: number;
}

export interface CancelOrderRequest {
  reason?: string;
}
