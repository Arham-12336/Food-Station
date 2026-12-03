import { BILL_LIMITS } from '../../interfaces/billing/bill.interface.js';
import { BillValidationError } from './bill-validation-error.js';
import { fromScaledInteger, toScaledInteger } from './fixed-point.js';

export function calculateChange(total: number, amountReceived: number): number {
  const decimals = BILL_LIMITS.moneyDecimalPlaces;
  const totalPaisa = toScaledInteger(total, decimals, 'Total');
  const receivedPaisa = toScaledInteger(
    amountReceived,
    decimals,
    'Amount received',
  );
  if (receivedPaisa < totalPaisa) {
    throw new BillValidationError('Amount received is less than the total');
  }
  return fromScaledInteger(receivedPaisa - totalPaisa, decimals);
}
