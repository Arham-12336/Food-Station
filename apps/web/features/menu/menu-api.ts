import type {
  CreateMenuCategoryRequest,
  CreateMenuItemRequest,
  MenuCategory,
  MenuItem,
  UpdateMenuCategoryRequest,
  UpdateMenuItemRequest,
} from '@food/shared';
import { apiRequest } from '@/lib/api-client';

export function fetchMenuCategories(): Promise<MenuCategory[]> {
  return apiRequest<MenuCategory[]>('/menu/categories');
}

export function createMenuCategory(
  request: CreateMenuCategoryRequest,
): Promise<MenuCategory> {
  return apiRequest<MenuCategory>('/menu/categories', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateMenuCategory(
  id: string,
  request: UpdateMenuCategoryRequest,
): Promise<MenuCategory> {
  return apiRequest<MenuCategory>(`/menu/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}

export function fetchMenuItems(): Promise<MenuItem[]> {
  return apiRequest<MenuItem[]>('/menu/items');
}

export function createMenuItem(
  request: CreateMenuItemRequest,
): Promise<MenuItem> {
  return apiRequest<MenuItem>('/menu/items', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateMenuItem(
  id: string,
  request: UpdateMenuItemRequest,
): Promise<MenuItem> {
  return apiRequest<MenuItem>(`/menu/items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}
