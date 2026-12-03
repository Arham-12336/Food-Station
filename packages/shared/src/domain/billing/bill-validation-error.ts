export class BillValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BillValidationError';
  }
}
