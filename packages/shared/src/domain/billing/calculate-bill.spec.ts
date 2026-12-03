import { describe, expect, it } from 'vitest';
import type {
  BillInput,
  BillLineInput,
} from '../../interfaces/billing/bill.interface.js';
import { BillValidationError } from './bill-validation-error.js';
import { calculateBill } from './calculate-bill.js';

const pieces = (
  unitPrice: number,
  quantity: number,
  extra: Partial<BillLineInput> = {},
): BillLineInput => ({ unitPrice, quantity, pricingUnit: 'Piece', ...extra });

const kg = (
  pricePerKg: number,
  weightKg: number,
  extra: Partial<BillLineInput> = {},
): BillLineInput => ({
  unitPrice: pricePerKg,
  quantity: weightKg,
  pricingUnit: 'Kg',
  ...extra,
});

const bill = (input: Partial<BillInput>): BillInput => ({
  lines: [pieces(100, 1)],
  taxRatePercent: 0,
  ...input,
});

describe('calculateBill', () => {
  describe('line amounts', () => {
    it('multiplies the price by the quantity for items sold per piece', () => {
      const result = calculateBill(bill({ lines: [pieces(350, 2)] }));

      expect(result.lines[0]).toEqual({
        grossAmount: 700,
        discountAmount: 0,
        lineTotal: 700,
      });
      expect(result.subtotal).toBe(700);
    });

    it('multiplies the price per kg by the weight for items sold by weight', () => {
      const result = calculateBill(bill({ lines: [kg(1200, 0.75)] }));

      expect(result.lines[0]?.grossAmount).toBe(900);
    });

    it('rounds a weight-based amount to the nearest paisa, half up', () => {
      const result = calculateBill(
        bill({ lines: [kg(1199, 0.333), kg(10, 0.005)] }),
      );

      expect(result.lines[0]?.grossAmount).toBe(399.27);
      expect(result.lines[1]?.grossAmount).toBe(0.05);
    });

    it('adds up several lines into the subtotal', () => {
      const result = calculateBill(
        bill({ lines: [pieces(350, 2), kg(1200, 0.5), pieces(99.99, 1)] }),
      );

      expect(result.subtotal).toBe(1399.99);
    });
  });

  describe('discounts', () => {
    it('takes a percentage discount off a single line', () => {
      const result = calculateBill(
        bill({
          lines: [
            pieces(350, 2, { discount: { kind: 'Percent', percent: 10 } }),
          ],
        }),
      );

      expect(result.lines[0]).toEqual({
        grossAmount: 700,
        discountAmount: 70,
        lineTotal: 630,
      });
    });

    it('takes a fixed discount off a single line', () => {
      const result = calculateBill(
        bill({
          lines: [kg(1200, 1, { discount: { kind: 'Amount', amount: 50 } })],
        }),
      );

      expect(result.lines[0]?.lineTotal).toBe(1150);
    });

    it('applies the bill discount after the line discounts', () => {
      const result = calculateBill(
        bill({
          lines: [
            pieces(500, 2, { discount: { kind: 'Amount', amount: 100 } }),
            pieces(100, 1),
          ],
          billDiscount: { kind: 'Percent', percent: 10 },
        }),
      );

      expect(result.subtotal).toBe(1000);
      expect(result.billDiscountAmount).toBe(100);
      expect(result.taxableAmount).toBe(900);
    });

    it('rounds a percentage discount to the nearest paisa', () => {
      const result = calculateBill(
        bill({
          lines: [pieces(333.33, 1)],
          billDiscount: { kind: 'Percent', percent: 7.5 },
        }),
      );

      expect(result.billDiscountAmount).toBe(25);
    });

    it('allows a 100 percent discount, making the bill free', () => {
      const result = calculateBill(
        bill({
          lines: [pieces(350, 2)],
          billDiscount: { kind: 'Percent', percent: 100 },
          taxRatePercent: 16,
        }),
      );

      expect(result.total).toBe(0);
    });
  });

  describe('tax', () => {
    it('adds tax on top of the discounted subtotal', () => {
      const result = calculateBill(
        bill({
          lines: [pieces(1000, 1)],
          billDiscount: { kind: 'Amount', amount: 100 },
          taxRatePercent: 16,
        }),
      );

      expect(result.taxAmount).toBe(144);
      expect(result.total).toBe(1044);
    });

    it('rounds tax to the nearest paisa, half up', () => {
      const result = calculateBill(
        bill({ lines: [pieces(333.33, 1)], taxRatePercent: 16 }),
      );

      expect(result.taxAmount).toBe(53.33);
    });

    it('supports a tax rate with decimals', () => {
      const result = calculateBill(
        bill({ lines: [pieces(1000, 1)], taxRatePercent: 7.25 }),
      );

      expect(result.taxAmount).toBe(72.5);
    });

    it('charges no tax when the rate is zero', () => {
      const result = calculateBill(bill({ lines: [pieces(1000, 1)] }));

      expect(result.taxAmount).toBe(0);
    });
  });

  describe('delivery charge', () => {
    it('adds the delivery charge after tax without taxing it', () => {
      const result = calculateBill(
        bill({
          lines: [pieces(1000, 1)],
          billDiscount: { kind: 'Amount', amount: 100 },
          taxRatePercent: 16,
          deliveryCharge: 150,
        }),
      );

      expect(result.taxAmount).toBe(144);
      expect(result.deliveryCharge).toBe(150);
      expect(result.total).toBe(1194);
    });

    it('treats a missing delivery charge as zero', () => {
      expect(calculateBill(bill({})).deliveryCharge).toBe(0);
    });
  });

  describe('rounding the total', () => {
    it.each([
      [1234.4, 1234, -0.4],
      [1234.49, 1234, -0.49],
      [1234.5, 1235, 0.5],
      [1234.6, 1235, 0.4],
      [1234, 1234, 0],
    ])(
      'rounds %d to %d with an adjustment of %d',
      (unrounded, total, adjustment) => {
        const result = calculateBill(bill({ lines: [pieces(unrounded, 1)] }));

        expect(result.total).toBe(total);
        expect(result.roundingAdjustment).toBe(adjustment);
      },
    );

    it('rounds once, on the full total including tax and delivery', () => {
      const result = calculateBill(
        bill({
          lines: [kg(1199, 0.333)],
          taxRatePercent: 16,
          deliveryCharge: 99.5,
        }),
      );

      expect(result.taxAmount).toBe(63.88);
      expect(result.roundingAdjustment).toBe(0.35);
      expect(result.total).toBe(563);
    });
  });

  describe('invalid input', () => {
    it.each<[string, Partial<BillInput>, RegExp]>([
      ['an empty bill', { lines: [] }, /at least one item/],
      ['a zero quantity', { lines: [pieces(100, 0)] }, /whole number from 1/],
      [
        'a fractional piece quantity',
        { lines: [pieces(100, 1.5)] },
        /whole number/,
      ],
      [
        'too many pieces',
        { lines: [pieces(100, 10_000)] },
        /whole number from 1 to 9999/,
      ],
      ['a zero weight', { lines: [kg(1200, 0)] }, /more than 0/],
      [
        'a weight in tenths of a gram',
        { lines: [kg(1200, 0.7505)] },
        /3 decimal places/,
      ],
      [
        'a weight above 1000 kg',
        { lines: [kg(1200, 1000.001)] },
        /at most 1000 kg/,
      ],
      ['a negative price', { lines: [pieces(-1, 1)] }, /cannot be negative/],
      [
        'a price with three decimals',
        { lines: [pieces(1.005, 1)] },
        /2 decimal places/,
      ],
      [
        'a line discount larger than the line',
        {
          lines: [
            pieces(100, 1, { discount: { kind: 'Amount', amount: 100.01 } }),
          ],
        },
        /Item 1 discount cannot be more than/,
      ],
      [
        'a negative line discount',
        {
          lines: [pieces(100, 1, { discount: { kind: 'Amount', amount: -5 } })],
        },
        /cannot be negative/,
      ],
      [
        'a discount above 100 percent',
        { billDiscount: { kind: 'Percent', percent: 100.01 } },
        /from 0 to 100 percent/,
      ],
      [
        'a bill discount larger than the subtotal',
        { billDiscount: { kind: 'Amount', amount: 101 } },
        /Bill discount cannot be more than/,
      ],
      [
        'a negative tax rate',
        { taxRatePercent: -1 },
        /Tax rate must be from 0 to 100/,
      ],
      [
        'a negative delivery charge',
        { deliveryCharge: -10 },
        /Delivery charge must be from 0/,
      ],
      [
        'a non-numeric value',
        { deliveryCharge: Number.NaN },
        /at most 2 decimal places/,
      ],
    ])('rejects %s', (_label, input, message) => {
      expect(() => calculateBill(bill(input))).toThrow(BillValidationError);
      expect(() => calculateBill(bill(input))).toThrow(message);
    });

    it('names the line that is wrong', () => {
      expect(() =>
        calculateBill(bill({ lines: [pieces(100, 1), pieces(100, 0)] })),
      ).toThrow(/^Item 2 quantity/);
    });
  });
});
