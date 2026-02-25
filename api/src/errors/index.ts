export class VatError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
  ) {
    super(message);
    this.name = 'VatError';
  }
}

export class VatValidationError extends VatError {
  constructor(
    message: string,
    public details?: Record<string, string[]>,
  ) {
    super(message, 400);
    this.name = 'VatValidationError';
  }
}
