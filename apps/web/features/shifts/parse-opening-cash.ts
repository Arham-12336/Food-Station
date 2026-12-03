import { SHIFT_LIMITS } from '@food/shared';
import { formatMoney } from '@/lib/format-money';
import { parseDecimal } from '@/lib/parse-decimal';

export const OPENING_CASH_ERROR_MESSAGE = `Enter the cash in the drawer, from Rs 0 to ${formatMoney(SHIFT_LIMITS.maxOpeningCash)}.`;

export function parseOpeningCash(input: string): number | null {
  const amount = parseDecimal(input, SHIFT_LIMITS.cashDecimalPlaces);
  return amount !== null && amount <= SHIFT_LIMITS.maxOpeningCash
    ? amount
    : null;
}
