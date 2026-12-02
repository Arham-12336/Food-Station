import { useQuery } from '@tanstack/react-query';
import { fetchCurrentUser } from './auth-api';

export const CURRENT_USER_QUERY_KEY = ['auth', 'current-user'] as const;

const FIVE_MINUTES_MS = 5 * 60 * 1000;

export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: FIVE_MINUTES_MS,
    retry: false,
  });
}
