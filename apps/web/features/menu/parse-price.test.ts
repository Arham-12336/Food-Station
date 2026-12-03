import { describe, expect, it } from 'vitest';
import { parsePrice } from './parse-price';

describe('parsePrice', () => {
  it.each([
    ['350', 350],
    ['1,200', 1200],
    ['0.01', 0.01],
    ['1000000', 1_000_000],
  ])('accepts %j', (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });

  it.each(['0', '0.00', '1000000.01', '12.345', '', 'free'])(
    'rejects %j',
    (input) => {
      expect(parsePrice(input)).toBeNull();
    },
  );
});
