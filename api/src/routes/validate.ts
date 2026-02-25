import { Router, type Request, type Response } from 'express';
import { vatIdValidationSchema } from '../validators/request-validator.js';
import { validateVatId } from '../validators/vat-id-validator.js';
import { VatValidationError } from '../errors/index.js';
import type { CountryCode } from '../types/index.js';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const parsed = vatIdValidationSchema.safeParse(req.body);
  if (!parsed.success) {
    const error = new VatValidationError('Invalid request', {
      validation: parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`),
    });
    res.status(400).json({ error: error.message, details: error.details });
    return;
  }

  const result = validateVatId(parsed.data.vatId, parsed.data.countryCode as CountryCode);
  res.json(result);
});

export default router;
