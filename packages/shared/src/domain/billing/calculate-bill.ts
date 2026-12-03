import {
  BILL_LIMITS,
  type BillBreakdown,
  type BillInput,
  type BillLineBreakdown,
  type BillLineInput,
  type Discount,
} from '../../interfaces/billing/bill.interface.js';
import type { PricingUnit } from '../../interfaces/menu/menu-item.interface.js';
import { BillValidationError } from './bill-validation-error.js';
import {
  divideRoundingHalfUp,
  fromScaledInteger,
  toScaledInteger,
} from './fixed-point.js';

const PAISA_PER_RUPEE = 100;
const BASIS_POINTS_PER_WHOLE = 10_000;
const GRAMS_PER_KG = 1000;
const MAX_PERCENT_BASIS_POINTS = 100 * 100;

interface LineInPaisa {
  grossAmount: number;
  discountAmount: number;
  lineTotal: number;
}

const GROSS_AMOUNT_BY_UNIT: Record<
  PricingUnit,
  (unitPricePaisa: number, quantity: number, label: string) => number
> = {
  Piece: pieceGrossAmount,
  Kg: weightGrossAmount,
};

export function calculateBill(input: BillInput): BillBreakdown {
  if (input.lines.length === 0) {
    throw new BillValidationError('A bill needs at least one item');
  }
  const lines = input.lines.map((line, index) =>
    calculateLine(line, `Item ${index + 1}`),
  );
  const subtotal = sum(lines.map(({ lineTotal }) => lineTotal));
  const billDiscountAmount = discountAmount(
    input.billDiscount,
    subtotal,
    'Bill discount',
  );
  const taxableAmount = subtotal - billDiscountAmount;
  const taxAmount = divideRoundingHalfUp(
    taxableAmount * percentToBasisPoints(input.taxRatePercent, 'Tax rate'),
    BASIS_POINTS_PER_WHOLE,
  );
  const deliveryCharge = deliveryChargeInPaisa(input.deliveryCharge ?? 0);
  const unroundedTotal = taxableAmount + taxAmount + deliveryCharge;
  const total = roundToWholeRupees(unroundedTotal);

  return {
    lines: lines.map(lineToRupees),
    subtotal: toRupees(subtotal),
    billDiscountAmount: toRupees(billDiscountAmount),
    taxableAmount: toRupees(taxableAmount),
    taxAmount: toRupees(taxAmount),
    deliveryCharge: toRupees(deliveryCharge),
    roundingAdjustment: toRupees(total - unroundedTotal),
    total: toRupees(total),
  };
}

function calculateLine(line: BillLineInput, label: string): LineInPaisa {
  const unitPrice = toPaisa(line.unitPrice, `${label} price`);
  if (unitPrice < 0) {
    throw new BillValidationError(`${label} price cannot be negative`);
  }
  const grossAmount = GROSS_AMOUNT_BY_UNIT[line.pricingUnit](
    unitPrice,
    line.quantity,
    label,
  );
  const lineDiscount = discountAmount(
    line.discount,
    grossAmount,
    `${label} discount`,
  );
  return {
    grossAmount,
    discountAmount: lineDiscount,
    lineTotal: grossAmount - lineDiscount,
  };
}

function pieceGrossAmount(
  unitPricePaisa: number,
  quantity: number,
  label: string,
): number {
  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > BILL_LIMITS.maxPieceQuantity
  ) {
    throw new BillValidationError(
      `${label} quantity must be a whole number from 1 to ${BILL_LIMITS.maxPieceQuantity}`,
    );
  }
  return unitPricePaisa * quantity;
}

function weightGrossAmount(
  pricePerKgPaisa: number,
  weightKg: number,
  label: string,
): number {
  const grams = toScaledInteger(
    weightKg,
    BILL_LIMITS.weightDecimalPlaces,
    `${label} weight`,
  );
  if (grams < 1 || grams > BILL_LIMITS.maxWeightKg * GRAMS_PER_KG) {
    throw new BillValidationError(
      `${label} weight must be more than 0 and at most ${BILL_LIMITS.maxWeightKg} kg`,
    );
  }
  return divideRoundingHalfUp(pricePerKgPaisa * grams, GRAMS_PER_KG);
}

function discountAmount(
  discount: Discount | undefined,
  base: number,
  label: string,
): number {
  if (!discount) {
    return 0;
  }
  if (discount.kind === 'Percent') {
    return divideRoundingHalfUp(
      base * percentToBasisPoints(discount.percent, label),
      BASIS_POINTS_PER_WHOLE,
    );
  }
  const amount = toPaisa(discount.amount, label);
  if (amount < 0) {
    throw new BillValidationError(`${label} cannot be negative`);
  }
  if (amount > base) {
    throw new BillValidationError(
      `${label} cannot be more than the amount it applies to`,
    );
  }
  return amount;
}

function percentToBasisPoints(percent: number, label: string): number {
  const basisPoints = toScaledInteger(
    percent,
    BILL_LIMITS.percentDecimalPlaces,
    label,
  );
  if (basisPoints < 0 || basisPoints > MAX_PERCENT_BASIS_POINTS) {
    throw new BillValidationError(`${label} must be from 0 to 100 percent`);
  }
  return basisPoints;
}

function deliveryChargeInPaisa(deliveryCharge: number): number {
  const charge = toPaisa(deliveryCharge, 'Delivery charge');
  if (charge < 0 || charge > BILL_LIMITS.maxDeliveryCharge * PAISA_PER_RUPEE) {
    throw new BillValidationError(
      `Delivery charge must be from 0 to ${BILL_LIMITS.maxDeliveryCharge}`,
    );
  }
  return charge;
}

function roundToWholeRupees(paisa: number): number {
  return divideRoundingHalfUp(paisa, PAISA_PER_RUPEE) * PAISA_PER_RUPEE;
}

function toPaisa(rupees: number, label: string): number {
  return toScaledInteger(rupees, BILL_LIMITS.moneyDecimalPlaces, label);
}

function toRupees(paisa: number): number {
  return fromScaledInteger(paisa, BILL_LIMITS.moneyDecimalPlaces);
}

function lineToRupees(line: LineInPaisa): BillLineBreakdown {
  return {
    grossAmount: toRupees(line.grossAmount),
    discountAmount: toRupees(line.discountAmount),
    lineTotal: toRupees(line.lineTotal),
  };
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
