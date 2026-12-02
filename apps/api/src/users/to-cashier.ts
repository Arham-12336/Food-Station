import type { Cashier } from '@food/shared';
import { User } from './user.entity.js';

export function toCashier(user: User): Cashier {
  if (!user.branchId) {
    throw new Error(`Cashier ${user.id} has no branch`);
  }
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    branchId: user.branchId,
    isActive: user.isActive,
  };
}
