import { describe, it, expect } from 'vitest';
import { calculateVat } from '../engine/calculator.js';
import type { VatCalculationRequest } from '../types/index.js';

describe('calculateVat', () => {
  describe('B2C sales', () => {
    it('applies destination country standard rate for clothing', () => {
      const req: VatCalculationRequest = {
        customerCountry: 'DE',
        productAmount: 100,
        productCategory: 'clothing',
        customerType: 'B2C',
      };
      const result = calculateVat(req);
      expect(result.vatRate).toBe(19);
      expect(result.vatAmount).toBe(19);
      expect(result.grossTotal).toBe(119);
      expect(result.reverseCharge).toBe(false);
      expect(result.currency).toBe('EUR');
    });

    it('applies 0% for children clothing in Ireland', () => {
      const result = calculateVat({
        customerCountry: 'IE',
        productAmount: 55,
        productCategory: 'childrens_clothing',
        customerType: 'B2C',
      });
      expect(result.vatRate).toBe(0);
      expect(result.vatAmount).toBe(0);
      expect(result.grossTotal).toBe(55);
    });

    it('applies 8% for children clothing in Poland', () => {
      const result = calculateVat({
        customerCountry: 'PL',
        productAmount: 100,
        productCategory: 'childrens_clothing',
        customerType: 'B2C',
      });
      expect(result.vatRate).toBe(8);
      expect(result.vatAmount).toBe(8);
      expect(result.grossTotal).toBe(108);
    });

    it('applies 25.5% for Finland', () => {
      const result = calculateVat({
        customerCountry: 'FI',
        productAmount: 200,
        productCategory: 'clothing',
        customerType: 'B2C',
      });
      expect(result.vatRate).toBe(25.5);
      expect(result.vatAmount).toBe(51);
      expect(result.grossTotal).toBe(251);
    });

    it('handles decimal amounts correctly', () => {
      const result = calculateVat({
        customerCountry: 'FR',
        productAmount: 99.99,
        productCategory: 'luxury_goods',
        customerType: 'B2C',
      });
      expect(result.vatRate).toBe(20);
      expect(result.vatAmount).toBe(20);
      expect(result.grossTotal).toBe(119.99);
    });

    it('handles small amounts', () => {
      const result = calculateVat({
        customerCountry: 'IE',
        productAmount: 10,
        productCategory: 'clothing',
        customerType: 'B2C',
      });
      expect(result.vatRate).toBe(23);
      expect(result.vatAmount).toBe(2.3);
      expect(result.grossTotal).toBe(12.3);
    });
  });

  describe('B2B with valid VAT ID - reverse charge', () => {
    it('applies 0% reverse charge for intra-EU B2B with valid VAT ID', () => {
      const result = calculateVat({
        customerCountry: 'DE',
        productAmount: 500,
        productCategory: 'clothing',
        customerType: 'B2B',
        vatId: 'DE123456789',
      });
      expect(result.vatRate).toBe(0);
      expect(result.vatAmount).toBe(0);
      expect(result.grossTotal).toBe(500);
      expect(result.reverseCharge).toBe(true);
    });

    it('applies 0% reverse charge for FR B2B', () => {
      const result = calculateVat({
        customerCountry: 'FR',
        productAmount: 350,
        productCategory: 'luxury_goods',
        customerType: 'B2B',
        vatId: 'FR12345678901',
      });
      expect(result.vatRate).toBe(0);
      expect(result.reverseCharge).toBe(true);
    });
  });

  describe('B2B domestic Spain - no reverse charge', () => {
    it('applies normal Spanish VAT for domestic B2B', () => {
      const result = calculateVat({
        customerCountry: 'ES',
        productAmount: 400,
        productCategory: 'clothing',
        customerType: 'B2B',
        vatId: 'ESA12345678',
      });
      expect(result.vatRate).toBe(21);
      expect(result.vatAmount).toBe(84);
      expect(result.grossTotal).toBe(484);
      expect(result.reverseCharge).toBe(false);
    });
  });

  describe('B2B without VAT ID', () => {
    it('applies normal destination VAT when no VAT ID provided', () => {
      const result = calculateVat({
        customerCountry: 'DE',
        productAmount: 300,
        productCategory: 'clothing',
        customerType: 'B2B',
      });
      expect(result.vatRate).toBe(19);
      expect(result.vatAmount).toBe(57);
      expect(result.grossTotal).toBe(357);
      expect(result.reverseCharge).toBe(false);
    });
  });

  describe('B2B with mismatched VAT ID country', () => {
    it('applies normal VAT when VAT ID country does not match', () => {
      const result = calculateVat({
        customerCountry: 'DE',
        productAmount: 150,
        productCategory: 'clothing',
        customerType: 'B2B',
        vatId: 'FR12345678901',
      });
      expect(result.vatRate).toBe(19);
      expect(result.reverseCharge).toBe(false);
    });
  });
});
