import type { Shift } from '@food/shared';
import { ShiftEntity } from './shift.entity.js';

export function toShift(entity: ShiftEntity): Shift {
  return {
    id: entity.id,
    branchId: entity.branchId,
    cashierId: entity.cashierId,
    openedAt: entity.openedAt.toISOString(),
    openingCash: entity.openingCash,
    closedAt: entity.closedAt?.toISOString() ?? null,
  };
}
