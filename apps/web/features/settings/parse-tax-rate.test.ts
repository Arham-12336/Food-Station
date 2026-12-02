import { describe, expect, it } from 'vitest';
import { parseTaxRate } from './parse-tax-rate';

describe('parseTaxRate', () => {
  it.each([
    ['0', 0],
    ['16', 16],
    [' 16.5 ', 16.5],
    ['7.25', 7.25],
    ['100', 100],
  ])('accepts %j as %d', (input, expected) => {
    expect(parseTaxRate(input)).toBe(expected);
  });

  it.each(['', 'abc', '-1', '100.01', '16.555', '1e2', '16%'])(
    'rejects %j',
    (input) => {
      expect(parseTaxRate(input)).toBeNull();
    },
  );
});
