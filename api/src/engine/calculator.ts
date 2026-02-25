import type { VatCalculationRequest, VatCalculationResponse } from '../types/index.js';
import { determineVatRule } from './rules.js';
import { calculateVatAmount, calculateGrossTotal } from '../utils/money.js';

export function calculateVat(request: VatCalculationRequest): VatCalculationResponse {
  const { customerCountry, productAmount, productCategory, customerType, vatId } = request;

  const rule = determineVatRule(customerCountry, productCategory, customerType, vatId);
  const vatAmount = calculateVatAmount(productAmount, rule.vatRate);
  const grossTotal = calculateGrossTotal(productAmount, vatAmount);

  return {
    netAmount: productAmount,
    vatRate: rule.vatRate,
    vatAmount,
    grossTotal,
    currency: 'EUR',
    customerCountry,
    productCategory,
    customerType,
    rulesApplied: rule.rulesApplied,
    reverseCharge: rule.reverseCharge,
  };
}
