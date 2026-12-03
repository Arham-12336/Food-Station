import {
  BILL_LIMITS,
  type AddOrderItemRequest,
  type UpdateOrderItemRequest,
} from '@food/shared';
import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsPositive,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { DiscountDto } from './discount.dto.js';

const QUANTITY_FORMAT = { maxDecimalPlaces: BILL_LIMITS.weightDecimalPlaces };

export class AddOrderItemDto implements AddOrderItemRequest {
  @IsUUID()
  menuItemId: string;

  @IsNumber(QUANTITY_FORMAT)
  @IsPositive()
  quantity: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => DiscountDto)
  discount?: DiscountDto;
}

export class UpdateOrderItemDto implements UpdateOrderItemRequest {
  @IsOptional()
  @IsNumber(QUANTITY_FORMAT)
  @IsPositive()
  quantity?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => DiscountDto)
  discount?: DiscountDto | null;
}
