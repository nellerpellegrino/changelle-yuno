import { describe, it, expect } from 'vitest';
import { VatError, VatValidationError } from '../errors/index.js';

describe('VatError', () => {
  it('creates with message and default status 500', () => {
    const err = new VatError('Something went wrong');
    expect(err.message).toBe('Something went wrong');
    expect(err.statusCode).toBe(500);
    expect(err.name).toBe('VatError');
  });

  it('creates with custom status code', () => {
    const err = new VatError('Not found', 404);
    expect(err.statusCode).toBe(404);
  });

  it('is an instance of Error', () => {
    const err = new VatError('test');
    expect(err).toBeInstanceOf(Error);
  });
});

describe('VatValidationError', () => {
  it('creates with message and default status 400', () => {
    const err = new VatValidationError('Invalid input');
    expect(err.message).toBe('Invalid input');
    expect(err.statusCode).toBe(400);
    expect(err.name).toBe('VatValidationError');
  });

  it('stores validation details', () => {
    const details = { field: ['is required'] };
    const err = new VatValidationError('Validation failed', details);
    expect(err.details).toEqual(details);
  });

  it('is an instance of VatError and Error', () => {
    const err = new VatValidationError('test');
    expect(err).toBeInstanceOf(VatError);
    expect(err).toBeInstanceOf(Error);
  });

  it('has undefined details when not provided', () => {
    const err = new VatValidationError('test');
    expect(err.details).toBeUndefined();
  });
});
