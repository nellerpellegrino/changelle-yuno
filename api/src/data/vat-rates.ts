import type { CountryCode, ProductCategory, VatRateEntry } from '../types/index.js';

export const SELLER_COUNTRY: CountryCode = 'ES';

export const VAT_RATES: Record<CountryCode, VatRateEntry> = {
  ES: { country: 'ES', countryName: 'Spain', rates: { clothing: 21, childrens_clothing: 21, luxury_goods: 21 } },
  DE: { country: 'DE', countryName: 'Germany', rates: { clothing: 19, childrens_clothing: 19, luxury_goods: 19 } },
  FR: { country: 'FR', countryName: 'France', rates: { clothing: 20, childrens_clothing: 20, luxury_goods: 20 } },
  IT: { country: 'IT', countryName: 'Italy', rates: { clothing: 22, childrens_clothing: 22, luxury_goods: 22 } },
  NL: { country: 'NL', countryName: 'Netherlands', rates: { clothing: 21, childrens_clothing: 21, luxury_goods: 21 } },
  PT: { country: 'PT', countryName: 'Portugal', rates: { clothing: 23, childrens_clothing: 23, luxury_goods: 23 } },
  BE: { country: 'BE', countryName: 'Belgium', rates: { clothing: 21, childrens_clothing: 21, luxury_goods: 21 } },
  AT: { country: 'AT', countryName: 'Austria', rates: { clothing: 20, childrens_clothing: 20, luxury_goods: 20 } },
  IE: { country: 'IE', countryName: 'Ireland', rates: { clothing: 23, childrens_clothing: 0, luxury_goods: 23 } },
  PL: { country: 'PL', countryName: 'Poland', rates: { clothing: 23, childrens_clothing: 8, luxury_goods: 23 } },
  SE: { country: 'SE', countryName: 'Sweden', rates: { clothing: 25, childrens_clothing: 25, luxury_goods: 25 } },
  FI: { country: 'FI', countryName: 'Finland', rates: { clothing: 25.5, childrens_clothing: 25.5, luxury_goods: 25.5 } },
};

export const COUNTRY_CODES = Object.keys(VAT_RATES) as CountryCode[];
export const PRODUCT_CATEGORIES: ProductCategory[] = ['clothing', 'childrens_clothing', 'luxury_goods'];

export function getVatRate(country: CountryCode, category: ProductCategory): number {
  return VAT_RATES[country].rates[category];
}
