import { ApiError } from './api-client';

export const CONNECTION_ERROR_MESSAGE =
  'Could not reach the server. Check the connection and try again.';

export function describeError(error: unknown): string {
  return error instanceof ApiError ? error.message : CONNECTION_ERROR_MESSAGE;
}
