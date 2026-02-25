import type { CalculationRequest, CalculationResult, BatchResult } from "../types/vat.types";

const BASE_URL = import.meta.env.VITE_API_URL || "/api/vat";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "API error");
  }
  return res.json();
}

export function calculateVat(req: CalculationRequest): Promise<CalculationResult> {
  return post("/calculate", req);
}

export function calculateBatch(transactions: CalculationRequest[]): Promise<BatchResult> {
  return post("/calculate/batch", { transactions });
}
