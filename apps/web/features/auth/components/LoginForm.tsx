'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { FormError } from '@/components/FormError';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { homePathForRole } from '../home-path';
import {
  loginErrorMessage,
  MISSING_CREDENTIALS_MESSAGE,
} from '../login-error-message';
import { useCurrentUser } from '../useCurrentUser';
import { useLogin } from '../useLogin';

export function LoginForm() {
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const loginMutation = useLogin();
  const [validationError, setValidationError] = useState<string | null>(null);
  const errorMessage =
    validationError ??
    (loginMutation.isError ? loginErrorMessage(loginMutation.error) : null);

  useEffect(() => {
    if (currentUser) {
      router.replace(homePathForRole(currentUser.role));
    }
  }, [currentUser, router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if (!username || !password) {
      setValidationError(MISSING_CREDENTIALS_MESSAGE);
      return;
    }
    setValidationError(null);
    loginMutation.mutate({ username, password });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <FormField id="username" label="Username">
        <Input
          id="username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          required
          autoFocus
          className="h-11 text-base"
        />
      </FormField>
      <FormField id="password" label="Password">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 text-base"
        />
      </FormField>
      {errorMessage && <FormError message={errorMessage} />}
      <Button
        type="submit"
        size="lg"
        className="h-11 text-base"
        disabled={loginMutation.isPending}
      >
        {loginMutation.isPending ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  );
}
