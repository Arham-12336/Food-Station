import {
  DISCOUNT_KINDS,
  PRICING_UNITS,
  type DiscountKind,
  type PricingUnit,
} from '@food/shared';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { decimalTransformer } from '../../database/decimal.transformer.js';
import { MONEY_COLUMN } from '../../database/money-column.js';
import { MenuItemEntity } from '../../menu/menu-item.entity.js';
import { OrderEntity } from './order.entity.js';

@Entity({ name: 'order_items' })
@Unique('UQ_order_items_order_line', ['orderId', 'lineNumber'])
export class OrderItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  orderId: string;

  @ManyToOne(() => OrderEntity, (order) => order.items, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'order_id' })
  order?: Relation<OrderEntity>;

  @Column({ type: 'integer' })
  lineNumber: number;

  @Column({ type: 'uuid' })
  menuItemId: string;

  @ManyToOne(() => MenuItemEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'menu_item_id' })
  menuItem?: MenuItemEntity;

  @Column({ type: 'varchar', length: 100 })
  itemName: string;

  @Column({ type: 'enum', enum: PRICING_UNITS, enumName: 'pricing_unit' })
  pricingUnit: PricingUnit;

  @Column(MONEY_COLUMN)
  unitPrice: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 3,
    transformer: decimalTransformer,
  })
  quantity: number;

  @Column({
    type: 'enum',
    enum: DISCOUNT_KINDS,
    enumName: 'discount_kind',
    nullable: true,
  })
  discountKind: DiscountKind | null;

  @Column({ ...MONEY_COLUMN, nullable: true })
  discountValue: number | null;

  @Column({ ...MONEY_COLUMN, default: 0 })
  grossAmount: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  discountAmount: number;

  @Column({ ...MONEY_COLUMN, default: 0 })
  lineTotal: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
