import type { DiningTable } from '@food/shared';
import { DiningTableEntity } from './dining-table.entity.js';

export function toDiningTable(entity: DiningTableEntity): DiningTable {
  return {
    id: entity.id,
    branchId: entity.branchId,
    name: entity.name,
    isActive: entity.isActive,
  };
}
