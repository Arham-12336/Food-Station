import type { MenuItem } from '@food/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateMenuItemDto, UpdateMenuItemDto } from './dto/menu-item.dto.js';
import { MenuCategoryEntity } from './menu-category.entity.js';
import { MenuItemEntity } from './menu-item.entity.js';
import { toMenuItem } from './menu-mappers.js';

@Injectable()
export class MenuItemsService {
  constructor(
    @InjectRepository(MenuItemEntity)
    private readonly items: Repository<MenuItemEntity>,
    @InjectRepository(MenuCategoryEntity)
    private readonly categories: Repository<MenuCategoryEntity>,
  ) {}

  async listAll(): Promise<MenuItem[]> {
    const items = await this.items.find({ order: { name: 'ASC' } });
    return items.map(toMenuItem);
  }

  async listAvailable(): Promise<MenuItem[]> {
    const items = await this.items.find({
      where: { isActive: true, category: { isActive: true } },
      relations: { category: true },
      order: { name: 'ASC' },
    });
    return items.map(toMenuItem);
  }

  async create(request: CreateMenuItemDto): Promise<MenuItem> {
    await this.assertCategoryExists(request.categoryId);
    await this.assertNameIsFreeInCategory(request.categoryId, request.name);
    const item = await this.items.save(this.items.create(request));
    return toMenuItem(item);
  }

  async update(id: string, request: UpdateMenuItemDto): Promise<MenuItem> {
    const item = await this.items.findOneBy({ id });
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }
    const categoryId = request.categoryId ?? item.categoryId;
    const name = request.name ?? item.name;
    if (categoryId !== item.categoryId) {
      await this.assertCategoryExists(categoryId);
    }
    if (categoryId !== item.categoryId || name !== item.name) {
      await this.assertNameIsFreeInCategory(categoryId, name);
    }
    const updated = await this.items.save(this.items.merge(item, request));
    return toMenuItem(updated);
  }

  private async assertCategoryExists(categoryId: string): Promise<void> {
    if (!(await this.categories.existsBy({ id: categoryId }))) {
      throw new BadRequestException('Category not found');
    }
  }

  private async assertNameIsFreeInCategory(
    categoryId: string,
    name: string,
  ): Promise<void> {
    if (await this.items.existsBy({ categoryId, name })) {
      throw new ConflictException(
        `An item named "${name}" already exists in this category`,
      );
    }
  }
}
