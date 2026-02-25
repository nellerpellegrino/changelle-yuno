import { Router, type Request, type Response } from 'express';
import { vatCalculationSchema, batchRequestSchema } from '../validators/request-validator.js';
import { calculateVat } from '../engine/calculator.js';
import { processBatch } from '../engine/batch.js';
import { VatValidationError } from '../errors/index.js';
import type { VatCalculationRequest } from '../types/index.js';

const router = Router();

router.post('/calculate', (req: Request, res: Response) => {
  const parsed = vatCalculationSchema.safeParse(req.body);
  if (!parsed.success) {
    const error = new VatValidationError('Invalid request', {
      validation: parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
    });
    res.status(400).json({ error: error.message, details: error.details });
    return;
  }

  const result = calculateVat(parsed.data as VatCalculationRequest);
  res.json(result);
});

router.post('/batch', (req: Request, res: Response) => {
  const parsed = batchRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    const error = new VatValidationError('Invalid batch request', {
      validation: parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
    });
    res.status(400).json({ error: error.message, details: error.details });
    return;
  }

  const result = processBatch(parsed.data.transactions as VatCalculationRequest[]);
  res.json(result);
});

export default router;
