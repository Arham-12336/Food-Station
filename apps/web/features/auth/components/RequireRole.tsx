'use client';

import type { UserRole } from '@food/shared';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { ErrorState } from '@/components/ErrorState';
import { PageLoader } from '@/components/PageLoader';
import { CONNECTION_ERROR_MESSAGE } from '@/lib/describe-error';
import { homePathForRole, LOGIN_PATH } from '../home-path';
import { useCurrentUser } from '../useCurrentUser';

interface RequireRoleProps {
  role: UserRole;
  children: ReactNode;
}

export function RequireRole({ role, children }: RequireRoleProps) {
  const router = useRouter();
  const { data: user, isError, isPending, refetch } = useCurrentUser();

  useEffect(() => {
    if (user === null) {
      router.replace(LOGIN_PATH);
      return;
    }
    if (user && user.role !== role) {
      router.replace(homePathForRole(user.role));
    }
  }, [user, role, router]);

  if (isError) {
    return (
      <ErrorState
        message={CONNECTION_ERROR_MESSAGE}
        onRetry={() => void refetch()}
      />
    );
  }
  if (isPending || !user || user.role !== role) {
    return <PageLoader />;
  }
  return children;
}
