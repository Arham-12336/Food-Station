import type { CurrentShiftResponse, Shift } from '@food/shared';
import { apiRequest } from '@/lib/api-client';

export async function fetchCurrentShift(): Promise<Shift | null> {
  const response = await apiRequest<CurrentShiftResponse>('/shifts/current');
  return response.shift;
}

export function openShift(openingCash: number): Promise<Shift> {
  return apiRequest<Shift>('/shifts', {
    method: 'POST',
    body: JSON.stringify({ openingCash }),
  });
}
