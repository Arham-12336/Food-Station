import type { AuthUser, MenuItem } from '@food/shared';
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
import { CreateMenuItemDto, UpdateMenuItemDto } from './dto/menu-item.dto.js';
import { MenuItemsService } from './menu-items.service.js';

@Controller('menu/items')
export class MenuItemsController {
  constructor(private readonly items: MenuItemsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser): Promise<MenuItem[]> {
    return user.role === 'Owner'
      ? this.items.listAll()
      : this.items.listAvailable();
  }

  @Post()
  @Roles('Owner')
  create(@Body() body: CreateMenuItemDto): Promise<MenuItem> {
    return this.items.create(body);
  }

  @Patch(':id')
  @Roles('Owner')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateMenuItemDto,
  ): Promise<MenuItem> {
    return this.items.update(id, body);
  }
}
