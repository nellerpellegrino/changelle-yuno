import { describe, it, expect } from 'vitest';
import { processBatch } from '../engine/batch.js';
import type { VatCalculationRequest } from '../types/index.js';

describe('processBatch', () => {
  const transactions: VatCalculationRequest[] = [
    { customerCountry: 'DE', productAmount: 100, productCategory: 'clothing', customerType: 'B2C' },
    { customerCountry: 'FR', productAmount: 200, productCategory: 'luxury_goods', customerType: 'B2C' },
    { customerCountry: 'DE', productAmount: 500, productCategory: 'clothing', customerType: 'B2B', vatId: 'DE123456789' },
    { customerCountry: 'IE', productAmount: 50, productCategory: 'childrens_clothing', customerType: 'B2C' },
    { customerCountry: 'ES', productAmount: 300, productCategory: 'clothing', customerType: 'B2B', vatId: 'ESA12345678' },
  ];

  it('returns correct number of results', () => {
    const batch = processBatch(transactions);
    expect(batch.results).toHaveLength(5);
  });

  it('calculates summary totals', () => {
    const batch = processBatch(transactions);
    expect(batch.summary.totalTransactions).toBe(5);
    expect(batch.summary.totalNetAmount).toBe(1150);
    expect(batch.summary.totalVatAmount).toBe(122);
    expect(batch.summary.totalGrossAmount).toBe(1272);
  });

  it('counts reverse charges', () => {
    const batch = processBatch(transactions);
    expect(batch.summary.reverseChargeCount).toBe(1);
  });

  it('breaks down by country', () => {
    const batch = processBatch(transactions);
    const byCountry = batch.summary.byCountry;
    expect(byCountry['DE'].transactionCount).toBe(2);
    expect(byCountry['FR'].transactionCount).toBe(1);
    expect(byCountry['IE'].transactionCount).toBe(1);
    expect(byCountry['ES'].transactionCount).toBe(1);
  });

  it('breaks down by category', () => {
    const batch = processBatch(transactions);
    const byCat = batch.summary.byCategory;
    expect(byCat['clothing'].transactionCount).toBe(3);
    expect(byCat['luxury_goods'].transactionCount).toBe(1);
    expect(byCat['childrens_clothing'].transactionCount).toBe(1);
  });

  it('handles single transaction batch', () => {
    const batch = processBatch([transactions[0]]);
    expect(batch.results).toHaveLength(1);
    expect(batch.summary.totalTransactions).toBe(1);
  });

  it('handles empty batch', () => {
    const batch = processBatch([]);
    expect(batch.results).toHaveLength(0);
    expect(batch.summary.totalTransactions).toBe(0);
    expect(batch.summary.totalNetAmount).toBe(0);
  });
});
