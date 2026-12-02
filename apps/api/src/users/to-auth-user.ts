import type { AuthUser } from '@food/shared';
import { User } from './user.entity.js';

export function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    role: user.role,
    branchId: user.branchId,
  };
}
