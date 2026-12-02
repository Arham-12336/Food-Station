export interface BusinessSettings {
  taxRatePercent: number;
}

export type UpdateBusinessSettingsRequest = BusinessSettings;

export const MAX_TAX_RATE_PERCENT = 100;
