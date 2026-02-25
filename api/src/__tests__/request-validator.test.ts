import { describe, it, expect } from 'vitest';
import { vatCalculationSchema, batchRequestSchema, vatIdValidationSchema } from '../validators/request-validator.js';

describe('vatCalculationSchema', () => {
  const validRequest = {
    customerCountry: 'DE',
    productAmount: 100,
    productCategory: 'clothing',
    customerType: 'B2C',
  };

  it('accepts a valid request', () => {
    const result = vatCalculationSchema.safeParse(validRequest);
    expect(result.success).toBe(true);
  });

  it('accepts request with optional vatId', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, vatId: 'DE123456789' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid country code', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, customerCountry: 'XX' });
    expect(result.success).toBe(false);
  });

  it('rejects negative amount', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, productAmount: -10 });
    expect(result.success).toBe(false);
  });

  it('rejects zero amount', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, productAmount: 0 });
    expect(result.success).toBe(false);
  });

  it('rejects amount over 1 million', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, productAmount: 1_000_001 });
    expect(result.success).toBe(false);
  });

  it('rejects invalid product category', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, productCategory: 'electronics' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid customer type', () => {
    const result = vatCalculationSchema.safeParse({ ...validRequest, customerType: 'B2G' });
    expect(result.success).toBe(false);
  });

  it('rejects missing required fields', () => {
    const result = vatCalculationSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe('batchRequestSchema', () => {
  const validTransaction = {
    customerCountry: 'DE',
    productAmount: 100,
    productCategory: 'clothing',
    customerType: 'B2C',
  };

  it('accepts a valid batch', () => {
    const result = batchRequestSchema.safeParse({ transactions: [validTransaction] });
    expect(result.success).toBe(true);
  });

  it('accepts multiple transactions', () => {
    const result = batchRequestSchema.safeParse({ transactions: [validTransaction, validTransaction, validTransaction] });
    expect(result.success).toBe(true);
  });

  it('rejects empty transactions array', () => {
    const result = batchRequestSchema.safeParse({ transactions: [] });
    expect(result.success).toBe(false);
  });

  it('rejects missing transactions field', () => {
    const result = batchRequestSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it('rejects invalid transaction in batch', () => {
    const result = batchRequestSchema.safeParse({ transactions: [{ customerCountry: 'XX' }] });
    expect(result.success).toBe(false);
  });
});

describe('vatIdValidationSchema', () => {
  it('accepts valid input', () => {
    const result = vatIdValidationSchema.safeParse({ vatId: 'DE123456789', countryCode: 'DE' });
    expect(result.success).toBe(true);
  });

  it('rejects empty vatId', () => {
    const result = vatIdValidationSchema.safeParse({ vatId: '', countryCode: 'DE' });
    expect(result.success).toBe(false);
  });

  it('rejects missing vatId', () => {
    const result = vatIdValidationSchema.safeParse({ countryCode: 'DE' });
    expect(result.success).toBe(false);
  });

  it('rejects invalid country code', () => {
    const result = vatIdValidationSchema.safeParse({ vatId: 'XX123', countryCode: 'XX' });
    expect(result.success).toBe(false);
  });
});
