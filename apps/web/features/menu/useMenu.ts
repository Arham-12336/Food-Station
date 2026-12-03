import type {
  UpdateMenuCategoryRequest,
  UpdateMenuItemRequest,
} from '@food/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createMenuCategory,
  createMenuItem,
  fetchMenuCategories,
  fetchMenuItems,
  updateMenuCategory,
  updateMenuItem,
} from './menu-api';

export const MENU_CATEGORIES_QUERY_KEY = ['menu', 'categories'] as const;
export const MENU_ITEMS_QUERY_KEY = ['menu', 'items'] as const;

export function useMenuCategories() {
  return useQuery({
    queryKey: MENU_CATEGORIES_QUERY_KEY,
    queryFn: fetchMenuCategories,
  });
}

export function useMenuItems() {
  return useQuery({ queryKey: MENU_ITEMS_QUERY_KEY, queryFn: fetchMenuItems });
}

export function useCreateMenuCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMenuCategory,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: MENU_CATEGORIES_QUERY_KEY }),
  });
}

export function useUpdateMenuCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateMenuCategoryRequest;
    }) => updateMenuCategory(id, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: MENU_CATEGORIES_QUERY_KEY }),
  });
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createMenuItem,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: MENU_ITEMS_QUERY_KEY }),
  });
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateMenuItemRequest;
    }) => updateMenuItem(id, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: MENU_ITEMS_QUERY_KEY }),
  });
}
