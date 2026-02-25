import type {
  VatCalculationRequest,
  VatCalculationResponse,
  BatchResponse,
  VatIdValidationResponse,
  RatesResponse,
  CountryCode,
} from '../types';

const BASE_URL = '/api/vat';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(body.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export function calculateVat(data: VatCalculationRequest): Promise<VatCalculationResponse> {
  return request(`${BASE_URL}/calculate`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function calculateBatch(transactions: VatCalculationRequest[]): Promise<BatchResponse> {
  return request(`${BASE_URL}/batch`, {
    method: 'POST',
    body: JSON.stringify({ transactions }),
  });
}

export function validateVatId(vatId: string, countryCode: CountryCode): Promise<VatIdValidationResponse> {
  return request(`${BASE_URL}/validate-id`, {
    method: 'POST',
    body: JSON.stringify({ vatId, countryCode }),
  });
}

export function getRates(): Promise<RatesResponse> {
  return request(`${BASE_URL}/rates`);
}
