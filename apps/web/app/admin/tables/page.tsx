import type { Metadata } from 'next';
import { TablesPage } from '@/features/tables/components/TablesPage';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = { title: `Tables · ${APP_NAME}` };

export default function Page() {
  return <TablesPage />;
}
