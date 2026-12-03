import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { BranchEntity } from '../../branches/branch.entity.js';

@Entity({ name: 'order_counters' })
export class OrderCounterEntity {
  @PrimaryColumn({ type: 'uuid' })
  branchId: string;

  @ManyToOne(() => BranchEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: BranchEntity;

  @PrimaryColumn({ type: 'date' })
  businessDate: string;

  @Column({ type: 'integer' })
  lastNumber: number;
}
