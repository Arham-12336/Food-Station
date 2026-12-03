import { describe, expect, it } from 'vitest';
import { parseDecimal } from './parse-decimal';

describe('parseDecimal', () => {
  it.each([
    ['0', 0],
    ['1200', 1200],
    [' 99.5 ', 99.5],
    ['1,250.75', 1250.75],
  ])('reads %j as %d', (input, expected) => {
    expect(parseDecimal(input, 2)).toBe(expected);
  });

  it.each(['', 'abc', '-1', '1.234', '1e3', '.5', '5.', 'Rs 100'])(
    'rejects %j',
    (input) => {
      expect(parseDecimal(input, 2)).toBeNull();
    },
  );

  it('respects the number of decimal places allowed', () => {
    expect(parseDecimal('0.750', 3)).toBe(0.75);
    expect(parseDecimal('0.7505', 3)).toBeNull();
  });
});
