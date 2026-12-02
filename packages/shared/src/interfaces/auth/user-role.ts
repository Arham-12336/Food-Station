export const USER_ROLES = ['Owner', 'Cashier'] as const;

export type UserRole = (typeof USER_ROLES)[number];
