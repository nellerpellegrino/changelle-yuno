import { useState, useCallback } from 'react';
import type { VatCalculationRequest, VatCalculationResponse } from '../types';
import { calculateVat } from '../lib/api';

export function useVatCalculation() {
  const [result, setResult] = useState<VatCalculationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculate = useCallback(async (request: VatCalculationRequest) => {
    setLoading(true);
    setError(null);
    try {
      const data = await calculateVat(request);
      setResult(data);
      return data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Calculation failed';
      setError(message);
      setResult(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, calculate, clear };
}
