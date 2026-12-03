import type { Shift } from '@food/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { fetchCurrentShift, openShift } from '../shifts-api';
import { PosHome } from './PosHome';

vi.mock('../shifts-api', () => ({
  fetchCurrentShift: vi.fn(),
  openShift: vi.fn(),
}));

const SHIFT: Shift = {
  id: 'shift-1',
  branchId: 'branch-1',
  cashierId: 'cashier-1',
  openedAt: '2026-12-03T04:05:00.000Z',
  openingCash: 2500,
  closedAt: null,
};

describe('PosHome', () => {
  beforeEach(() => {
    vi.mocked(fetchCurrentShift).mockReset();
    vi.mocked(openShift).mockReset();
  });

  it('asks the cashier to open a shift when none is open', async () => {
    vi.mocked(fetchCurrentShift).mockResolvedValue(null);

    renderWithQueryClient(<PosHome />);

    expect(
      await screen.findByRole('heading', { name: 'Open shift' }),
    ).toBeTruthy();
  });

  it('shows the open shift with its opening cash', async () => {
    vi.mocked(fetchCurrentShift).mockResolvedValue(SHIFT);

    renderWithQueryClient(<PosHome />);

    expect((await screen.findByText(/Shift open since/)).textContent).toMatch(
      /Opening cash Rs 2,500/,
    );
  });

  it('opens a shift with an empty drawer and then shows it', async () => {
    vi.mocked(fetchCurrentShift).mockResolvedValue(null);
    vi.mocked(openShift).mockResolvedValue({ ...SHIFT, openingCash: 0 });
    const user = userEvent.setup();
    renderWithQueryClient(<PosHome />);

    await user.type(await screen.findByLabelText('Opening cash (Rs)'), '0');
    await user.click(screen.getByRole('button', { name: 'Open shift' }));

    expect(vi.mocked(openShift).mock.calls[0]?.[0]).toBe(0);
    expect((await screen.findByText(/Shift open since/)).textContent).toMatch(
      /Opening cash Rs 0/,
    );
  });

  it.each(['', 'abc', '-5', '10.555'])(
    'rejects an opening cash of %j without calling the server',
    async (input) => {
      vi.mocked(fetchCurrentShift).mockResolvedValue(null);
      const user = userEvent.setup();
      renderWithQueryClient(<PosHome />);
      const field = await screen.findByLabelText('Opening cash (Rs)');

      if (input) {
        await user.type(field, input);
      }
      await user.click(screen.getByRole('button', { name: 'Open shift' }));

      expect((await screen.findByRole('alert')).textContent).toMatch(
        /Enter the cash in the drawer/,
      );
      expect(openShift).not.toHaveBeenCalled();
    },
  );

  it('shows the server message when a shift is already open elsewhere', async () => {
    vi.mocked(fetchCurrentShift).mockResolvedValue(null);
    vi.mocked(openShift).mockRejectedValue(
      new ApiError(409, 'You already have an open shift.'),
    );
    const user = userEvent.setup();
    renderWithQueryClient(<PosHome />);

    await user.type(await screen.findByLabelText('Opening cash (Rs)'), '100');
    await user.click(screen.getByRole('button', { name: 'Open shift' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'You already have an open shift.',
    );
  });

  it('offers a retry when the shift cannot be loaded', async () => {
    vi.mocked(fetchCurrentShift).mockRejectedValue(new TypeError('offline'));

    renderWithQueryClient(<PosHome />);

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Could not reach the server',
    );
  });
});
