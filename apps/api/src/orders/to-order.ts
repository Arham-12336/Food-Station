import type { Order, OrderItem } from '@food/shared';
import { OrderItemEntity } from './entities/order-item.entity.js';
import { OrderEntity } from './entities/order.entity.js';
import { toDiscount } from './order-pricing.js';

export function toOrder(
  order: OrderEntity,
  items: OrderItemEntity[],
  tableName: string | null,
): Order {
  return {
    id: order.id,
    branchId: order.branchId,
    orderNumber: order.orderNumber,
    businessDate: order.businessDate,
    type: order.type,
    status: order.status,
    tableId: order.tableId,
    tableName,
    customer:
      order.customerPhone && order.customerName && order.deliveryAddress
        ? {
            phone: order.customerPhone,
            name: order.customerName,
            address: order.deliveryAddress,
          }
        : null,
    items: items.map(toOrderItem),
    billDiscount:
      toDiscount(order.billDiscountKind, order.billDiscountValue) ?? null,
    deliveryCharge: order.deliveryCharge,
    subtotal: order.subtotal,
    billDiscountAmount: order.billDiscountAmount,
    taxRatePercent: order.taxRatePercent,
    taxAmount: order.taxAmount,
    roundingAdjustment: order.roundingAdjustment,
    total: order.total,
    paymentMethod: order.paymentMethod,
    amountReceived: order.amountReceived,
    changeGiven: order.changeGiven,
    createdById: order.createdById,
    paidShiftId: order.paidShiftId,
    createdAt: order.createdAt.toISOString(),
    paidAt: order.paidAt?.toISOString() ?? null,
    cancelledAt: order.cancelledAt?.toISOString() ?? null,
    cancelReason: order.cancelReason,
  };
}

function toOrderItem(item: OrderItemEntity): OrderItem {
  return {
    id: item.id,
    menuItemId: item.menuItemId,
    name: item.itemName,
    pricingUnit: item.pricingUnit,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    discount: toDiscount(item.discountKind, item.discountValue) ?? null,
    grossAmount: item.grossAmount,
    discountAmount: item.discountAmount,
    lineTotal: item.lineTotal,
  };
}
