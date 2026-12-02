import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { logout } from './auth-api';
import { LOGIN_PATH } from './home-path';
import { CURRENT_USER_QUERY_KEY } from './useCurrentUser';

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, null);
      router.replace(LOGIN_PATH);
    },
  });
}
