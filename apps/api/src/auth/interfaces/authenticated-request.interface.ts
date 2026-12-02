import type { AuthUser } from '@food/shared';
import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}
