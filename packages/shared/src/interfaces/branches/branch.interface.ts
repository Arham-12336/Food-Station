export const BRANCH_LIMITS = {
  name: 100,
  address: 255,
  phone: 30,
  receiptFooter: 255,
} as const;

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  receiptFooter: string;
  isActive: boolean;
}

export interface CreateBranchRequest {
  name: string;
  address: string;
  phone: string;
  receiptFooter: string;
}

export interface UpdateBranchRequest extends Partial<CreateBranchRequest> {
  isActive?: boolean;
}
