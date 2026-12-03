'use client';

import { useState, type FormEvent } from 'react';
import { FormError } from '@/components/FormError';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { describeError } from '@/lib/describe-error';
import {
  OPENING_CASH_ERROR_MESSAGE,
  parseOpeningCash,
} from '../parse-opening-cash';
import { useOpenShift } from '../useShift';

export function OpenShiftForm() {
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = useOpenShift();
  const errorMessage =
    validationError ??
    (mutation.isError ? describeError(mutation.error) : null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const openingCash = parseOpeningCash(input);
    if (openingCash === null) {
      setValidationError(OPENING_CASH_ERROR_MESSAGE);
      return;
    }
    setValidationError(null);
    mutation.mutate(openingCash);
  }

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-5 rounded-xl bg-card p-6 shadow-sm ring-1 ring-foreground/10 sm:p-8"
        noValidate
      >
        <div>
          <h1 className="font-heading text-2xl font-semibold">Open shift</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Count the cash in the drawer before you start taking orders.
          </p>
        </div>
        <FormField
          id="opening-cash"
          label="Opening cash (Rs)"
          hint="Enter 0 if the drawer is empty."
        >
          <Input
            id="opening-cash"
            inputMode="decimal"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            autoFocus
            className="h-11 text-base"
          />
        </FormField>
        {errorMessage && <FormError message={errorMessage} />}
        <Button
          type="submit"
          size="lg"
          className="h-11 text-base"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? 'Opening…' : 'Open shift'}
        </Button>
      </form>
    </div>
  );
}
