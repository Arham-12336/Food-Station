import type { MenuCategory, MenuItem } from '@food/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { createMenuItem, updateMenuItem } from '../menu-api';
import { MenuItemFormDialog } from './MenuItemFormDialog';

vi.mock('../menu-api', () => ({
  createMenuItem: vi.fn(),
  updateMenuItem: vi.fn(),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));

const MITHAI: MenuCategory = {
  id: 'cat-mithai',
  name: 'Mithai',
  sortOrder: 10,
  isActive: true,
};

const GULAB_JAMUN: MenuItem = {
  id: 'item-1',
  categoryId: 'cat-mithai',
  name: 'Gulab Jamun',
  pricingUnit: 'Kg',
  price: 1200,
  isActive: true,
};

function renderDialog(item: MenuItem | null, defaultCategoryId = '') {
  const onClose = vi.fn();
  renderWithQueryClient(
    <MenuItemFormDialog
      item={item}
      categories={[MITHAI]}
      defaultCategoryId={defaultCategoryId}
      onClose={onClose}
    />,
  );
  return { onClose, user: userEvent.setup() };
}

describe('MenuItemFormDialog', () => {
  beforeEach(() => {
    vi.mocked(createMenuItem).mockReset();
    vi.mocked(updateMenuItem).mockReset();
  });

  it('creates an item in the pre-selected category with a numeric price', async () => {
    vi.mocked(createMenuItem).mockResolvedValue(GULAB_JAMUN);
    const { onClose, user } = renderDialog(null, MITHAI.id);

    await user.type(screen.getByLabelText('Name'), 'Barfi');
    await user.type(screen.getByLabelText('Price (Rs)'), '1,450.50');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(vi.mocked(createMenuItem).mock.calls[0]?.[0]).toEqual({
      name: 'Barfi',
      categoryId: MITHAI.id,
      pricingUnit: 'Piece',
      price: 1450.5,
    });
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('asks for a category before saving', async () => {
    const { user } = renderDialog(null);

    await user.type(screen.getByLabelText('Name'), 'Barfi');
    await user.type(screen.getByLabelText('Price (Rs)'), '100');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Choose a category for this item.',
    );
    expect(createMenuItem).not.toHaveBeenCalled();
  });

  it('rejects an invalid price without calling the server', async () => {
    const { user } = renderDialog(null, MITHAI.id);

    await user.type(screen.getByLabelText('Name'), 'Barfi');
    await user.type(screen.getByLabelText('Price (Rs)'), '0');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect((await screen.findByRole('alert')).textContent).toMatch(
      /Enter a price above 0/,
    );
    expect(createMenuItem).not.toHaveBeenCalled();
  });

  it('labels the price per kg for an item sold by weight and saves edits', async () => {
    vi.mocked(updateMenuItem).mockResolvedValue(GULAB_JAMUN);
    const { user } = renderDialog(GULAB_JAMUN);
    const priceInput = screen.getByLabelText('Price per kg (Rs)');

    await user.clear(priceInput);
    await user.type(priceInput, '1300');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(vi.mocked(updateMenuItem).mock.calls[0]).toEqual([
      'item-1',
      {
        name: 'Gulab Jamun',
        categoryId: MITHAI.id,
        pricingUnit: 'Kg',
        price: 1300,
        isActive: true,
      },
    ]);
  });
});
