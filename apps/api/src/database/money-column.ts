import { decimalTransformer } from './decimal.transformer.js';

export const MONEY_COLUMN = {
  type: 'numeric',
  precision: 12,
  scale: 2,
  transformer: decimalTransformer,
} as const;
