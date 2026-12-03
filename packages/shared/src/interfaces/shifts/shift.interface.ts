export const SHIFT_LIMITS = {
  maxOpeningCash: 1_000_000,
  cashDecimalPlaces: 2,
} as const;

export interface Shift {
  id: string;
  branchId: string;
  cashierId: string;
  openedAt: string;
  openingCash: number;
  closedAt: string | null;
}

export interface OpenShiftRequest {
  openingCash: number;
}

export interface CurrentShiftResponse {
  shift: Shift | null;
}
