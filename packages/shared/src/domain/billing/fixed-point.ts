import { BillValidationError } from './bill-validation-error.js';

const PRECISION_TOLERANCE = 1e-6;

export function toScaledInteger(
  value: number,
  decimalPlaces: number,
  label: string,
): number {
  const scale = 10 ** decimalPlaces;
  const scaled = Math.round(value * scale);
  if (
    !Number.isFinite(value) ||
    Math.abs(value * scale - scaled) > PRECISION_TOLERANCE
  ) {
    throw new BillValidationError(
      `${label} must be a number with at most ${decimalPlaces} decimal places`,
    );
  }
  return scaled;
}

export function fromScaledInteger(
  value: number,
  decimalPlaces: number,
): number {
  return value / 10 ** decimalPlaces;
}

export function divideRoundingHalfUp(
  numerator: number,
  denominator: number,
): number {
  return Math.floor((2 * numerator + denominator) / (2 * denominator));
}
