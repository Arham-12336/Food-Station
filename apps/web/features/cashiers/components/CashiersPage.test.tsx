import type { Branch, Cashier } from '@food/shared';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchBranches } from '@/features/branches/branches-api';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { fetchCashiers } from '../cashiers-api';
import { CashiersPage } from './CashiersPage';

vi.mock('@/features/branches/branches-api', () => ({ fetchBranches: vi.fn() }));
vi.mock('../cashiers-api', () => ({ fetchCashiers: vi.fn() }));

const ACTIVE_BRANCH: Branch = {
  id: 'branch-1',
  name: 'Saddar',
  address: 'Main Road',
  phone: '0300',
  receiptFooter: '',
  isActive: true,
};

const CASHIER: Cashier = {
  id: 'cashier-1',
  username: 'ali',
  fullName: 'Ali Raza',
  branchId: 'branch-1',
  isActive: true,
};

describe('CashiersPage', () => {
  beforeEach(() => {
    vi.mocked(fetchBranches).mockResolvedValue([ACTIVE_BRANCH]);
    vi.mocked(fetchCashiers).mockResolvedValue([CASHIER]);
  });

  it('lists cashiers with their branch name', async () => {
    renderWithQueryClient(<CashiersPage />);

    expect(await screen.findByText('Ali Raza')).toBeTruthy();
    expect(screen.getByText('Saddar')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add cashier' })).toBeTruthy();
  });

  it('asks for a branch first when there is no active branch', async () => {
    vi.mocked(fetchBranches).mockResolvedValue([]);
    vi.mocked(fetchCashiers).mockResolvedValue([]);

    renderWithQueryClient(<CashiersPage />);

    expect(await screen.findByText('Add a branch first')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Add cashier' })).toBeNull();
  });

  it('offers to add the first cashier when there are none', async () => {
    vi.mocked(fetchCashiers).mockResolvedValue([]);

    renderWithQueryClient(<CashiersPage />);

    expect(await screen.findByText('No cashiers yet')).toBeTruthy();
  });

  it('shows a retry option when loading fails', async () => {
    vi.mocked(fetchCashiers).mockRejectedValue(new TypeError('offline'));

    renderWithQueryClient(<CashiersPage />);

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Could not reach the server',
    );
  });
});
