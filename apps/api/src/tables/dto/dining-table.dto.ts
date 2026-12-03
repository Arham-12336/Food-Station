import {
  DINING_TABLE_LIMITS,
  type CreateDiningTableRequest,
  type UpdateDiningTableRequest,
} from '@food/shared';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

export class CreateDiningTableDto implements CreateDiningTableRequest {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(DINING_TABLE_LIMITS.name)
  name: string;
}

export class UpdateDiningTableDto implements UpdateDiningTableRequest {
  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(DINING_TABLE_LIMITS.name)
  name?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
