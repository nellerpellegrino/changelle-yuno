import type {
  VatCalculationRequest,
  VatCalculationResponse,
  BatchResponse,
  BatchSummary,
  CountrySummary,
  CategorySummary,
  CountryCode,
  ProductCategory,
} from '../types/index.js';
import { calculateVat } from './calculator.js';
import { round2 } from '../utils/money.js';

export function processBatch(transactions: VatCalculationRequest[]): BatchResponse {
  const results = transactions.map(calculateVat);
  const summary = buildSummary(results);
  return { results, summary };
}

function buildSummary(results: VatCalculationResponse[]): BatchSummary {
  const byCountry: Record<string, CountrySummary> = {};
  const byCategory: Record<string, CategorySummary> = {};
  let totalNet = 0;
  let totalVat = 0;
  let totalGross = 0;
  let reverseChargeCount = 0;

  for (const r of results) {
    totalNet += r.netAmount;
    totalVat += r.vatAmount;
    totalGross += r.grossTotal;
    if (r.reverseCharge) reverseChargeCount++;

    const country = r.customerCountry as CountryCode;
    if (!byCountry[country]) {
      byCountry[country] = { country, transactionCount: 0, totalNet: 0, totalVat: 0, totalGross: 0 };
    }
    byCountry[country].transactionCount++;
    byCountry[country].totalNet += r.netAmount;
    byCountry[country].totalVat += r.vatAmount;
    byCountry[country].totalGross += r.grossTotal;

    const cat = r.productCategory as ProductCategory;
    if (!byCategory[cat]) {
      byCategory[cat] = { category: cat, transactionCount: 0, totalNet: 0, totalVat: 0, totalGross: 0 };
    }
    byCategory[cat].transactionCount++;
    byCategory[cat].totalNet += r.netAmount;
    byCategory[cat].totalVat += r.vatAmount;
    byCategory[cat].totalGross += r.grossTotal;
  }

  for (const c of Object.values(byCountry)) {
    c.totalNet = round2(c.totalNet);
    c.totalVat = round2(c.totalVat);
    c.totalGross = round2(c.totalGross);
  }
  for (const c of Object.values(byCategory)) {
    c.totalNet = round2(c.totalNet);
    c.totalVat = round2(c.totalVat);
    c.totalGross = round2(c.totalGross);
  }

  return {
    totalTransactions: results.length,
    totalNetAmount: round2(totalNet),
    totalVatAmount: round2(totalVat),
    totalGrossAmount: round2(totalGross),
    byCountry,
    byCategory,
    reverseChargeCount,
  };
}
