import { AdminNav } from '@/components/AdminNav';
import { AppHeader } from '@/components/AppHeader';
import { RequireRole } from '@/features/auth/components/RequireRole';

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <RequireRole role="Owner">
      <AppHeader />
      <div className="flex flex-1 flex-col md:flex-row">
        <AdminNav />
        <main className="flex flex-1 flex-col p-4 md:p-8">{children}</main>
      </div>
    </RequireRole>
  );
}
