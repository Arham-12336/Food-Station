import {
  Check,
  Column,
  Entity,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { decimalTransformer } from '../database/decimal.transformer.js';

export const BUSINESS_SETTINGS_ROW_ID = 1;

@Entity({ name: 'business_settings' })
@Check('CHK_business_settings_single_row', `"id" = ${BUSINESS_SETTINGS_ROW_ID}`)
@Check(
  'CHK_business_settings_tax_rate',
  `"tax_rate_percent" >= 0 AND "tax_rate_percent" <= 100`,
)
export class BusinessSettingsEntity {
  @PrimaryColumn({ type: 'smallint' })
  id: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 2,
    default: 0,
    transformer: decimalTransformer,
  })
  taxRatePercent: number;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
