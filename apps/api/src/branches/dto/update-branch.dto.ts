import { BRANCH_LIMITS, type UpdateBranchRequest } from '@food/shared';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

export class UpdateBranchDto implements UpdateBranchRequest {
  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRANCH_LIMITS.name)
  name?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRANCH_LIMITS.address)
  address?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRANCH_LIMITS.phone)
  phone?: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(BRANCH_LIMITS.receiptFooter)
  receiptFooter?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
