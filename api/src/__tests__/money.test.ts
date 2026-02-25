import { describe, it, expect } from 'vitest';
import { round2, calculateVatAmount, calculateGrossTotal } from '../utils/money.js';

describe('money utils', () => {
  describe('round2', () => {
    it('rounds to 2 decimal places', () => {
      expect(round2(1.005)).toBe(1.01);
      expect(round2(1.004)).toBe(1);
      expect(round2(99.999)).toBe(100);
    });

    it('keeps exact values', () => {
      expect(round2(1.5)).toBe(1.5);
      expect(round2(100)).toBe(100);
    });

    it('handles zero', () => {
      expect(round2(0)).toBe(0);
    });
  });

  describe('calculateVatAmount', () => {
    it('calculates VAT at 19%', () => {
      expect(calculateVatAmount(100, 19)).toBe(19);
    });

    it('calculates VAT at 0%', () => {
      expect(calculateVatAmount(100, 0)).toBe(0);
    });

    it('calculates VAT at 25.5%', () => {
      expect(calculateVatAmount(200, 25.5)).toBe(51);
    });

    it('rounds result', () => {
      expect(calculateVatAmount(99.99, 20)).toBe(20);
    });
  });

  describe('calculateGrossTotal', () => {
    it('adds net + VAT', () => {
      expect(calculateGrossTotal(100, 19)).toBe(119);
    });

    it('handles zero VAT', () => {
      expect(calculateGrossTotal(100, 0)).toBe(100);
    });

    it('rounds result', () => {
      expect(calculateGrossTotal(99.99, 20)).toBe(119.99);
    });
  });
});
