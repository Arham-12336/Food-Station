import type {
  CreateOrderRequest,
  OrderType,
  UpdateOrderRequest,
} from '@food/shared';

export function findCreateOrderProblem(
  request: CreateOrderRequest,
): string | null {
  if (request.type === 'DineIn' && !request.tableId) {
    return 'Choose a table for a dine-in order';
  }
  if (request.type !== 'DineIn' && request.tableId) {
    return 'Only dine-in orders have a table';
  }
  if (request.type === 'Delivery' && !request.customer) {
    return 'Enter the customer’s phone, name and address for a delivery order';
  }
  return findDeliveryOnlyProblem(request.type, request);
}

export function findUpdateOrderProblem(
  type: OrderType,
  request: UpdateOrderRequest,
): string | null {
  return findDeliveryOnlyProblem(type, request);
}

function findDeliveryOnlyProblem(
  type: OrderType,
  request: Pick<CreateOrderRequest, 'customer' | 'deliveryCharge'>,
): string | null {
  if (type === 'Delivery') {
    return null;
  }
  if (request.customer) {
    return 'Customer details are only kept for delivery orders';
  }
  if (request.deliveryCharge) {
    return 'Only delivery orders have a delivery charge';
  }
  return null;
}
