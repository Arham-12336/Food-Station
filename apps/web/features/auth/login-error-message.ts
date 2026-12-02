import { ApiError } from '@/lib/api-client';
import { describeError } from '@/lib/describe-error';

const HTTP_UNAUTHORIZED = 401;
const HTTP_TOO_MANY_REQUESTS = 429;

export const MISSING_CREDENTIALS_MESSAGE = 'Enter your username and password.';

export function loginErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === HTTP_UNAUTHORIZED) {
    return 'Wrong username or password.';
  }
  if (error instanceof ApiError && error.status === HTTP_TOO_MANY_REQUESTS) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  return describeError(error);
}
