import type { AuthUser } from '@food/shared';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { renderWithQueryClient } from '@/test/render-with-query-client';
import { fetchCurrentUser, login } from '../auth-api';
import { LoginForm } from './LoginForm';

const replace = vi.fn();

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('../auth-api', () => ({
  login: vi.fn(),
  fetchCurrentUser: vi.fn(),
}));

const CASHIER: AuthUser = {
  id: 'user-1',
  username: 'ali',
  fullName: 'Ali',
  role: 'Cashier',
  branchId: 'branch-1',
};

async function submitCredentials(username: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Username'), username);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginForm', () => {
  beforeEach(() => {
    vi.mocked(fetchCurrentUser).mockResolvedValue(null);
    vi.mocked(login).mockReset();
    replace.mockReset();
  });

  it('signs in and sends a cashier to the POS', async () => {
    vi.mocked(login).mockResolvedValue(CASHIER);
    renderWithQueryClient(<LoginForm />);

    await submitCredentials('ali', 'secret-123');

    expect(vi.mocked(login).mock.calls[0]?.[0]).toEqual({
      username: 'ali',
      password: 'secret-123',
    });
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/pos'));
  });

  it('shows an error for wrong credentials and stays on the page', async () => {
    vi.mocked(login).mockRejectedValue(new ApiError(401, 'Unauthorized'));
    renderWithQueryClient(<LoginForm />);

    await submitCredentials('ali', 'wrong');

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Wrong username or password.',
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it('asks for both fields without calling the server when one is empty', async () => {
    renderWithQueryClient(<LoginForm />);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Username'), 'ali');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'Enter your username and password.',
    );
    expect(login).not.toHaveBeenCalled();
  });

  it('redirects a user who is already signed in', async () => {
    vi.mocked(fetchCurrentUser).mockResolvedValue({
      ...CASHIER,
      role: 'Owner',
    });
    renderWithQueryClient(<LoginForm />);

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/admin'));
  });
});
