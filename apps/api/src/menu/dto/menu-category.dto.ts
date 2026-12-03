import {
  MENU_CATEGORY_LIMITS,
  type CreateMenuCategoryRequest,
  type UpdateMenuCategoryRequest,
} from '@food/shared';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

export class CreateMenuCategoryDto implements CreateMenuCategoryRequest {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(MENU_CATEGORY_LIMITS.name)
  name: string;

  @IsInt()
  @Min(0)
  @Max(MENU_CATEGORY_LIMITS.maxSortOrder)
  sortOrder: number;
}

export class UpdateMenuCategoryDto implements UpdateMenuCategoryRequest {
  @Trim()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(MENU_CATEGORY_LIMITS.name)
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(MENU_CATEGORY_LIMITS.maxSortOrder)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
