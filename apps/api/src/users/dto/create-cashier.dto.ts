import {
  CASHIER_LIMITS,
  MIN_PASSWORD_LENGTH,
  USERNAME_LENGTH,
  USERNAME_PATTERN,
  type CreateCashierRequest,
} from '@food/shared';
import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { normalizeUsername } from '../../auth/normalize-username.js';
import { Trim } from '../../common/trim.transform.js';

export class CreateCashierDto implements CreateCashierRequest {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? normalizeUsername(value) : value,
  )
  @IsString()
  @Matches(USERNAME_PATTERN, {
    message: `Username must be ${USERNAME_LENGTH.min} to ${USERNAME_LENGTH.max} characters: letters, numbers, dots, dashes or underscores`,
  })
  username: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(CASHIER_LIMITS.fullName)
  fullName: string;

  @IsString()
  @MinLength(MIN_PASSWORD_LENGTH)
  @MaxLength(CASHIER_LIMITS.password)
  password: string;

  @IsUUID()
  branchId: string;
}
