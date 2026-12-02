import type { Metadata } from 'next';
import { BranchesPage } from '@/features/branches/components/BranchesPage';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = { title: `Branches · ${APP_NAME}` };

export default function Page() {
  return <BranchesPage />;
}
