import vatRatesData from "../data/vat-rates.json" with { type: "json" };
import type { CalculationRequest, CalculationResult, VatRatesMap } from "../types/vat.types.js";

const SELLER_COUNTRY = "ES";
const vatRates = vatRatesData as VatRatesMap;

const VAT_ID_PATTERNS: Record<string, RegExp> = {
  ES: /^ES[A-Z0-9]\d{7}[A-Z0-9]$/,
  DE: /^DE\d{9}$/,
  FR: /^FR[A-Z0-9]{2}\d{9}$/,
  IT: /^IT\d{11}$/,
  PT: /^PT\d{9}$/,
  NL: /^NL\d{9}B\d{2}$/,
  BE: /^BE[01]\d{9}$/,
  AT: /^ATU\d{8}$/,
};

export function isValidVatId(vatId: string, country: string): boolean {
  const pattern = VAT_ID_PATTERNS[country];
  if (!pattern) return /^[A-Z]{2}\d{8,12}$/.test(vatId);
  return pattern.test(vatId);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculateVat(request: CalculationRequest): CalculationResult {
  const { customerCountry, amount, productCategory, customerType, vatId } = request;

  const countryRates = vatRates[customerCountry];
  if (!countryRates) {
    throw new VatCalculationError(
      `No VAT rates available for country: ${customerCountry}. Supported: ${Object.keys(vatRates).join(", ")}`
    );
  }

  const baseRate = countryRates[productCategory];
  let appliedRate = baseRate;
  let explanation = "";
  let reverseCharge = false;
  let vatIdValid: boolean | undefined;

  if (customerType === "B2B" && vatId) {
    const sanitizedVatId = vatId.replace(/[<>&"'/]/g, "");
    vatIdValid = isValidVatId(vatId, customerCountry);

    if (vatIdValid && customerCountry !== SELLER_COUNTRY) {
      appliedRate = 0;
      reverseCharge = true;
      explanation = `B2B reverse charge applied: valid VAT ID (${sanitizedVatId}), customer in ${customerCountry}, seller in ${SELLER_COUNTRY}. VAT to be accounted for by the buyer.`;
    } else if (vatIdValid && customerCountry === SELLER_COUNTRY) {
      explanation = `B2B domestic transaction (${SELLER_COUNTRY}): valid VAT ID but same country as seller. Standard ${appliedRate}% VAT applied on ${productCategory}.`;
    } else {
      explanation = `B2B transaction: VAT ID "${sanitizedVatId}" is invalid for ${customerCountry}. Standard ${appliedRate}% VAT charged on ${productCategory}.`;
    }
  } else if (customerType === "B2B" && !vatId) {
    explanation = `B2B without VAT ID: standard ${appliedRate}% VAT charged for ${customerCountry} on ${productCategory}.`;
  } else {
    explanation = `B2C transaction: ${appliedRate}% VAT charged for ${customerCountry} on ${productCategory}.`;
  }

  const vatAmount = round2(amount * (appliedRate / 100));
  const grossAmount = round2(amount + vatAmount);

  return {
    netAmount: round2(amount),
    vatRate: appliedRate,
    vatAmount,
    grossAmount,
    explanation,
    reverseCharge,
    customerCountry,
    productCategory,
    customerType,
    ...(vatIdValid !== undefined && { vatIdValid }),
  };
}

export function calculateBatch(requests: CalculationRequest[]) {
  const results = requests.map((req, index) => {
    try {
      const data = calculateVat(req);
      return { index, success: true as const, data };
    } catch (err) {
      const message = err instanceof VatCalculationError ? err.message : "Unexpected error";
      return { index, success: false as const, error: message };
    }
  });

  const successful = results.filter((r) => r.success).map((r) => r.data!);

  return {
    results,
    summary: {
      totalNet: round2(successful.reduce((sum, r) => sum + r.netAmount, 0)),
      totalVat: round2(successful.reduce((sum, r) => sum + r.vatAmount, 0)),
      totalGross: round2(successful.reduce((sum, r) => sum + r.grossAmount, 0)),
      successCount: successful.length,
      errorCount: results.length - successful.length,
    },
  };
}

export class VatCalculationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VatCalculationError";
  }
}
