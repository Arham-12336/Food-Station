import { SHIFT_LIMITS, type OpenShiftRequest } from '@food/shared';
import { IsNumber, Max, Min } from 'class-validator';

export class OpenShiftDto implements OpenShiftRequest {
  @IsNumber({ maxDecimalPlaces: SHIFT_LIMITS.cashDecimalPlaces })
  @Min(0)
  @Max(SHIFT_LIMITS.maxOpeningCash)
  openingCash: number;
}
