import type { UserRole } from './user-role.js';

export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  branchId: string | null;
}
