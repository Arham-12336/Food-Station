import type { PricingUnit } from '../menu/menu-item.interface.js';

export const BILL_LIMITS = {
  maxPieceQuantity: 9999,
  maxWeightKg: 1000,
  weightDecimalPlaces: 3,
  moneyDecimalPlaces: 2,
  percentDecimalPlaces: 2,
  maxDeliveryCharge: 100_000,
} as const;

export const DISCOUNT_KINDS = ['Percent', 'Amount'] as const;

export type DiscountKind = (typeof DISCOUNT_KINDS)[number];

export interface Discount {
  kind: DiscountKind;
  value: number;
}

export interface BillLineInput {
  unitPrice: number;
  pricingUnit: PricingUnit;
  quantity: number;
  discount?: Discount;
}

export interface BillInput {
  lines: BillLineInput[];
  billDiscount?: Discount;
  taxRatePercent: number;
  deliveryCharge?: number;
}

export interface BillLineBreakdown {
  grossAmount: number;
  discountAmount: number;
  lineTotal: number;
}

export interface BillBreakdown {
  lines: BillLineBreakdown[];
  subtotal: number;
  billDiscountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  deliveryCharge: number;
  roundingAdjustment: number;
  total: number;
}
