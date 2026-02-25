export type ProductCategory = "clothing" | "accessories" | "children_clothing";

export type CustomerType = "B2C" | "B2B";

export interface CalculationRequest {
  customerCountry: string;
  amount: number;
  productCategory: ProductCategory;
  customerType: CustomerType;
  vatId?: string;
}

export interface CalculationResult {
  netAmount: number;
  vatRate: number;
  vatAmount: number;
  grossAmount: number;
  explanation: string;
  reverseCharge: boolean;
  customerCountry: string;
  productCategory: ProductCategory;
  customerType: CustomerType;
  vatIdValid?: boolean;
}

export interface BatchTransactionResult {
  index: number;
  success: true;
  data: CalculationResult;
}

export interface BatchTransactionError {
  index: number;
  success: false;
  error: string;
}

export type BatchEntry = BatchTransactionResult | BatchTransactionError;

export interface BatchResult {
  results: BatchEntry[];
  summary: {
    totalNet: number;
    totalVat: number;
    totalGross: number;
    successCount: number;
    errorCount: number;
  };
}

export interface HistoryEntry {
  id: string;
  request: CalculationRequest;
  result: CalculationResult;
  timestamp: Date;
}

export const COUNTRIES = [
  { code: "ES", name: "Spain" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "IT", name: "Italy" },
  { code: "PT", name: "Portugal" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "AT", name: "Austria" },
] as const;

export const PRODUCT_CATEGORIES = [
  { value: "clothing", label: "Clothing" },
  { value: "accessories", label: "Accessories" },
  { value: "children_clothing", label: "Children's Clothing" },
] as const;
