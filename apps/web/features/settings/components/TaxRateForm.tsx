'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { FormError } from '@/components/FormError';
import { FormField } from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { describeError } from '@/lib/describe-error';
import { parseTaxRate, TAX_RATE_ERROR_MESSAGE } from '../parse-tax-rate';
import { useUpdateBusinessSettings } from '../useBusinessSettings';

export function TaxRateForm({ currentRate }: { currentRate: number }) {
  const [input, setInput] = useState(String(currentRate));
  const [validationError, setValidationError] = useState<string | null>(null);
  const mutation = useUpdateBusinessSettings();
  const errorMessage =
    validationError ??
    (mutation.isError ? describeError(mutation.error) : null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const taxRatePercent = parseTaxRate(input);
    if (taxRatePercent === null) {
      setValidationError(TAX_RATE_ERROR_MESSAGE);
      return;
    }
    setValidationError(null);
    mutation.mutate(
      { taxRatePercent },
      { onSuccess: () => toast.success(`Tax rate set to ${taxRatePercent}%`) },
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-md flex-col gap-4 rounded-xl bg-card p-6 ring-1 ring-foreground/10"
      noValidate
    >
      <FormField
        id="tax-rate"
        label="Tax rate (%)"
        hint="Added on top of the bill after discounts. Delivery charges are not taxed. Changes apply to new bills only."
      >
        <Input
          id="tax-rate"
          inputMode="decimal"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          className="h-11 max-w-40 text-base"
        />
      </FormField>
      {errorMessage && <FormError message={errorMessage} />}
      <div>
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
