import {
  MAX_TAX_RATE_PERCENT,
  type UpdateBusinessSettingsRequest,
} from '@food/shared';
import { IsNumber, Max, Min } from 'class-validator';

const TAX_RATE_DECIMAL_PLACES = 2;

export class UpdateBusinessSettingsDto implements UpdateBusinessSettingsRequest {
  @IsNumber({ maxDecimalPlaces: TAX_RATE_DECIMAL_PLACES })
  @Min(0)
  @Max(MAX_TAX_RATE_PERCENT)
  taxRatePercent: number;
}
