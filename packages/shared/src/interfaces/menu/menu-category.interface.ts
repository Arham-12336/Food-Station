export const MENU_CATEGORY_LIMITS = {
  name: 60,
  maxSortOrder: 9999,
} as const;

export interface MenuCategory {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CreateMenuCategoryRequest {
  name: string;
  sortOrder: number;
}

export interface UpdateMenuCategoryRequest extends Partial<CreateMenuCategoryRequest> {
  isActive?: boolean;
}
