import type { Metadata } from 'next';
import { SettingsPage } from '@/features/settings/components/SettingsPage';
import { APP_NAME } from '@/lib/app-name';

export const metadata: Metadata = { title: `Tax & settings · ${APP_NAME}` };

export default function Page() {
  return <SettingsPage />;
}
