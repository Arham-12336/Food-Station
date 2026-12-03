import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';

export const BUSINESS_TIME_ZONE = 'Asia/Karachi';

export interface AllocatedOrderNumber {
  orderNumber: number;
  businessDate: string;
}

const ALLOCATE_NEXT_NUMBER_SQL = `
  INSERT INTO order_counters (branch_id, business_date, last_number)
  VALUES ($1, (now() AT TIME ZONE $2)::date, 1)
  ON CONFLICT (branch_id, business_date)
  DO UPDATE SET last_number = order_counters.last_number + 1
  RETURNING last_number AS "orderNumber", business_date::text AS "businessDate"
`;

@Injectable()
export class OrderNumberAllocator {
  async allocate(
    manager: EntityManager,
    branchId: string,
  ): Promise<AllocatedOrderNumber> {
    const rows: AllocatedOrderNumber[] = await manager.query(
      ALLOCATE_NEXT_NUMBER_SQL,
      [branchId, BUSINESS_TIME_ZONE],
    );
    const allocated = rows[0];
    if (!allocated) {
      throw new Error(`Could not allocate an order number for ${branchId}`);
    }
    return allocated;
  }
}
