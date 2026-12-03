import type { Metadata } from 'next';
import { MenuItemsPage } from '@/features/menu/components/MenuItemsPage';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = { title: `Menu items · ${APP_NAME}` };

export default function Page() {
  return <MenuItemsPage />;
}
