import {
  DISCOUNT_KINDS,
  ORDER_STATUSES,
  ORDER_TYPES,
  PAYMENT_METHODS,
  type DiscountKind,
  type OrderStatus,
  type OrderType,
  type PaymentMethod,
} from '@food/shared';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { BranchEntity } from '../../branches/branch.entity.js';
import { CustomerEntity } from '../../customers/customer.entity.js';
import { decimalTransformer } from '../../database/decimal.transformer.js';
import { MONEY_COLUMN } from '../../database/money-column.js';
import { ShiftEntity } from '../../shifts/shift.entity.js';
import { DiningTableEntity } from '../../tables/dining-table.entity.js';
import { User } from '../../users/user.entity.js';
import { OrderItemEntity } from './order-item.entity.js';

export const ONE_OPEN_ORDER_PER_TABLE_INDEX = 'UQ_orders_one_open_per_table';

@Entity({ name: 'orders' })
@Unique('UQ_orders_branch_day_number', [
  'branchId',
  'businessDate',
  'orderNumber',
])
@Index(ONE_OPEN_ORDER_PER_TABLE_INDEX, ['tableId'], {
  unique: true,
  where: `"status" = 'Open'`,
})
@Index('IDX_orders_branch_status', ['branchId', 'status'])
export class OrderEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  branchId: string;

  @ManyToOne(() => BranchEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'branch_id' })
  branch?: BranchEntity;

  @Column({ type: 'integer' })
  orderNumber: number;

  @Column({ type: 'date' })
  businessDate: string;

  @Column({ type: 'enum', enum: ORDER_TYPES, enumName: 'order_type' })
  type: OrderType;

  @Column({
    type: 'enum',
    enum: ORDER_STATUSES,
    enumName: 'order_status',
    default: 'Open',
  })
  status: OrderStatus;

  @Column({ type: 'uuid', nullable: true })
  tableId: string | null;

  @ManyToOne(() => DiningTableEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'table_id' })
  table?: DiningTableEntity | null;

  @Column({ type: 'uuid', nullable: true })
  customerId: string | null;

  @ManyToOne(() => CustomerEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer?: CustomerEntity | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  customerPhone: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  customerName: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  deliveryAddress: string | null;

  @Column({
    type: 'enum',
    enum: DISCOUNT_KINDS,
    enumName: 'discount_kind',
    nullable: true,
  })
  billDiscountKind: DiscountKind | null;

  @Column({ ...MONEY_COLUMN, nullable: true })
  billDiscountValue: number | null;

  @Column({ ...MONEY_COLUMN, default: 0 })
  deliveryCharge: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  subtotal: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  billDiscountAmount: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    transformer: decimalTransformer,
  })
  taxRatePercent: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  taxAmount: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  roundingAdjustment: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  total: number;

  @Column({
    type: 'enum',
    enum: PAYMENT_METHODS,
    enumName: 'payment_method',
    nullable: true,
  })
  paymentMethod: PaymentMethod | null;

  @Column({ ...MONEY_COLUMN, nullable: true })
  amountReceived: number | null;

  @Column({ ...MONEY_COLUMN, nullable: true })
  changeGiven: number | null;

  @Column({ type: 'uuid' })
  createdById: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy?: User;

  @Column({ type: 'uuid', nullable: true })
  paidShiftId: string | null;

  @ManyToOne(() => ShiftEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'paid_shift_id' })
  paidShift?: ShiftEntity | null;

  @Column({ type: 'timestamptz', nullable: true })
  paidAt: Date | null;

  @Column({ type: 'uuid', nullable: true })
  cancelledById: string | null;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cancelled_by_id' })
  cancelledBy?: User | null;

  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cancelReason: string | null;

  @OneToMany(() => OrderItemEntity, (item) => item.order)
  items?: Relation<OrderItemEntity[]>;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
