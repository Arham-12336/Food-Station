import type { AuthUser, UserRole } from '@food/shared';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard.js';

const CASHIER: AuthUser = {
  id: 'user-1',
  username: 'cashier',
  fullName: 'Cashier',
  role: 'Cashier',
  branchId: 'branch-1',
};

function createContext(user: AuthUser | undefined): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

function createGuard(requiredRoles: UserRole[] | undefined): RolesGuard {
  const reflector = {
    getAllAndOverride: () => requiredRoles,
  } as unknown as Reflector;
  return new RolesGuard(reflector);
}

describe('RolesGuard', () => {
  it('allows any signed-in user when the route names no roles', () => {
    expect(createGuard(undefined).canActivate(createContext(CASHIER))).toBe(
      true,
    );
  });

  it('allows a user whose role is listed', () => {
    expect(
      createGuard(['Owner', 'Cashier']).canActivate(createContext(CASHIER)),
    ).toBe(true);
  });

  it('forbids a user whose role is not listed', () => {
    expect(() =>
      createGuard(['Owner']).canActivate(createContext(CASHIER)),
    ).toThrow(ForbiddenException);
  });

  it('forbids a request without a user when roles are required', () => {
    expect(() =>
      createGuard(['Owner']).canActivate(createContext(undefined)),
    ).toThrow(ForbiddenException);
  });
});
