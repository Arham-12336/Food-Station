'use client';

import {
  CASHIER_LIMITS,
  MIN_PASSWORD_LENGTH,
  type Cashier,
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
import { describeError } from '@/lib/describe-error';
import { useResetCashierPassword } from '../useCashiers';

interface ResetPasswordDialogProps {
  cashier: Cashier;
  onClose: () => void;
}

export function ResetPasswordDialog({
  cashier,
  onClose,
}: ResetPasswordDialogProps) {
  const [password, setPassword] = useState('');
  const mutation = useResetCashierPassword();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    mutation.mutate(
      { id: cashier.id, password },
      {
        onSuccess: () => {
          toast.success(`Password changed for ${cashier.fullName}`);
          onClose();
        },
      },
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset password</DialogTitle>
          <DialogDescription>
            Set a new password for {cashier.fullName}. Give it to them in
            person.
          </DialogDescription>
        </DialogHeader>
        <form
          id="reset-password-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <FormField
            id="new-password"
            label="New password"
            hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          >
            <Input
              id="new-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={CASHIER_LIMITS.password}
              required
              autoFocus
            />
          </FormField>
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
            form="reset-password-form"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Change password'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
