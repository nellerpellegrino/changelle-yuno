import { z } from 'zod';
import { COUNTRY_CODES, PRODUCT_CATEGORIES } from '../data/vat-rates.js';

export const vatCalculationSchema = z.object({
  customerCountry: z.enum(COUNTRY_CODES as [string, ...string[]]),
  productAmount: z.number().positive('Amount must be positive').max(1_000_000, 'Amount too large'),
  productCategory: z.enum(PRODUCT_CATEGORIES as [string, ...string[]]),
  customerType: z.enum(['B2C', 'B2B']),
  vatId: z.string().optional(),
});

export const batchRequestSchema = z.object({
  transactions: z
    .array(vatCalculationSchema)
    .min(1, 'At least one transaction required')
    .max(1000, 'Maximum 1000 transactions per batch'),
});

export const vatIdValidationSchema = z.object({
  vatId: z.string().min(1, 'VAT ID is required'),
  countryCode: z.enum(COUNTRY_CODES as [string, ...string[]]),
});
