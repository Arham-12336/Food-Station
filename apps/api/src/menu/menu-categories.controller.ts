import type { AuthUser, MenuCategory } from '@food/shared';
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import {
  CreateMenuCategoryDto,
  UpdateMenuCategoryDto,
} from './dto/menu-category.dto.js';
import { MenuCategoriesService } from './menu-categories.service.js';

@Controller('menu/categories')
export class MenuCategoriesController {
  constructor(private readonly categories: MenuCategoriesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<MenuCategory[]> {
    return user.role === 'Owner'
      ? this.categories.listAll()
      : this.categories.listActive();
  }

  @Post()
  @Roles('Owner')
  create(@Body() body: CreateMenuCategoryDto): Promise<MenuCategory> {
    return this.categories.create(body);
  }

  @Patch(':id')
  @Roles('Owner')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateMenuCategoryDto,
  ): Promise<MenuCategory> {
    return this.categories.update(id, body);
  }
}
