import {
  CASHIER_LIMITS,
  USERNAME_LENGTH,
  type LoginRequest,
} from '@food/shared';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { normalizeUsername } from '../normalize-username.js';

export class LoginDto implements LoginRequest {
  @Transform(({ value }) =>
    typeof value === 'string' ? normalizeUsername(value) : value,
  )
  @IsString()
  @IsNotEmpty()
  @MaxLength(USERNAME_LENGTH.max)
  username: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(CASHIER_LIMITS.password)
  password: string;
}
