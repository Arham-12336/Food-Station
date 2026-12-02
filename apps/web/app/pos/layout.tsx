import { AppHeader } from '@/components/AppHeader';
import { RequireRole } from '@/features/auth/components/RequireRole';

export default function PosLayout({ children }: LayoutProps<'/pos'>) {
  return (
    <RequireRole role="Cashier">
      <AppHeader />
      <main className="flex flex-1 flex-col">{children}</main>
    </RequireRole>
  );
}
