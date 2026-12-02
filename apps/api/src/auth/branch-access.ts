import type { AuthUser } from '@food/shared';

export function canAccessBranch(user: AuthUser, branchId: string): boolean {
  return user.role === 'Owner' || user.branchId === branchId;
}
