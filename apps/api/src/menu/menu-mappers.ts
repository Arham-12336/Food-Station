import type { MenuCategory, MenuItem } from '@food/shared';
import { MenuCategoryEntity } from './menu-category.entity.js';
import { MenuItemEntity } from './menu-item.entity.js';

export function toMenuCategory(entity: MenuCategoryEntity): MenuCategory {
  return {
    id: entity.id,
    name: entity.name,
    sortOrder: entity.sortOrder,
    isActive: entity.isActive,
  };
}

export function toMenuItem(entity: MenuItemEntity): MenuItem {
  return {
    id: entity.id,
    categoryId: entity.categoryId,
    name: entity.name,
    pricingUnit: entity.pricingUnit,
    price: entity.price,
    isActive: entity.isActive,
  };
}
