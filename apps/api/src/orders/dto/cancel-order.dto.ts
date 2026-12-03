import { ORDER_LIMITS, type CancelOrderRequest } from '@food/shared';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.transform.js';

export class CancelOrderDto implements CancelOrderRequest {
  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(ORDER_LIMITS.cancelReason)
  reason?: string;
}
