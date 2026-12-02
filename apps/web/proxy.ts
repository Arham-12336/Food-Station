import { SESSION_COOKIE_NAME } from '@food/shared';
import { NextResponse, type NextRequest } from 'next/server';
import { LOGIN_PATH } from '@/features/auth/home-path';

export function proxy(request: NextRequest) {
  if (request.cookies.has(SESSION_COOKIE_NAME)) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
}

export const config = {
  matcher: ['/pos/:path*', '/admin/:path*'],
};
