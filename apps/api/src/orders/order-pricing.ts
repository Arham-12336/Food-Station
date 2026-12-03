import { calculateBill, type Discount, type DiscountKind } from '@food/shared';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { OrderEntity } from './entities/order.entity.js';

export function toDiscount(
  kind: DiscountKind | null,
  value: number | null,
): Discount | undefined {
  return kind !== null && value !== null ? { kind, value } : undefined;
}

export function applyPricing(
  order: OrderEntity,
  items: OrderItemEntity[],
): void {
  if (items.length === 0) {
    applyEmptyOrderTotals(order);
    return;
  }
  const bill = calculateBill({
    lines: items.map((item) => ({
      unitPrice: item.unitPrice,
      pricingUnit: item.pricingUnit,
      quantity: item.quantity,
      discount: toDiscount(item.discountKind, item.discountValue),
    })),
    billDiscount: toDiscount(order.billDiscountKind, order.billDiscountValue),
    taxRatePercent: order.taxRatePercent,
    deliveryCharge: order.deliveryCharge,
  });
  items.forEach((item, index) => {
    const line = bill.lines[index];
    if (!line) {
      throw new Error(`Missing bill line ${index} for order ${order.id}`);
    }
    item.grossAmount = line.grossAmount;
    item.discountAmount = line.discountAmount;
    item.lineTotal = line.lineTotal;
  });
  order.subtotal = bill.subtotal;
  order.billDiscountAmount = bill.billDiscountAmount;
  order.taxAmount = bill.taxAmount;
  order.roundingAdjustment = bill.roundingAdjustment;
  order.total = bill.total;
}

function applyEmptyOrderTotals(order: OrderEntity): void {
  order.subtotal = 0;
  order.billDiscountAmount = 0;
  order.taxAmount = 0;
  order.roundingAdjustment = 0;
  order.total = 0;
}
