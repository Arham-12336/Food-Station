export const DINING_TABLE_LIMITS = {
  name: 30,
} as const;

export interface DiningTable {
  id: string;
  branchId: string;
  name: string;
  isActive: boolean;
}

export interface CreateDiningTableRequest {
  name: string;
}

export interface UpdateDiningTableRequest {
  name?: string;
  isActive?: boolean;
}
