import { MAX_TAX_RATE_PERCENT } from '@food/shared';

const TWO_DECIMALS_PATTERN = /^\d+(\.\d{1,2})?$/;

export const TAX_RATE_ERROR_MESSAGE = `Enter a tax rate from 0 to ${MAX_TAX_RATE_PERCENT}, with at most 2 decimal places.`;

export function parseTaxRate(input: string): number | null {
  const trimmed = input.trim();
  if (!TWO_DECIMALS_PATTERN.test(trimmed)) {
    return null;
  }
  const rate = Number(trimmed);
  return rate <= MAX_TAX_RATE_PERCENT ? rate : null;
}
