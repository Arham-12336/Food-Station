import type { UserRole } from '@food/shared';

export const LOGIN_PATH = '/login';

const HOME_PATH_BY_ROLE: Record<UserRole, string> = {
  Owner: '/admin',
  Cashier: '/pos',
};

export function homePathForRole(role: UserRole): string {
  return HOME_PATH_BY_ROLE[role];
}
