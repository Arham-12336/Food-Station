import type { PricingUnit } from '@food/shared';
import { formatMoney } from '@/lib/format-money';

export const PRICING_UNIT_OPTIONS: { value: PricingUnit; label: string }[] = [
  { value: 'Piece', label: 'Per piece / plate' },
  { value: 'Kg', label: 'Per kg (sold by weight)' },
];

const PRICE_SUFFIX: Record<PricingUnit, string> = {
  Piece: 'each',
  Kg: 'per kg',
};

export function formatItemPrice(price: number, unit: PricingUnit): string {
  return `${formatMoney(price)} ${PRICE_SUFFIX[unit]}`;
}
