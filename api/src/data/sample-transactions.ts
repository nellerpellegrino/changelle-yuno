import type { VatCalculationRequest } from '../types/index.js';

export const SAMPLE_TRANSACTIONS: VatCalculationRequest[] = [
  // B2C across multiple countries and categories
  { customerCountry: 'DE', productAmount: 100, productCategory: 'clothing', customerType: 'B2C' },
  { customerCountry: 'FR', productAmount: 250, productCategory: 'clothing', customerType: 'B2C' },
  { customerCountry: 'IT', productAmount: 75.50, productCategory: 'luxury_goods', customerType: 'B2C' },
  { customerCountry: 'NL', productAmount: 180, productCategory: 'clothing', customerType: 'B2C' },
  { customerCountry: 'PT', productAmount: 45, productCategory: 'childrens_clothing', customerType: 'B2C' },
  { customerCountry: 'SE', productAmount: 320, productCategory: 'luxury_goods', customerType: 'B2C' },
  { customerCountry: 'FI', productAmount: 199.99, productCategory: 'clothing', customerType: 'B2C' },
  { customerCountry: 'ES', productAmount: 150, productCategory: 'clothing', customerType: 'B2C' },
  { customerCountry: 'BE', productAmount: 89, productCategory: 'childrens_clothing', customerType: 'B2C' },
  { customerCountry: 'AT', productAmount: 210, productCategory: 'luxury_goods', customerType: 'B2C' },

  // B2C reduced rates - children's clothing
  { customerCountry: 'IE', productAmount: 55, productCategory: 'childrens_clothing', customerType: 'B2C' },  // 0%
  { customerCountry: 'PL', productAmount: 120, productCategory: 'childrens_clothing', customerType: 'B2C' }, // 8%

  // B2B with valid VAT ID - reverse charge (intra-EU)
  { customerCountry: 'DE', productAmount: 500, productCategory: 'clothing', customerType: 'B2B', vatId: 'DE123456789' },
  { customerCountry: 'FR', productAmount: 350, productCategory: 'luxury_goods', customerType: 'B2B', vatId: 'FR12345678901' },
  { customerCountry: 'IT', productAmount: 275, productCategory: 'clothing', customerType: 'B2B', vatId: 'IT12345678901' },

  // B2B domestic Spain - no reverse charge
  { customerCountry: 'ES', productAmount: 400, productCategory: 'clothing', customerType: 'B2B', vatId: 'ESA12345678' },
  { customerCountry: 'ES', productAmount: 180, productCategory: 'luxury_goods', customerType: 'B2B', vatId: 'ESB87654321' },

  // B2B without VAT ID - normal VAT
  { customerCountry: 'DE', productAmount: 300, productCategory: 'clothing', customerType: 'B2B' },
  { customerCountry: 'NL', productAmount: 225, productCategory: 'luxury_goods', customerType: 'B2B' },

  // B2B with wrong-country VAT ID
  { customerCountry: 'DE', productAmount: 150, productCategory: 'clothing', customerType: 'B2B', vatId: 'FR12345678901' },

  // Edge cases: min/max amounts
  { customerCountry: 'IE', productAmount: 10, productCategory: 'clothing', customerType: 'B2C' },
  { customerCountry: 'SE', productAmount: 499.99, productCategory: 'luxury_goods', customerType: 'B2C' },
];
