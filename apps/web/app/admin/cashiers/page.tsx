import type { Metadata } from 'next';
import { CashiersPage } from '@/features/cashiers/components/CashiersPage';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = { title: `Cashiers · ${APP_NAME}` };

export default function Page() {
  return <CashiersPage />;
}
