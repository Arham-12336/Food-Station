'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCurrentUser } from '@/features/auth/useCurrentUser';
import { useLogout } from '@/features/auth/useLogout';
import { APP_NAME } from '@/lib/app-name';

export function AppHeader() {
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogout();

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-4">
      <span className="font-heading text-lg font-semibold">{APP_NAME}</span>
      <div className="flex items-center gap-3">
        {user && (
          <span className="text-sm text-muted-foreground">
            {user.fullName} · {user.role}
          </span>
        )}
        <Button
          variant="outline"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
        >
          <LogOut aria-hidden />
          Sign out
        </Button>
      </div>
    </header>
  );
}
