import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuCategoriesController } from './menu-categories.controller.js';
import { MenuCategoriesService } from './menu-categories.service.js';
import { MenuCategoryEntity } from './menu-category.entity.js';
import { MenuItemEntity } from './menu-item.entity.js';
import { MenuItemsController } from './menu-items.controller.js';
import { MenuItemsService } from './menu-items.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([MenuCategoryEntity, MenuItemEntity])],
  controllers: [MenuCategoriesController, MenuItemsController],
  providers: [MenuCategoriesService, MenuItemsService],
})
export class MenuModule {}
