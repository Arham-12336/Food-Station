import { MENU_ITEM_LIMITS } from '@food/shared';
import { formatMoney } from '@/lib/format-money';
import { parseDecimal } from '@/lib/parse-decimal';

export const PRICE_ERROR_MESSAGE = `Enter a price above 0 and up to ${formatMoney(MENU_ITEM_LIMITS.maxPrice)}, with at most ${MENU_ITEM_LIMITS.priceDecimalPlaces} decimal places.`;

export function parsePrice(input: string): number | null {
  const price = parseDecimal(input, MENU_ITEM_LIMITS.priceDecimalPlaces);
  if (price === null) {
    return null;
  }
  return price >= MENU_ITEM_LIMITS.minPrice &&
    price <= MENU_ITEM_LIMITS.maxPrice
    ? price
    : null;
}
