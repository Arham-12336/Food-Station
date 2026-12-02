import type { AuthUser } from '@food/shared';
import { canAccessBranch } from './branch-access.js';

const OWNER: AuthUser = {
  id: 'owner-1',
  username: 'owner',
  fullName: 'Owner',
  role: 'Owner',
  branchId: null,
};

const CASHIER: AuthUser = {
  id: 'cashier-1',
  username: 'ali',
  fullName: 'Ali',
  role: 'Cashier',
  branchId: 'branch-a',
};

describe('canAccessBranch', () => {
  it('lets the owner access any branch', () => {
    expect(canAccessBranch(OWNER, 'branch-a')).toBe(true);
    expect(canAccessBranch(OWNER, 'branch-b')).toBe(true);
  });

  it('lets a cashier access their own branch', () => {
    expect(canAccessBranch(CASHIER, 'branch-a')).toBe(true);
  });

  it('blocks a cashier from another branch', () => {
    expect(canAccessBranch(CASHIER, 'branch-b')).toBe(false);
  });
});
