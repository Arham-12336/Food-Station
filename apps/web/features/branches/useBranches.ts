import type { UpdateBranchRequest } from '@food/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createBranch, fetchBranches, updateBranch } from './branches-api';

export const BRANCHES_QUERY_KEY = ['branches'] as const;

export function useBranches() {
  return useQuery({ queryKey: BRANCHES_QUERY_KEY, queryFn: fetchBranches });
}

export function useCreateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBranch,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: BRANCHES_QUERY_KEY }),
  });
}

export function useUpdateBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: string;
      request: UpdateBranchRequest;
    }) => updateBranch(id, request),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: BRANCHES_QUERY_KEY }),
  });
}
