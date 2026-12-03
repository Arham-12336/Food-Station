import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BranchEntity } from '../branches/branch.entity.js';
import { decimalTransformer } from '../database/decimal.transformer.js';
import { User } from '../users/user.entity.js';

export const ONE_OPEN_SHIFT_PER_CASHIER_INDEX =
  'UQ_shifts_one_open_per_cashier';

@Entity({ name: 'shifts' })
@Index(ONE_OPEN_SHIFT_PER_CASHIER_INDEX, ['cashierId'], {
  unique: true,
  where: '"closed_at" IS NULL',
})
@Check('CHK_shifts_opening_cash', `"opening_cash" >= 0`)
export class ShiftEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  branchId: string;

  @ManyToOne(() => BranchEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: BranchEntity;

  @Column({ type: 'uuid' })
  cashierId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cashier_id' })
  cashier?: User;

  @CreateDateColumn({ type: 'timestamptz' })
  openedAt: Date;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  openingCash: number;

  @Column({ type: 'timestamptz', nullable: true })
  closedAt: Date | null;
}
