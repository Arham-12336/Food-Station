import {
  MENU_ITEM_LIMITS,
  PRICING_UNITS,
  type CreateMenuItemRequest,
  type PricingUnit,
  type UpdateMenuItemRequest,
} from '@food/shared';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

const PRICE_FORMAT = { maxDecimalPlaces: MENU_ITEM_LIMITS.priceDecimalPlaces };

export class CreateMenuItemDto implements CreateMenuItemRequest {
  @IsUUID()
  categoryId: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(MENU_ITEM_LIMITS.name)
  name: string;

  @IsIn(PRICING_UNITS)
  pricingUnit: PricingUnit;

  @IsNumber(PRICE_FORMAT)
  @Min(MENU_ITEM_LIMITS.minPrice)
  @Max(MENU_ITEM_LIMITS.maxPrice)
  price: number;
}

export class UpdateMenuItemDto implements UpdateMenuItemRequest {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(MENU_ITEM_LIMITS.name)
  name?: string;

  @IsOptional()
  @IsIn(PRICING_UNITS)
  pricingUnit?: PricingUnit;

  @IsOptional()
  @IsNumber(PRICE_FORMAT)
  @Min(MENU_ITEM_LIMITS.minPrice)
  @Max(MENU_ITEM_LIMITS.maxPrice)
  price?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
