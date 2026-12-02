import type { Branch } from '@food/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { createBranch, updateBranch } from '../branches-api';
import { BranchFormDialog } from './BranchFormDialog';

vi.mock('../branches-api', () => ({
  createBranch: vi.fn(),
  updateBranch: vi.fn(),
  fetchBranches: vi.fn(),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn() } }));

const BRANCH: Branch = {
  id: 'branch-1',
  name: 'Saddar',
  address: 'Main Road',
  phone: '0300-1111111',
  receiptFooter: 'Thank you',
  isActive: true,
};

describe('BranchFormDialog', () => {
  beforeEach(() => {
    vi.mocked(createBranch).mockReset();
    vi.mocked(updateBranch).mockReset();
  });

  it('creates a branch with the entered details and closes', async () => {
    vi.mocked(createBranch).mockResolvedValue(BRANCH);
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithQueryClient(<BranchFormDialog branch={null} onClose={onClose} />);

    await user.type(screen.getByLabelText('Name'), 'Saddar');
    await user.type(screen.getByLabelText('Address'), 'Main Road');
    await user.type(screen.getByLabelText('Phone'), '0300-1111111');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(vi.mocked(createBranch).mock.calls[0]?.[0]).toEqual({
      name: 'Saddar',
      address: 'Main Road',
      phone: '0300-1111111',
      receiptFooter: '',
    });
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('updates only the editable fields of an existing branch', async () => {
    vi.mocked(updateBranch).mockResolvedValue({ ...BRANCH, isActive: false });
    const user = userEvent.setup();
    renderWithQueryClient(
      <BranchFormDialog branch={BRANCH} onClose={vi.fn()} />,
    );

    await user.click(screen.getByRole('switch', { name: 'Branch is active' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(vi.mocked(updateBranch).mock.calls[0]).toEqual([
      'branch-1',
      {
        name: 'Saddar',
        address: 'Main Road',
        phone: '0300-1111111',
        receiptFooter: 'Thank you',
        isActive: false,
      },
    ]);
  });

  it('shows the server message when saving fails', async () => {
    vi.mocked(updateBranch).mockRejectedValue(
      new ApiError(409, 'This branch still has 2 active cashier(s).'),
    );
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithQueryClient(
      <BranchFormDialog branch={BRANCH} onClose={onClose} />,
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'This branch still has 2 active cashier(s).',
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
