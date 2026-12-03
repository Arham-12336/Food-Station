'use client';

import { MENU_CATEGORY_LIMITS, type MenuCategory } from '@food/shared';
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
import { useCreateMenuCategory, useUpdateMenuCategory } from '../useMenu';

interface MenuCategoryFormDialogProps {
  category: MenuCategory | null;
  nextSortOrder: number;
  onClose: () => void;
}

const SORT_ORDER_ERROR_MESSAGE = `Display order must be a whole number from 0 to ${MENU_CATEGORY_LIMITS.maxSortOrder}.`;

export function MenuCategoryFormDialog({
  category,
  nextSortOrder,
  onClose,
}: MenuCategoryFormDialogProps) {
  const [name, setName] = useState(category?.name ?? '');
  const [sortOrderInput, setSortOrderInput] = useState(
    String(category?.sortOrder ?? nextSortOrder),
  );
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const createMutation = useCreateMenuCategory();
  const updateMutation = useUpdateMenuCategory();
  const mutation = category ? updateMutation : createMutation;
  const errorMessage =
    validationError ??
    (mutation.isError ? describeError(mutation.error) : null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sortOrder = parseSortOrder(sortOrderInput);
    if (sortOrder === null) {
      setValidationError(SORT_ORDER_ERROR_MESSAGE);
      return;
    }
    setValidationError(null);
    const onSuccess = () => {
      toast.success(category ? 'Category updated' : 'Category added');
      onClose();
    };
    if (category) {
      updateMutation.mutate(
        { id: category.id, request: { name, sortOrder, isActive } },
        { onSuccess },
      );
      return;
    }
    createMutation.mutate({ name, sortOrder }, { onSuccess });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {category ? 'Edit category' : 'Add category'}
          </DialogTitle>
          <DialogDescription>
            Categories group items on the billing screen, e.g. “Mithai” or
            “BBQ”.
          </DialogDescription>
        </DialogHeader>
        <form
          id="category-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <FormField id="category-name" label="Name">
            <Input
              id="category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={MENU_CATEGORY_LIMITS.name}
              required
              autoFocus
            />
          </FormField>
          <FormField
            id="category-sort-order"
            label="Display order"
            hint="Lower numbers show first on the billing screen."
          >
            <Input
              id="category-sort-order"
              inputMode="numeric"
              value={sortOrderInput}
              onChange={(event) => setSortOrderInput(event.target.value)}
              className="max-w-32"
            />
          </FormField>
          {category && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <Label htmlFor="category-active">Show on billing screen</Label>
              <Switch
                id="category-active"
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
            form="category-form"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function parseSortOrder(input: string): number | null {
  const trimmed = input.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const sortOrder = Number(trimmed);
  return sortOrder <= MENU_CATEGORY_LIMITS.maxSortOrder ? sortOrder : null;
}
