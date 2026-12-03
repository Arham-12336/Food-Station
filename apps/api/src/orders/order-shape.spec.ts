import type { CreateOrderRequest } from '@food/shared';
import {
  findCreateOrderProblem,
  findUpdateOrderProblem,
} from './order-shape.js';

const CUSTOMER = { phone: '03001234567', name: 'Sana', address: 'House 1' };

describe('findCreateOrderProblem', () => {
  it.each<[string, CreateOrderRequest]>([
    ['a dine-in order with a table', { type: 'DineIn', tableId: 'table-1' }],
    ['a takeaway order', { type: 'Takeaway' }],
    [
      'a delivery order with a customer and charge',
      { type: 'Delivery', customer: CUSTOMER, deliveryCharge: 150 },
    ],
    [
      'a takeaway order with a zero delivery charge',
      { type: 'Takeaway', deliveryCharge: 0 },
    ],
  ])('accepts %s', (_label, request) => {
    expect(findCreateOrderProblem(request)).toBeNull();
  });

  it.each<[string, CreateOrderRequest, RegExp]>([
    ['a dine-in order without a table', { type: 'DineIn' }, /Choose a table/],
    [
      'a takeaway order with a table',
      { type: 'Takeaway', tableId: 't' },
      /Only dine-in/,
    ],
    [
      'a delivery order without a customer',
      { type: 'Delivery' },
      /customer’s phone/,
    ],
    [
      'a takeaway order with customer details',
      { type: 'Takeaway', customer: CUSTOMER },
      /only kept for delivery/,
    ],
    [
      'a dine-in order with a delivery charge',
      { type: 'DineIn', tableId: 't', deliveryCharge: 100 },
      /Only delivery orders have a delivery charge/,
    ],
  ])('rejects %s', (_label, request, message) => {
    expect(findCreateOrderProblem(request)).toMatch(message);
  });
});

describe('findUpdateOrderProblem', () => {
  it('lets a delivery order change its customer and charge', () => {
    expect(
      findUpdateOrderProblem('Delivery', {
        customer: CUSTOMER,
        deliveryCharge: 200,
      }),
    ).toBeNull();
  });

  it('keeps delivery-only fields off other orders', () => {
    expect(findUpdateOrderProblem('Takeaway', { deliveryCharge: 50 })).toMatch(
      /delivery charge/,
    );
    expect(findUpdateOrderProblem('DineIn', { customer: CUSTOMER })).toMatch(
      /only kept for delivery/,
    );
  });

  it('allows a bill discount on any order', () => {
    expect(
      findUpdateOrderProblem('DineIn', {
        billDiscount: { kind: 'Percent', value: 10 },
      }),
    ).toBeNull();
  });
});
