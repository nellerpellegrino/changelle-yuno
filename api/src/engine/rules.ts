import type { CountryCode, CustomerType, ProductCategory } from '../types/index.js';
import { getVatRate, SELLER_COUNTRY } from '../data/vat-rates.js';
import { validateVatId } from '../validators/vat-id-validator.js';

export interface RuleResult {
  vatRate: number;
  reverseCharge: boolean;
  rulesApplied: string[];
}

export function determineVatRule(
  customerCountry: CountryCode,
  category: ProductCategory,
  customerType: CustomerType,
  vatId?: string,
): RuleResult {
  const countryRate = getVatRate(customerCountry, category);

  if (customerType === 'B2C') {
    return {
      vatRate: countryRate,
      reverseCharge: false,
      rulesApplied: [`B2C sale: VAT at ${customerCountry} rate (${countryRate}%)`],
    };
  }

  if (vatId) {
    const validation = validateVatId(vatId, customerCountry);

    if (validation.valid) {
      if (customerCountry !== SELLER_COUNTRY) {
        return {
          vatRate: 0,
          reverseCharge: true,
          rulesApplied: [
            `B2B reverse charge: valid VAT ID (${vatId}), intra-EU supply from ${SELLER_COUNTRY} to ${customerCountry}`,
          ],
        };
      }

      const domesticRate = getVatRate(SELLER_COUNTRY, category);
      return {
        vatRate: domesticRate,
        reverseCharge: false,
        rulesApplied: [`B2B domestic: both parties in Spain, VAT at ${domesticRate}%`],
      };
    }

    return {
      vatRate: countryRate,
      reverseCharge: false,
      rulesApplied: [
        `B2B without valid VAT ID: ${validation.message}. Normal VAT at ${customerCountry} rate (${countryRate}%)`,
      ],
    };
  }

  return {
    vatRate: countryRate,
    reverseCharge: false,
    rulesApplied: [`B2B without VAT ID provided: normal VAT at ${customerCountry} rate (${countryRate}%)`],
  };
}
