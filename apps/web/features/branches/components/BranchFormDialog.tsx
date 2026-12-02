'use client';

import {
  BRANCH_LIMITS,
  type Branch,
  type CreateBranchRequest,
} from '@food/shared';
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
import { Textarea } from '@/components/ui/textarea';
import { describeError } from '@/lib/describe-error';
import { useCreateBranch, useUpdateBranch } from '../useBranches';

interface BranchFormDialogProps {
  branch: Branch | null;
  onClose: () => void;
}

const EMPTY_BRANCH: CreateBranchRequest = {
  name: '',
  address: '',
  phone: '',
  receiptFooter: '',
};

export function BranchFormDialog({ branch, onClose }: BranchFormDialogProps) {
  const [values, setValues] = useState<CreateBranchRequest>(() =>
    branch ? toFormValues(branch) : EMPTY_BRANCH,
  );
  const [isActive, setIsActive] = useState(branch?.isActive ?? true);
  const createMutation = useCreateBranch();
  const updateMutation = useUpdateBranch();
  const mutation = branch ? updateMutation : createMutation;

  function setField(field: keyof CreateBranchRequest, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const onSuccess = () => {
      toast.success(branch ? 'Branch updated' : 'Branch added');
      onClose();
    };
    if (branch) {
      updateMutation.mutate(
        { id: branch.id, request: { ...values, isActive } },
        { onSuccess },
      );
      return;
    }
    createMutation.mutate(values, { onSuccess });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{branch ? 'Edit branch' : 'Add branch'}</DialogTitle>
          <DialogDescription>
            The name, address and phone are printed at the top of every receipt
            from this branch.
          </DialogDescription>
        </DialogHeader>
        <form
          id="branch-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <FormField id="branch-name" label="Name">
            <Input
              id="branch-name"
              value={values.name}
              onChange={(event) => setField('name', event.target.value)}
              maxLength={BRANCH_LIMITS.name}
              required
              autoFocus
            />
          </FormField>
          <FormField id="branch-address" label="Address">
            <Input
              id="branch-address"
              value={values.address}
              onChange={(event) => setField('address', event.target.value)}
              maxLength={BRANCH_LIMITS.address}
              required
            />
          </FormField>
          <FormField id="branch-phone" label="Phone">
            <Input
              id="branch-phone"
              type="tel"
              value={values.phone}
              onChange={(event) => setField('phone', event.target.value)}
              maxLength={BRANCH_LIMITS.phone}
              required
            />
          </FormField>
          <FormField
            id="branch-footer"
            label="Receipt footer"
            hint="Optional. Printed at the bottom of the receipt, e.g. “Thank you for visiting!”"
          >
            <Textarea
              id="branch-footer"
              value={values.receiptFooter}
              onChange={(event) =>
                setField('receiptFooter', event.target.value)
              }
              maxLength={BRANCH_LIMITS.receiptFooter}
              rows={2}
            />
          </FormField>
          {branch && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <Label htmlFor="branch-active">Branch is active</Label>
              <Switch
                id="branch-active"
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
          <Button
            type="submit"
            form="branch-form"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function toFormValues(branch: Branch): CreateBranchRequest {
  return {
    name: branch.name,
    address: branch.address,
    phone: branch.phone,
    receiptFooter: branch.receiptFooter,
  };
}
