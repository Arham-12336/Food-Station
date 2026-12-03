'use client';

import {
  CASHIER_LIMITS,
  MIN_PASSWORD_LENGTH,
  USERNAME_LENGTH,
  type Branch,
  type Cashier,
} from '@food/shared';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { FormError } from '@/components/FormError';
import { FormField } from '@/components/FormField';
import { OptionSelect } from '@/components/OptionSelect';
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
import { useCreateCashier, useUpdateCashier } from '../useCashiers';

interface CashierFormDialogProps {
  cashier: Cashier | null;
  branches: Branch[];
  onClose: () => void;
}

const CHOOSE_BRANCH_MESSAGE = 'Choose the branch this cashier works at.';

export function CashierFormDialog({
  cashier,
  branches,
  onClose,
}: CashierFormDialogProps) {
  const [fullName, setFullName] = useState(cashier?.fullName ?? '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [branchId, setBranchId] = useState(cashier?.branchId ?? '');
  const [isActive, setIsActive] = useState(cashier?.isActive ?? true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const createMutation = useCreateCashier();
  const updateMutation = useUpdateCashier();
  const mutation = cashier ? updateMutation : createMutation;
  const selectableBranches = branches.filter(
    (branch) => branch.isActive || branch.id === cashier?.branchId,
  );
  const errorMessage =
    validationError ??
    (mutation.isError ? describeError(mutation.error) : null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!branchId) {
      setValidationError(CHOOSE_BRANCH_MESSAGE);
      return;
    }
    setValidationError(null);
    const onSuccess = () => {
      toast.success(cashier ? 'Cashier updated' : 'Cashier added');
      onClose();
    };
    if (cashier) {
      updateMutation.mutate(
        { id: cashier.id, request: { fullName, branchId, isActive } },
        { onSuccess },
      );
      return;
    }
    createMutation.mutate(
      { fullName, username, password, branchId },
      { onSuccess },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{cashier ? 'Edit cashier' : 'Add cashier'}</DialogTitle>
          <DialogDescription>
            {cashier
              ? `Signs in as “${cashier.username}”.`
              : 'The cashier signs in with this username and password.'}
          </DialogDescription>
        </DialogHeader>
        <form
          id="cashier-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <FormField id="cashier-full-name" label="Full name">
            <Input
              id="cashier-full-name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              maxLength={CASHIER_LIMITS.fullName}
              required
              autoFocus
            />
          </FormField>
          {!cashier && (
            <>
              <FormField
                id="cashier-username"
                label="Username"
                hint={`${USERNAME_LENGTH.min} to ${USERNAME_LENGTH.max} characters: letters, numbers, dots, dashes or underscores.`}
              >
                <Input
                  id="cashier-username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  minLength={USERNAME_LENGTH.min}
                  maxLength={USERNAME_LENGTH.max}
                  required
                />
              </FormField>
              <FormField
                id="cashier-password"
                label="Password"
                hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
              >
                <Input
                  id="cashier-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  maxLength={CASHIER_LIMITS.password}
                  required
                />
              </FormField>
            </>
          )}
          <FormField id="cashier-branch" label="Branch">
            <OptionSelect
              id="cashier-branch"
              options={selectableBranches.map((branch) => ({
                value: branch.id,
                label: branch.name,
              }))}
              value={branchId}
              onChange={setBranchId}
              placeholder="Choose a branch"
            />
          </FormField>
          {cashier && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <Label htmlFor="cashier-active">Can sign in</Label>
              <Switch
                id="cashier-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>
          )}
          {errorMessage && <FormError message={errorMessage} />}
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Cancel
          </DialogClose>
          <Button
            type="submit"
            form="cashier-form"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
