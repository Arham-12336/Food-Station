import type {
  CreateDiningTableRequest,
  UpdateDiningTableRequest,
} from '@food/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTable, fetchTables, updateTable } from './tables-api';

export const tablesQueryKey = (branchId: string) =>
  ['branches', branchId, 'tables'] as const;

export function useTables(branchId: string) {
  return useQuery({
    queryKey: tablesQueryKey(branchId),
    queryFn: () => fetchTables(branchId),
    enabled: branchId !== '',
  });
}

export function useCreateTable(branchId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateDiningTableRequest) =>
      createTable(branchId, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: tablesQueryKey(branchId) }),
  });
}

export function useUpdateTable(branchId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateDiningTableRequest;
    }) => updateTable(branchId, id, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: tablesQueryKey(branchId) }),
  });
}
