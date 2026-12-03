const PHONE_SEPARATORS = /[\s\-().]/g;

export const PHONE_PATTERN = /^\+?\d{7,15}$/;

export function normalizePhone(phone: string): string {
  return phone.trim().replace(PHONE_SEPARATORS, '');
}
