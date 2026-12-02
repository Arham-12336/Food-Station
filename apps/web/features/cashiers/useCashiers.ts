import type { UpdateCashierRequest } from '@food/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCashier,
  fetchCashiers,
  resetCashierPassword,
  updateCashier,
} from './cashiers-api';

export const CASHIERS_QUERY_KEY = ['cashiers'] as const;

export function useCashiers() {
  return useQuery({ queryKey: CASHIERS_QUERY_KEY, queryFn: fetchCashiers });
}

export function useCreateCashier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCashier,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CASHIERS_QUERY_KEY }),
  });
}

export function useUpdateCashier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateCashierRequest;
    }) => updateCashier(id, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: CASHIERS_QUERY_KEY }),
  });
}

export function useResetCashierPassword() {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      resetCashierPassword(id, password),
  });
}
