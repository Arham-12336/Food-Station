import type {
  Branch,
  CreateBranchRequest,
  UpdateBranchRequest,
} from '@food/shared';
import { apiRequest } from '@/lib/api-client';

export function fetchBranches(): Promise<Branch[]> {
  return apiRequest<Branch[]>('/branches');
}

export function createBranch(request: CreateBranchRequest): Promise<Branch> {
  return apiRequest<Branch>('/branches', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateBranch(
  id: string,
  request: UpdateBranchRequest,
): Promise<Branch> {
  return apiRequest<Branch>(`/branches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}
