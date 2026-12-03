import { describe, expect, it } from 'vitest';
import { BillValidationError } from './bill-validation-error.js';
import { calculateChange } from './calculate-change.js';

describe('calculateChange', () => {
  it('returns the change owed to the customer', () => {
    expect(calculateChange(812, 1000)).toBe(188);
  });

  it('returns zero when the customer pays the exact amount', () => {
    expect(calculateChange(812, 812)).toBe(0);
  });

  it('handles paisa without floating point drift', () => {
    expect(calculateChange(0.3, 0.5)).toBe(0.2);
  });

  it('rejects an amount smaller than the total', () => {
    expect(() => calculateChange(812, 800)).toThrow(BillValidationError);
    expect(() => calculateChange(812, 800)).toThrow(/less than the total/);
  });
});
