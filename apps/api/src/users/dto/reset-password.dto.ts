import {
  CASHIER_LIMITS,
  MIN_PASSWORD_LENGTH,
  type ResetPasswordRequest,
} from '@food/shared';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto implements ResetPasswordRequest {
  @IsString()
  @MinLength(MIN_PASSWORD_LENGTH)
  @MaxLength(CASHIER_LIMITS.password)
  password: string;
}
