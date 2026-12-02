import type {
  Cashier,
  CreateCashierRequest,
  UpdateCashierRequest,
} from '@food/shared';
import { apiRequest } from '@/lib/api-client';

export function fetchCashiers(): Promise<Cashier[]> {
  return apiRequest<Cashier[]>('/cashiers');
}

export function createCashier(request: CreateCashierRequest): Promise<Cashier> {
  return apiRequest<Cashier>('/cashiers', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateCashier(
  id: string,
  request: UpdateCashierRequest,
): Promise<Cashier> {
  return apiRequest<Cashier>(`/cashiers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}

export function resetCashierPassword(
  id: string,
  password: string,
): Promise<void> {
  return apiRequest<void>(`/cashiers/${id}/password`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
  });
}
