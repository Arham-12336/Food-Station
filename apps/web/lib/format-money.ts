const MONEY_FORMAT = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatMoney(amount: number): string {
  return `Rs ${MONEY_FORMAT.format(amount)}`;
}
