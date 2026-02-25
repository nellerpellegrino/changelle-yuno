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

export interface BatchRequest {
  transactions: VatCalculationRequest[];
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

export interface VatIdValidationRequest {
  vatId: string;
  countryCode: CountryCode;
}

export interface VatIdValidationResponse {
  valid: boolean;
  formatValid: boolean;
  countryMatch: boolean;
  message: string;
}

export interface VatRateEntry {
  country: CountryCode;
  countryName: string;
  rates: Record<ProductCategory, number>;
}
