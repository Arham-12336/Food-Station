import type { Branch } from '@food/shared';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchBranches } from '@/features/branches/branches-api';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { fetchTables } from '../tables-api';
import { TablesPage } from './TablesPage';

vi.mock('@/features/branches/branches-api', () => ({ fetchBranches: vi.fn() }));
vi.mock('../tables-api', () => ({ fetchTables: vi.fn() }));

const branch = (overrides: Partial<Branch>): Branch => ({
  id: 'branch-1',
  name: 'Saddar',
  address: 'Main Road',
  phone: '0300',
  receiptFooter: '',
  isActive: true,
  ...overrides,
});

describe('TablesPage', () => {
  beforeEach(() => {
    vi.mocked(fetchTables).mockReset();
  });

  it('opens on the first active branch and lists its tables', async () => {
    vi.mocked(fetchBranches).mockResolvedValue([
      branch({ id: 'closed', name: 'Old Branch', isActive: false }),
      branch({ id: 'open', name: 'Saddar' }),
    ]);
    vi.mocked(fetchTables).mockResolvedValue([
      { id: 't1', branchId: 'open', name: 'T1', isActive: true },
    ]);

    renderWithQueryClient(<TablesPage />);

    expect(await screen.findByText('T1')).toBeTruthy();
    expect(fetchTables).toHaveBeenCalledWith('open');
  });

  it('offers to add the first table when the branch has none', async () => {
    vi.mocked(fetchBranches).mockResolvedValue([branch({})]);
    vi.mocked(fetchTables).mockResolvedValue([]);

    renderWithQueryClient(<TablesPage />);

    expect(await screen.findByText('No tables at Saddar')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add table' })).toBeTruthy();
  });

  it('asks for a branch first when none exist', async () => {
    vi.mocked(fetchBranches).mockResolvedValue([]);

    renderWithQueryClient(<TablesPage />);

    expect(await screen.findByText('Add a branch first')).toBeTruthy();
    expect(fetchTables).not.toHaveBeenCalled();
  });
});
