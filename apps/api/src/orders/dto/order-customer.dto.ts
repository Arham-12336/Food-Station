import { ORDER_LIMITS, type OrderCustomer } from '@food/shared';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.transform.js';
import {
  normalizePhone,
  PHONE_PATTERN,
} from '../../customers/normalize-phone.js';

export class OrderCustomerDto implements OrderCustomer {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizePhone(value) : value,
  )
  @IsString()
  @Matches(PHONE_PATTERN, {
    message: 'Phone must be 7 to 15 digits, optionally starting with +',
  })
  phone: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(ORDER_LIMITS.customerName)
  name: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(ORDER_LIMITS.customerAddress)
  address: string;
}
