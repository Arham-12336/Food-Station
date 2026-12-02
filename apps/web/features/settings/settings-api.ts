import type {
  BusinessSettings,
  UpdateBusinessSettingsRequest,
} from '@food/shared';
import { apiRequest } from '@/lib/api-client';

export function fetchBusinessSettings(): Promise<BusinessSettings> {
  return apiRequest<BusinessSettings>('/settings');
}

export function updateBusinessSettings(
  request: UpdateBusinessSettingsRequest,
): Promise<BusinessSettings> {
  return apiRequest<BusinessSettings>('/settings', {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}
