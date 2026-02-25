import { Router, type Request, type Response } from 'express';
import { VAT_RATES, PRODUCT_CATEGORIES } from '../data/vat-rates.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const countries = Object.values(VAT_RATES).map((entry) => ({
    code: entry.country,
    name: entry.countryName,
    rates: entry.rates,
  }));

  res.json({
    countries,
    categories: PRODUCT_CATEGORIES,
    sellerCountry: 'ES',
  });
});

export default router;
