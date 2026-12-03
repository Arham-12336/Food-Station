import {
  BILL_LIMITS,
  ORDER_LIMITS,
  PAYMENT_METHODS,
  type PayOrderRequest,
  type PaymentMethod,
} from '@food/shared';
import { IsIn, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class PayOrderDto implements PayOrderRequest {
  @IsIn(PAYMENT_METHODS)
  paymentMethod: PaymentMethod;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: BILL_LIMITS.moneyDecimalPlaces })
  @Min(0)
  @Max(ORDER_LIMITS.maxAmountReceived)
  amountReceived?: number;
}
