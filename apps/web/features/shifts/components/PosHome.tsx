'use client';

import { ErrorState } from '@/components/ErrorState';
import { PageLoader } from '@/components/PageLoader';
import { describeError } from '@/lib/describe-error';
import { formatDateTime } from '@/lib/format-date-time';
import { formatMoney } from '@/lib/format-money';
import { useCurrentShift } from '../useShift';
import { OpenShiftForm } from './OpenShiftForm';

export function PosHome() {
  const { data: shift, isPending, isError, error, refetch } = useCurrentShift();

  if (isError) {
    return (
      <ErrorState
        message={describeError(error)}
        onRetry={() => void refetch()}
      />
    );
  }
  if (isPending) {
    return <PageLoader />;
  }
  if (!shift) {
    return <OpenShiftForm />;
  }
  return (
    <>
      <p className="border-b bg-secondary px-4 py-2 text-sm text-secondary-foreground">
        Shift open since {formatDateTime(shift.openedAt)} · Opening cash{' '}
        {formatMoney(shift.openingCash)}
      </p>
      <div className="flex flex-1 items-center justify-center p-6 text-center text-muted-foreground">
        The billing screen is being built.
      </div>
    </>
  );
}
