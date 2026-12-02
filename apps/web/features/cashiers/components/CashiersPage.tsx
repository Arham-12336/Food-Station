'use client';

import type { Cashier } from '@food/shared';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { PageLoader } from '@/components/PageLoader';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useBranches } from '@/features/branches/useBranches';
import { describeError } from '@/lib/describe-error';
import { useCashiers } from '../useCashiers';
import { CashierFormDialog } from './CashierFormDialog';
import { ResetPasswordDialog } from './ResetPasswordDialog';

type DialogState =
  | { kind: 'form'; cashier: Cashier | null }
  | { kind: 'password'; cashier: Cashier }
  | null;

export function CashiersPage() {
  const cashiersQuery = useCashiers();
  const branchesQuery = useBranches();
  const [dialog, setDialog] = useState<DialogState>(null);
  const cashiers = cashiersQuery.data;
  const branches = branchesQuery.data;
  const failedQuery = [cashiersQuery, branchesQuery].find(
    (query) => query.isError,
  );
  const hasActiveBranch = branches?.some((branch) => branch.isActive) ?? false;
  const branchNameById = new Map(
    branches?.map((branch) => [branch.id, branch.name]),
  );

  const addButton = (
    <Button
      size="lg"
      onClick={() => setDialog({ kind: 'form', cashier: null })}
    >
      <Plus aria-hidden />
      Add cashier
    </Button>
  );

  function renderContent() {
    if (failedQuery) {
      return (
        <ErrorState
          message={describeError(failedQuery.error)}
          onRetry={() => {
            void cashiersQuery.refetch();
            void branchesQuery.refetch();
          }}
        />
      );
    }
    if (!cashiers || !branches) {
      return <PageLoader />;
    }
    if (!hasActiveBranch && cashiers.length === 0) {
      return (
        <EmptyState
          title="Add a branch first"
          description="Every cashier works at one branch. Create a branch, then come back to add cashiers."
          action={
            <Button size="lg" render={<Link href="/admin/branches" />}>
              Go to branches
            </Button>
          }
        />
      );
    }
    if (cashiers.length === 0) {
      return (
        <EmptyState
          title="No cashiers yet"
          description="Add a cashier so they can sign in and take orders at their branch."
          action={addButton}
        />
      );
    }
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Username</TableHead>
              <TableHead>Branch</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cashiers.map((cashier) => (
              <TableRow key={cashier.id}>
                <TableCell className="font-medium">
                  {cashier.fullName}
                </TableCell>
                <TableCell>{cashier.username}</TableCell>
                <TableCell>{branchNameById.get(cashier.branchId)}</TableCell>
                <TableCell>
                  <StatusBadge isActive={cashier.isActive} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setDialog({ kind: 'password', cashier })}
                      aria-label={`Reset password for ${cashier.fullName}`}
                    >
                      Reset password
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setDialog({ kind: 'form', cashier })}
                      aria-label={`Edit ${cashier.fullName}`}
                    >
                      Edit
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Cashiers"
        description="Cashiers sign in at their branch to take orders and payments."
        actions={
          cashiers && cashiers.length > 0 && hasActiveBranch
            ? addButton
            : undefined
        }
      />
      {renderContent()}
      {dialog?.kind === 'form' && branches && (
        <CashierFormDialog
          key={dialog.cashier?.id ?? 'new'}
          cashier={dialog.cashier}
          branches={branches}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'password' && (
        <ResetPasswordDialog
          key={dialog.cashier.id}
          cashier={dialog.cashier}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
