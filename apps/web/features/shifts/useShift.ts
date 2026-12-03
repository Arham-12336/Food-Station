import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCurrentShift, openShift } from './shifts-api';

export const CURRENT_SHIFT_QUERY_KEY = ['shifts', 'current'] as const;

export function useCurrentShift() {
  return useQuery({
    queryKey: CURRENT_SHIFT_QUERY_KEY,
    queryFn: fetchCurrentShift,
  });
}

export function useOpenShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: openShift,
    onSuccess: (shift) => {
      queryClient.setQueryData(CURRENT_SHIFT_QUERY_KEY, shift);
    },
  });
}
