'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { PageLoader } from '@/components/PageLoader';
import { homePathForRole, LOGIN_PATH } from '../home-path';
import { useCurrentUser } from '../useCurrentUser';

export function HomeRedirect() {
  const router = useRouter();
  const { data: user, isError } = useCurrentUser();

  useEffect(() => {
    if (user === null || isError) {
      router.replace(LOGIN_PATH);
      return;
    }
    if (user) {
      router.replace(homePathForRole(user.role));
    }
  }, [user, isError, router]);

  return <PageLoader />;
}
