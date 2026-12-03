'use client';

import type { MenuItem } from '@food/shared';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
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
import { describeError } from '@/lib/describe-error';
import { formatItemPrice } from '../pricing-unit';
import { useMenuCategories, useMenuItems } from '../useMenu';
import { MenuItemFormDialog } from './MenuItemFormDialog';

const ALL_CATEGORIES = 'all';

type DialogState = { item: MenuItem | null } | null;

export function MenuItemsPage() {
  const categoriesQuery = useMenuCategories();
  const itemsQuery = useMenuItems();
  const [categoryFilter, setCategoryFilter] = useState(ALL_CATEGORIES);
  const [dialog, setDialog] = useState<DialogState>(null);
  const categories = categoriesQuery.data;
  const items = itemsQuery.data;
  const failedQuery = [categoriesQuery, itemsQuery].find(
    (query) => query.isError,
  );
  const categoryNameById = new Map(
    categories?.map((category) => [category.id, category.name]),
  );
  const visibleItems =
    categoryFilter === ALL_CATEGORIES
      ? items
      : items?.filter((item) => item.categoryId === categoryFilter);
  const filterCategoryId =
    categoryFilter === ALL_CATEGORIES ? '' : categoryFilter;

  const addButton = (
    <Button size="lg" onClick={() => setDialog({ item: null })}>
      <Plus aria-hidden />
      Add item
    </Button>
  );

  function renderContent() {
    if (failedQuery) {
      return (
        <ErrorState
          message={describeError(failedQuery.error)}
          onRetry={() => {
            void categoriesQuery.refetch();
            void itemsQuery.refetch();
          }}
        />
      );
    }
    if (!categories || !items || !visibleItems) {
      return <PageLoader />;
    }
    if (categories.length === 0) {
      return (
        <EmptyState
          title="Add a category first"
          description="Every item belongs to a category, such as “Mithai” or “BBQ”."
          action={
            <Button size="lg" render={<Link href="/admin/menu-categories" />}>
              Go to categories
            </Button>
          }
        />
      );
    }
    if (items.length === 0) {
      return (
        <EmptyState
          title="No menu items yet"
          description="Add the dishes and sweets you sell, priced per piece or per kg."
          action={addButton}
        />
      );
    }
    return (
      <>
        <div className="mb-4 max-w-xs">
          <OptionSelect
            id="category-filter"
            options={[
              { value: ALL_CATEGORIES, label: 'All categories' },
              ...categories.map((category) => ({
                value: category.id,
                label: category.name,
              })),
            ]}
            value={categoryFilter}
            onChange={(value) => setCategoryFilter(value || ALL_CATEGORIES)}
            placeholder="Filter by category"
          />
        </div>
        {visibleItems.length === 0 ? (
          <EmptyState
            title="No items in this category"
            description="Add an item here or choose another category."
            action={addButton}
          />
        ) : (
          <div className="rounded-xl bg-card ring-1 ring-foreground/10">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      {categoryNameById.get(item.categoryId)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatItemPrice(item.price, item.pricingUnit)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge isActive={item.isActive} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        onClick={() => setDialog({ item })}
                        aria-label={`Edit ${item.name}`}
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
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Menu items"
        description="Everything you sell at both branches, with its price."
        actions={items && items.length > 0 ? addButton : undefined}
      />
      {renderContent()}
      {dialog && categories && (
        <MenuItemFormDialog
          key={dialog.item?.id ?? 'new'}
          item={dialog.item}
          categories={categories}
          defaultCategoryId={filterCategoryId}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}
