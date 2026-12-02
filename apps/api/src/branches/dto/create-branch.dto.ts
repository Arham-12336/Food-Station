import { BRANCH_LIMITS, type CreateBranchRequest } from '@food/shared';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

export class CreateBranchDto implements CreateBranchRequest {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRANCH_LIMITS.name)
  name: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRANCH_LIMITS.address)
  address: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRANCH_LIMITS.phone)
  phone: string;

  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(BRANCH_LIMITS.receiptFooter)
  receiptFooter: string = '';
}
