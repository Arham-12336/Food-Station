import { PRICING_UNITS, type PricingUnit } from '@food/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from '../database/decimal.transformer.js';
import { MenuCategoryEntity } from './menu-category.entity.js';

@Entity({ name: 'menu_items' })
@Unique('UQ_menu_items_category_name', ['categoryId', 'name'])
@Check('CHK_menu_items_price_positive', `"price" > 0`)
export class MenuItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => MenuCategoryEntity, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'category_id' })
  category?: MenuCategoryEntity;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'enum', enum: PRICING_UNITS, enumName: 'pricing_unit' })
  pricingUnit: PricingUnit;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: decimalTransformer,
  })
  price: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
