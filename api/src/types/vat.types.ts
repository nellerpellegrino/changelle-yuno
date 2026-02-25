export type ProductCategory = "clothing" | "accessories" | "children_clothing";

export type CustomerType = "B2C" | "B2B";

export interface VatRateEntry {
  standard: number;
  clothing: number;
  accessories: number;
  children_clothing: number;
}

export type VatRatesMap = Record<string, VatRateEntry>;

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

export interface BatchRequest {
  transactions: CalculationRequest[];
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
