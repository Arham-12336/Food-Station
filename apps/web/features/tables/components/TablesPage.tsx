'use client';

import type { Branch, DiningTable } from '@food/shared';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { FormField } from '@/components/FormField';
import { OptionSelect } from '@/components/OptionSelect';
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
import { useTables } from '../useTables';
import { TableFormDialog } from './TableFormDialog';

type DialogState = { table: DiningTable | null } | null;

export function TablesPage() {
  const branchesQuery = useBranches();
  const [chosenBranchId, setChosenBranchId] = useState('');
  const branches = branchesQuery.data;
  const branch = chosenBranchId
    ? branches?.find(({ id }) => id === chosenBranchId)
    : defaultBranch(branches);

  return (
    <>
      <PageHeader
        title="Tables"
        description="Dine-in tables for each branch. Cashiers pick a table when taking a dine-in order."
      />
      {branchesQuery.isError && (
        <ErrorState
          message={describeError(branchesQuery.error)}
          onRetry={() => void branchesQuery.refetch()}
        />
      )}
      {branchesQuery.isPending && <PageLoader />}
      {branches?.length === 0 && (
        <EmptyState
          title="Add a branch first"
          description="Tables belong to a branch. Create a branch, then come back to add its tables."
          action={
            <Button size="lg" render={<Link href="/admin/branches" />}>
              Go to branches
            </Button>
          }
        />
      )}
      {branches && branch && (
        <>
          <div className="mb-4 max-w-xs">
            <FormField id="tables-branch" label="Branch">
              <OptionSelect
                id="tables-branch"
                options={branches.map(({ id, name }) => ({
                  value: id,
                  label: name,
                }))}
                value={branch.id}
                onChange={setChosenBranchId}
                placeholder="Choose a branch"
              />
            </FormField>
          </div>
          <BranchTables key={branch.id} branch={branch} />
        </>
      )}
    </>
  );
}

function BranchTables({ branch }: { branch: Branch }) {
  const { data: tables, isError, error, refetch } = useTables(branch.id);
  const [dialog, setDialog] = useState<DialogState>(null);

  const addButton = (
    <Button size="lg" onClick={() => setDialog({ table: null })}>
      <Plus aria-hidden />
      Add table
    </Button>
  );

  function renderContent() {
    if (isError) {
      return (
        <ErrorState
          message={describeError(error)}
          onRetry={() => void refetch()}
        />
      );
    }
    if (!tables) {
      return <PageLoader />;
    }
    if (tables.length === 0) {
      return (
        <EmptyState
          title={`No tables at ${branch.name}`}
          description="Add the tables customers sit at, so dine-in orders can be kept open per table."
          action={addButton}
        />
      );
    }
    return (
      <>
        <div className="mb-4 flex justify-end">{addButton}</div>
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Table</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tables.map((table) => (
                <TableRow key={table.id}>
                  <TableCell className="font-medium">{table.name}</TableCell>
                  <TableCell>
                    <StatusBadge isActive={table.isActive} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      onClick={() => setDialog({ table })}
                      aria-label={`Edit table ${table.name}`}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </>
    );
  }

  return (
    <>
      {renderContent()}
      {dialog && (
        <TableFormDialog
          key={dialog.table?.id ?? 'new'}
          branchId={branch.id}
          branchName={branch.name}
          table={dialog.table}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}

function defaultBranch(branches: Branch[] | undefined): Branch | undefined {
  return branches?.find(({ isActive }) => isActive) ?? branches?.[0];
}
