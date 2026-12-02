import type { AuthUser } from '@food/shared';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { fetchCurrentUser } from '../auth-api';
import { RequireRole } from './RequireRole';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('../auth-api', () => ({ fetchCurrentUser: vi.fn() }));

const CASHIER: AuthUser = {
  id: 'user-1',
  username: 'ali',
  fullName: 'Ali',
  role: 'Cashier',
  branchId: 'branch-1',
};

function renderAdminArea() {
  return renderWithQueryClient(
    <RequireRole role="Owner">
      <p>Admin content</p>
    </RequireRole>,
  );
}

describe('RequireRole', () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it('shows the content to a user with the required role', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue({
      ...CASHIER,
      role: 'Owner',
    });

    renderAdminArea();

    expect(await screen.findByText('Admin content')).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });

  it('sends a signed-out visitor to the login page', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(null);

    renderAdminArea();

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/login'));
    expect(screen.queryByText('Admin content')).toBeNull();
  });

  it('sends a cashier away from the admin area to the POS', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(CASHIER);

    renderAdminArea();

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/pos'));
    expect(screen.queryByText('Admin content')).toBeNull();
  });

  it('offers a retry when the server cannot be reached', async () => {
    vi.mocked(fetchCurrentUser).mockRejectedValue(new TypeError('offline'));

    renderAdminArea();

    expect((await screen.findByRole('alert')).textContent).toContain(
      'Could not reach the server',
    );
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});
