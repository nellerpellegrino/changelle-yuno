import { useState, useCallback } from "react";
import { calculateVat } from "../api/vatClient";
import type { CalculationRequest, CalculationResult, HistoryEntry } from "../types/vat.types";

export function useVatCalculator() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CalculationResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const calculate = useCallback(async (request: CalculationRequest) => {
    setLoading(true);
    setError(null);
    try {
      const result = await calculateVat(request);
      setLastResult(result);
      setHistory((prev) => [
        { id: crypto.randomUUID(), request, result, timestamp: new Date() },
        ...prev,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setLastResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setLastResult(null);
    setError(null);
  }, []);

  return { calculate, loading, error, lastResult, history, clearHistory };
}
