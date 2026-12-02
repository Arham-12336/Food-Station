import { CASHIER_LIMITS, type UpdateCashierRequest } from '@food/shared';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

export class UpdateCashierDto implements UpdateCashierRequest {
  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(CASHIER_LIMITS.fullName)
  fullName?: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
