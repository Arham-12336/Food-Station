import type { CookieOptions } from 'express';
import type { NodeEnvironment } from '../config/environment.js';

const MILLISECONDS_PER_HOUR = 60 * 60 * 1000;

export function buildSessionCookieOptions(
  nodeEnvironment: NodeEnvironment,
  sessionTtlHours: number,
): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: nodeEnvironment === 'production',
    path: '/',
    maxAge: sessionTtlHours * MILLISECONDS_PER_HOUR,
  };
}
