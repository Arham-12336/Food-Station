export function parseDecimal(
  input: string,
  maxDecimalPlaces: number,
): number | null {
  const pattern = new RegExp(`^\\d+(\\.\\d{1,${maxDecimalPlaces}})?$`);
  const trimmed = input.trim().replaceAll(',', '');
  return pattern.test(trimmed) ? Number(trimmed) : null;
}
