import { describe, it, expect } from 'vitest';
import { validateVatId } from '../validators/vat-id-validator.js';

describe('validateVatId', () => {
  describe('valid VAT IDs', () => {
    it('validates German VAT ID', () => {
      const result = validateVatId('DE123456789', 'DE');
      expect(result.valid).toBe(true);
      expect(result.formatValid).toBe(true);
      expect(result.countryMatch).toBe(true);
    });

    it('validates French VAT ID', () => {
      const result = validateVatId('FR12345678901', 'FR');
      expect(result.valid).toBe(true);
    });

    it('validates Spanish VAT ID', () => {
      const result = validateVatId('ESA12345678', 'ES');
      expect(result.valid).toBe(true);
    });

    it('validates Italian VAT ID', () => {
      const result = validateVatId('IT12345678901', 'IT');
      expect(result.valid).toBe(true);
    });

    it('validates Polish VAT ID', () => {
      const result = validateVatId('PL1234567890', 'PL');
      expect(result.valid).toBe(true);
    });
  });

  describe('invalid VAT IDs', () => {
    it('rejects too-short German ID', () => {
      const result = validateVatId('DE1234', 'DE');
      expect(result.valid).toBe(false);
      expect(result.formatValid).toBe(false);
    });

    it('rejects country mismatch', () => {
      const result = validateVatId('FR12345678901', 'DE');
      expect(result.valid).toBe(false);
      expect(result.countryMatch).toBe(false);
    });

    it('rejects empty string prefix mismatch', () => {
      const result = validateVatId('XX123', 'DE');
      expect(result.valid).toBe(false);
      expect(result.countryMatch).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('trims whitespace', () => {
      const result = validateVatId('  DE123456789  ', 'DE');
      expect(result.valid).toBe(true);
    });

    it('uppercases input', () => {
      const result = validateVatId('de123456789', 'DE');
      expect(result.valid).toBe(true);
    });
  });
});
