import type { Branch } from '@food/shared';
import { BranchEntity } from './branch.entity.js';

export function toBranch(entity: BranchEntity): Branch {
  return {
    id: entity.id,
    name: entity.name,
    address: entity.address,
    phone: entity.phone,
    receiptFooter: entity.receiptFooter,
    isActive: entity.isActive,
  };
}
