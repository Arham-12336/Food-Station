import {
  BILL_LIMITS,
  DISCOUNT_KINDS,
  type Discount,
  type DiscountKind,
} from '@food/shared';
import { IsIn, IsNumber, Min } from 'class-validator';

export class DiscountDto implements Discount {
  @IsIn(DISCOUNT_KINDS)
  kind: DiscountKind;

  @IsNumber({ maxDecimalPlaces: BILL_LIMITS.moneyDecimalPlaces })
  @Min(0)
  value: number;
}
