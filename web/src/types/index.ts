export type CountryCode = 'ES' | 'DE' | 'FR' | 'IT' | 'NL' | 'PT' | 'BE' | 'AT' | 'IE' | 'PL' | 'SE' | 'FI';
export type ProductCategory = 'clothing' | 'childrens_clothing' | 'luxury_goods';
export type CustomerType = 'B2C' | 'B2B';

export interface VatCalculationRequest {
  customerCountry: CountryCode;
  productAmount: number;
  productCategory: ProductCategory;
  customerType: CustomerType;
  vatId?: string;
}

export interface VatCalculationResponse {
  netAmount: number;
  vatRate: number;
  vatAmount: number;
  grossTotal: number;
  currency: string;
  customerCountry: CountryCode;
  productCategory: ProductCategory;
  customerType: CustomerType;
  rulesApplied: string[];
  reverseCharge: boolean;
}

export interface CountrySummary {
  country: CountryCode;
  transactionCount: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
}

export interface CategorySummary {
  category: ProductCategory;
  transactionCount: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
}

export interface BatchSummary {
  totalTransactions: number;
  totalNetAmount: number;
  totalVatAmount: number;
  totalGrossAmount: number;
  byCountry: Record<string, CountrySummary>;
  byCategory: Record<string, CategorySummary>;
  reverseChargeCount: number;
}

export interface BatchResponse {
  results: VatCalculationResponse[];
  summary: BatchSummary;
}

export interface VatIdValidationResponse {
  valid: boolean;
  formatValid: boolean;
  countryMatch: boolean;
  message: string;
}

export interface RatesResponse {
  countries: { code: CountryCode; name: string; rates: Record<ProductCategory, number> }[];
  categories: ProductCategory[];
  sellerCountry: string;
}

export interface HistoryEntry extends VatCalculationResponse {
  id: number;
  timestamp: Date;
}

export const COUNTRY_FLAGS: Record<CountryCode, string> = {
  ES: '\u{1F1EA}\u{1F1F8}',
  DE: '\u{1F1E9}\u{1F1EA}',
  FR: '\u{1F1EB}\u{1F1F7}',
  IT: '\u{1F1EE}\u{1F1F9}',
  NL: '\u{1F1F3}\u{1F1F1}',
  PT: '\u{1F1F5}\u{1F1F9}',
  BE: '\u{1F1E7}\u{1F1EA}',
  AT: '\u{1F1E6}\u{1F1F9}',
  IE: '\u{1F1EE}\u{1F1EA}',
  PL: '\u{1F1F5}\u{1F1F1}',
  SE: '\u{1F1F8}\u{1F1EA}',
  FI: '\u{1F1EB}\u{1F1EE}',
};

export const COUNTRY_NAMES: Record<CountryCode, string> = {
  ES: 'Spain',
  DE: 'Germany',
  FR: 'France',
  IT: 'Italy',
  NL: 'Netherlands',
  PT: 'Portugal',
  BE: 'Belgium',
  AT: 'Austria',
  IE: 'Ireland',
  PL: 'Poland',
  SE: 'Sweden',
  FI: 'Finland',
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  clothing: 'Clothing',
  childrens_clothing: "Children's Clothing",
  luxury_goods: 'Luxury Goods',
};
