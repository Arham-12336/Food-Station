'use client';

import type { MenuCategory } from '@food/shared';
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
import { useMenuCategories, useMenuItems } from '../useMenu';
import { MenuCategoryFormDialog } from './MenuCategoryFormDialog';

const SORT_ORDER_STEP = 10;

type DialogState = { category: MenuCategory | null } | null;

export function MenuCategoriesPage() {
  const categoriesQuery = useMenuCategories();
  const itemsQuery = useMenuItems();
  const [dialog, setDialog] = useState<DialogState>(null);
  const categories = categoriesQuery.data;
  const items = itemsQuery.data;
  const failedQuery = [categoriesQuery, itemsQuery].find(
    (query) => query.isError,
  );
  const itemCountByCategory = countItemsByCategory(items ?? []);
  const nextSortOrder =
    Math.max(0, ...(categories ?? []).map(({ sortOrder }) => sortOrder)) +
    SORT_ORDER_STEP;

  const addButton = (
    <Button size="lg" onClick={() => setDialog({ category: null })}>
      <Plus aria-hidden />
      Add category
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
    if (!categories || !items) {
      return <PageLoader />;
    }
    if (categories.length === 0) {
      return (
        <EmptyState
          title="No categories yet"
          description="Create categories like “Mithai”, “Nimko” or “BBQ” to group your menu items."
          action={addButton}
        />
      );
    }
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Display order</TableHead>
              <TableHead className="text-right">Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.name}</TableCell>
                <TableCell className="text-right">
                  {category.sortOrder}
                </TableCell>
                <TableCell className="text-right">
                  {itemCountByCategory.get(category.id) ?? 0}
                </TableCell>
                <TableCell>
                  <StatusBadge isActive={category.isActive} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    onClick={() => setDialog({ category })}
                    aria-label={`Edit ${category.name}`}
                  >
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Menu categories"
        description="Group menu items for quick finding on the billing screen."
        actions={categories && categories.length > 0 ? addButton : undefined}
      />
      {renderContent()}
      {dialog && (
        <MenuCategoryFormDialog
          key={dialog.category?.id ?? 'new'}
          category={dialog.category}
          nextSortOrder={nextSortOrder}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}

function countItemsByCategory(
  items: { categoryId: string }[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const { categoryId } of items) {
    counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
  }
  return counts;
}
