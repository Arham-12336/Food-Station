import {
  BILL_LIMITS,
  ORDER_LIMITS,
  ORDER_TYPES,
  type CreateOrderRequest,
  type OrderType,
  type UpdateOrderRequest,
} from '@food/shared';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsNumber,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { DiscountDto } from './discount.dto.js';
import { OrderCustomerDto } from './order-customer.dto.js';
import { AddOrderItemDto } from './order-item.dto.js';

const MONEY_FORMAT = { maxDecimalPlaces: BILL_LIMITS.moneyDecimalPlaces };

export class CreateOrderDto implements CreateOrderRequest {
  @IsIn(ORDER_TYPES)
  type: OrderType;

  @IsOptional()
  @IsUUID()
  tableId?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => OrderCustomerDto)
  customer?: OrderCustomerDto;

  @IsOptional()
  @IsNumber(MONEY_FORMAT)
  @Min(0)
  @Max(BILL_LIMITS.maxDeliveryCharge)
  deliveryCharge?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(ORDER_LIMITS.maxItemsPerOrder)
  @ValidateNested({ each: true })
  @Type(() => AddOrderItemDto)
  items?: AddOrderItemDto[];
}

export class UpdateOrderDto implements UpdateOrderRequest {
  @IsOptional()
  @ValidateNested()
  @Type(() => DiscountDto)
  billDiscount?: DiscountDto | null;

  @IsOptional()
  @IsNumber(MONEY_FORMAT)
  @Min(0)
  @Max(BILL_LIMITS.maxDeliveryCharge)
  deliveryCharge?: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => OrderCustomerDto)
  customer?: OrderCustomerDto;
}
