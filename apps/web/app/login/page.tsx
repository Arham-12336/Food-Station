import type { Metadata } from 'next';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = {
  title: `Sign in · ${APP_NAME}`,
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted p-4">
      <div className="w-full max-w-sm rounded-xl bg-card p-6 shadow-sm ring-1 ring-foreground/10 sm:p-8">
        <p className="text-sm font-medium text-primary">{APP_NAME}</p>
        <h1 className="mt-1 mb-6 font-heading text-2xl font-semibold">
          Sign in
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
