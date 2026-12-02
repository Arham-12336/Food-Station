'use client';

import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { describeError } from '@/lib/describe-error';
import { useBusinessSettings } from '../useBusinessSettings';
import { TaxRateForm } from './TaxRateForm';

export function SettingsPage() {
  const { data: settings, isError, error, refetch } = useBusinessSettings();

  return (
    <>
      <PageHeader
        title="Tax & settings"
        description="One tax rate applies to every bill at both branches."
      />
      {isError && (
        <ErrorState
          message={describeError(error)}
          onRetry={() => void refetch()}
        />
      )}
      {!isError && !settings && <PageLoader />}
      {settings && <TaxRateForm currentRate={settings.taxRatePercent} />}
    </>
  );
}
