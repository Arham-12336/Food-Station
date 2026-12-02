import { describe, expect, it } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { loginErrorMessage } from './login-error-message';

describe('loginErrorMessage', () => {
  it('explains wrong credentials', () => {
    expect(loginErrorMessage(new ApiError(401, 'Unauthorized'))).toBe(
      'Wrong username or password.',
    );
  });

  it('asks the user to wait after too many attempts', () => {
    expect(loginErrorMessage(new ApiError(429, 'Too Many Requests'))).toMatch(
      /wait a minute/,
    );
  });

  it('shows the server message for other API errors', () => {
    expect(
      loginErrorMessage(new ApiError(400, 'password should not be empty')),
    ).toBe('password should not be empty');
  });

  it('falls back to a connection message when the server is unreachable', () => {
    expect(loginErrorMessage(new TypeError('Failed to fetch'))).toMatch(
      /Check the connection/,
    );
  });
});
