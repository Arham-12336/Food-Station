'use client';

import {
  MENU_ITEM_LIMITS,
  type MenuCategory,
  type MenuItem,
  type PricingUnit,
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
import { parsePrice, PRICE_ERROR_MESSAGE } from '../parse-price';
import { PRICING_UNIT_OPTIONS } from '../pricing-unit';
import { useCreateMenuItem, useUpdateMenuItem } from '../useMenu';

interface MenuItemFormDialogProps {
  item: MenuItem | null;
  categories: MenuCategory[];
  defaultCategoryId: string;
  onClose: () => void;
}

const CHOOSE_CATEGORY_MESSAGE = 'Choose a category for this item.';

export function MenuItemFormDialog({
  item,
  categories,
  defaultCategoryId,
  onClose,
}: MenuItemFormDialogProps) {
  const [name, setName] = useState(item?.name ?? '');
  const [categoryId, setCategoryId] = useState(
    item?.categoryId ?? defaultCategoryId,
  );
  const [pricingUnit, setPricingUnit] = useState<PricingUnit>(
    item?.pricingUnit ?? 'Piece',
  );
  const [priceInput, setPriceInput] = useState(item ? String(item.price) : '');
  const [isActive, setIsActive] = useState(item?.isActive ?? true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  const mutation = item ? updateMutation : createMutation;
  const errorMessage =
    validationError ??
    (mutation.isError ? describeError(mutation.error) : null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = parsePrice(priceInput);
    if (!categoryId) {
      setValidationError(CHOOSE_CATEGORY_MESSAGE);
      return;
    }
    if (price === null) {
      setValidationError(PRICE_ERROR_MESSAGE);
      return;
    }
    setValidationError(null);
    const request = { name, categoryId, pricingUnit, price };
    const onSuccess = () => {
      toast.success(item ? 'Item updated' : 'Item added');
      onClose();
    };
    if (item) {
      updateMutation.mutate(
        { id: item.id, request: { ...request, isActive } },
        { onSuccess },
      );
      return;
    }
    createMutation.mutate(request, { onSuccess });
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit item' : 'Add item'}</DialogTitle>
          <DialogDescription>
            The price is the same at both branches. Price changes apply to new
            bills only.
          </DialogDescription>
        </DialogHeader>
        <form
          id="menu-item-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <FormField id="item-name" label="Name">
            <Input
              id="item-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={MENU_ITEM_LIMITS.name}
              required
              autoFocus
            />
          </FormField>
          <FormField id="item-category" label="Category">
            <OptionSelect
              id="item-category"
              options={categories.map((category) => ({
                value: category.id,
                label: category.name,
              }))}
              value={categoryId}
              onChange={setCategoryId}
              placeholder="Choose a category"
            />
          </FormField>
          <FormField id="item-pricing-unit" label="Sold">
            <OptionSelect
              id="item-pricing-unit"
              options={PRICING_UNIT_OPTIONS}
              value={pricingUnit}
              onChange={(value) => setPricingUnit(value as PricingUnit)}
              placeholder="Choose how it is sold"
            />
          </FormField>
          <FormField
            id="item-price"
            label={pricingUnit === 'Kg' ? 'Price per kg (Rs)' : 'Price (Rs)'}
          >
            <Input
              id="item-price"
              inputMode="decimal"
              value={priceInput}
              onChange={(event) => setPriceInput(event.target.value)}
              className="max-w-40"
            />
          </FormField>
          {item && (
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <Label htmlFor="item-active">Show on billing screen</Label>
              <Switch
                id="item-active"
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
            form="menu-item-form"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Saving…' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
