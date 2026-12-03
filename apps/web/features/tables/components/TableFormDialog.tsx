'use client';

import { DINING_TABLE_LIMITS, type DiningTable } from '@food/shared';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { FormError } from '@/components/FormError';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { describeError } from '@/lib/describe-error';
import { useCreateTable, useUpdateTable } from '../useTables';

interface TableFormDialogProps {
  branchId: string;
  branchName: string;
  table: DiningTable | null;
  onClose: () => void;
}

export function TableFormDialog({
  branchId,
  branchName,
  table,
  onClose,
}: TableFormDialogProps) {
  const [name, setName] = useState(table?.name ?? '');
  const [isActive, setIsActive] = useState(table?.isActive ?? true);
  const createMutation = useCreateTable(branchId);
  const updateMutation = useUpdateTable(branchId);
  const mutation = table ? updateMutation : createMutation;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const onSuccess = () => {
      toast.success(table ? 'Table updated' : 'Table added');
      onClose();
    };
    if (table) {
      updateMutation.mutate(
        { id: table.id, request: { name, isActive } },
        { onSuccess },
      );
      return;
    }
    createMutation.mutate({ name }, { onSuccess });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{table ? 'Edit table' : 'Add table'}</DialogTitle>
          <DialogDescription>Dine-in table at {branchName}.</DialogDescription>
        </DialogHeader>
        <form
          id="table-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <FormField
            id="table-name"
            label="Table name"
            hint="Short and easy to spot, e.g. “T1” or “Family 2”."
          >
            <Input
              id="table-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={DINING_TABLE_LIMITS.name}
              required
              autoFocus
            />
          </FormField>
          {table && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <Label htmlFor="table-active">Available for orders</Label>
              <Switch
                id="table-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          )}
          {mutation.isError && (
            <FormError message={describeError(mutation.error)} />
          )}
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="submit" form="table-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
