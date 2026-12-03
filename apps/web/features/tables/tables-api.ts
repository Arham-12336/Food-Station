import type {
  CreateDiningTableRequest,
  DiningTable,
  UpdateDiningTableRequest,
} from '@food/shared';
import { apiRequest } from '@/lib/api-client';

const tablesPath = (branchId: string) => `/branches/${branchId}/tables`;

export function fetchTables(branchId: string): Promise<DiningTable[]> {
  return apiRequest<DiningTable[]>(tablesPath(branchId));
}

export function createTable(
  branchId: string,
  request: CreateDiningTableRequest,
): Promise<DiningTable> {
  return apiRequest<DiningTable>(tablesPath(branchId), {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateTable(
  branchId: string,
  id: string,
  request: UpdateDiningTableRequest,
): Promise<DiningTable> {
  return apiRequest<DiningTable>(`${tablesPath(branchId)}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}
