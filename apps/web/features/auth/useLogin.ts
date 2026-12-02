import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from './auth-api';
import { CURRENT_USER_QUERY_KEY } from './useCurrentUser';

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, user);
    },
  });
}
