import type { MenuCategory } from '@food/shared';
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  CreateMenuCategoryDto,
  UpdateMenuCategoryDto,
} from './dto/menu-category.dto.js';
import { MenuCategoryEntity } from './menu-category.entity.js';
import { toMenuCategory } from './menu-mappers.js';

const CATEGORY_ORDER = { sortOrder: 'ASC', name: 'ASC' } as const;

@Injectable()
export class MenuCategoriesService {
  constructor(
    @InjectRepository(MenuCategoryEntity)
    private readonly categories: Repository<MenuCategoryEntity>,
  ) {}

  async listAll(): Promise<MenuCategory[]> {
    const categories = await this.categories.find({ order: CATEGORY_ORDER });
    return categories.map(toMenuCategory);
  }

  async listActive(): Promise<MenuCategory[]> {
    const categories = await this.categories.find({
      where: { isActive: true },
      order: CATEGORY_ORDER,
    });
    return categories.map(toMenuCategory);
  }

  async create(request: CreateMenuCategoryDto): Promise<MenuCategory> {
    await this.assertNameIsFree(request.name);
    const category = await this.categories.save(
      this.categories.create(request),
    );
    return toMenuCategory(category);
  }

  async update(
    id: string,
    request: UpdateMenuCategoryDto,
  ): Promise<MenuCategory> {
    const category = await this.categories.findOneBy({ id });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    if (request.name && request.name !== category.name) {
      await this.assertNameIsFree(request.name);
    }
    const updated = await this.categories.save(
      this.categories.merge(category, request),
    );
    return toMenuCategory(updated);
  }

  private async assertNameIsFree(name: string): Promise<void> {
    if (await this.categories.existsBy({ name })) {
      throw new ConflictException(`A category named "${name}" already exists`);
    }
  }
}
