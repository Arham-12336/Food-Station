export interface Cashier {
  id: string;
  username: string;
  fullName: string;
  branchId: string;
  isActive: boolean;
}

export interface CreateCashierRequest {
  username: string;
  fullName: string;
  password: string;
  branchId: string;
}

export interface UpdateCashierRequest {
  fullName?: string;
  branchId?: string;
  isActive?: boolean;
}

export interface ResetPasswordRequest {
  password: string;
}

export const MIN_PASSWORD_LENGTH = 8;

export const CASHIER_LIMITS = {
  fullName: 100,
  password: 200,
} as const;

export const USERNAME_LENGTH = { min: 3, max: 50 } as const;

export const USERNAME_PATTERN = new RegExp(
  `^[a-z0-9._-]{${USERNAME_LENGTH.min},${USERNAME_LENGTH.max}}$`,
);
