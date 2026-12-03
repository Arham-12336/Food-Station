import { describe, expect, it } from 'vitest';
import { formatMoney } from './format-money';

describe('formatMoney', () => {
  it.each([
    [0, 'Rs 0'],
    [350, 'Rs 350'],
    [1250.5, 'Rs 1,250.5'],
    [1250.75, 'Rs 1,250.75'],
    [125000, 'Rs 125,000'],
  ])('formats %d as %j', (amount, expected) => {
    expect(formatMoney(amount)).toBe(expected);
  });
});
