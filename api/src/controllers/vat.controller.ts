import type { Request, Response } from "express";
import { calculateVat, calculateBatch, VatCalculationError } from "../services/vat.service.js";

export function handleCalculate(req: Request, res: Response): void {
  try {
    const result = calculateVat(req.body);
    res.json(result);
  } catch (err) {
    if (err instanceof VatCalculationError) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Internal server error" });
  }
}

export function handleBatchCalculate(req: Request, res: Response): void {
  const result = calculateBatch(req.body.transactions);
  res.json(result);
}
