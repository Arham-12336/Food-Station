'use client';

import type { Branch } from '@food/shared';
import { Plus } from 'lucide-react';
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
import { describeError } from '@/lib/describe-error';
import { useBranches } from '../useBranches';
import { BranchFormDialog } from './BranchFormDialog';

type DialogState = { branch: Branch | null } | null;

export function BranchesPage() {
  const { data: branches, isPending, isError, error, refetch } = useBranches();
  const [dialog, setDialog] = useState<DialogState>(null);

  const addButton = (
    <Button size="lg" onClick={() => setDialog({ branch: null })}>
      <Plus aria-hidden />
      Add branch
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Branches"
        description="Each branch has its own stock, sales and cashiers."
        actions={branches && branches.length > 0 ? addButton : undefined}
      />
      {isPending && <PageLoader />}
      {isError && (
        <ErrorState
          message={describeError(error)}
          onRetry={() => void refetch()}
        />
      )}
      {branches?.length === 0 && (
        <EmptyState
          title="No branches yet"
          description="Add your first branch to start creating cashiers and taking orders."
          action={addButton}
        />
      )}
      {branches && branches.length > 0 && (
        <div className="rounded-xl bg-card ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {branches.map((branch) => (
                <TableRow key={branch.id}>
                  <TableCell className="font-medium">{branch.name}</TableCell>
                  <TableCell>{branch.address}</TableCell>
                  <TableCell>{branch.phone}</TableCell>
                  <TableCell>
                    <StatusBadge isActive={branch.isActive} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      onClick={() => setDialog({ branch })}
                      aria-label={`Edit ${branch.name}`}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      {dialog && (
        <BranchFormDialog
          key={dialog.branch?.id ?? 'new'}
          branch={dialog.branch}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
