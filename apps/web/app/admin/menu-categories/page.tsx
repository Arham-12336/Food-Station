import type { Metadata } from 'next';
import { MenuCategoriesPage } from '@/features/menu/components/MenuCategoriesPage';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = { title: `Menu categories · ${APP_NAME}` };

export default function Page() {
  return <MenuCategoriesPage />;
}
