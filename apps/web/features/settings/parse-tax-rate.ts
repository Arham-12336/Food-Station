import { MAX_TAX_RATE_PERCENT } from '@food/shared';
import { parseDecimal } from '@/lib/parse-decimal';

const TAX_RATE_DECIMAL_PLACES = 2;

export const TAX_RATE_ERROR_MESSAGE = `Enter a tax rate from 0 to ${MAX_TAX_RATE_PERCENT}, with at most ${TAX_RATE_DECIMAL_PLACES} decimal places.`;

export function parseTaxRate(input: string): number | null {
  const rate = parseDecimal(input, TAX_RATE_DECIMAL_PLACES);
  return rate !== null && rate <= MAX_TAX_RATE_PERCENT ? rate : null;
}
