import type { CountryCode, VatIdValidationResponse } from '../types/index.js';

const VAT_ID_PATTERNS: Record<CountryCode, RegExp> = {
  ES: /^ES[A-Z0-9]\d{7}[A-Z0-9]$/,
  DE: /^DE\d{9}$/,
  FR: /^FR[A-Z0-9]{2}\d{9}$/,
  IT: /^IT\d{11}$/,
  NL: /^NL\d{9}B\d{2}$/,
  PT: /^PT\d{9}$/,
  BE: /^BE[01]\d{9}$/,
  AT: /^ATU\d{8}$/,
  IE: /^IE\d{7}[A-Z]{1,2}$/,
  PL: /^PL\d{10}$/,
  SE: /^SE\d{12}$/,
  FI: /^FI\d{8}$/,
};

export function validateVatId(vatId: string, countryCode: CountryCode): VatIdValidationResponse {
  const cleaned = vatId.replace(/\s/g, '').toUpperCase();
  const pattern = VAT_ID_PATTERNS[countryCode];

  const idCountryPrefix = cleaned.substring(0, 2);
  const countryMatch = idCountryPrefix === countryCode;

  if (!pattern) {
    return { valid: false, formatValid: false, countryMatch, message: `Unknown country code: ${countryCode}` };
  }

  const formatValid = pattern.test(cleaned);

  const valid = formatValid && countryMatch;

  let message: string;
  if (valid) {
    message = `Valid format for ${countryCode}`;
  } else if (!countryMatch) {
    message = `VAT ID prefix "${idCountryPrefix}" does not match country ${countryCode}`;
  } else {
    message = `Invalid VAT ID format for ${countryCode}`;
  }

  return { valid, formatValid, countryMatch, message };
}
