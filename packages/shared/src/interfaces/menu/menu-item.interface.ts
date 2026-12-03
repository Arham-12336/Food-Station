export const PRICING_UNITS = ['Piece', 'Kg'] as const;

export type PricingUnit = (typeof PRICING_UNITS)[number];

export const MENU_ITEM_LIMITS = {
  name: 100,
  minPrice: 0.01,
  maxPrice: 1_000_000,
  priceDecimalPlaces: 2,
} as const;

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  pricingUnit: PricingUnit;
  price: number;
  isActive: boolean;
}

export interface CreateMenuItemRequest {
  categoryId: string;
  name: string;
  pricingUnit: PricingUnit;
  price: number;
}

export interface UpdateMenuItemRequest extends Partial<CreateMenuItemRequest> {
  isActive?: boolean;
}
