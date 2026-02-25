import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

const VALID_CATEGORIES = ["clothing", "accessories", "children_clothing"] as const;
const VALID_CUSTOMER_TYPES = ["B2C", "B2B"] as const;

export const calculationSchema = z.object({
  customerCountry: z
    .string({ required_error: "Customer country is required" })
    .length(2, "Country code must be exactly 2 characters")
    .transform((v) => v.toUpperCase()),
  amount: z
    .number({ required_error: "Amount is required", invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .min(0.01, "Amount must be at least €0.01")
    .max(10_000_000_000, "Amount exceeds maximum allowed value"),
  productCategory: z.enum(VALID_CATEGORIES, {
    errorMap: () => ({ message: `Product category must be one of: ${VALID_CATEGORIES.join(", ")}` }),
  }),
  customerType: z.enum(VALID_CUSTOMER_TYPES, {
    errorMap: () => ({ message: `Customer type must be one of: ${VALID_CUSTOMER_TYPES.join(", ")}` }),
  }),
  vatId: z.string().max(20, "VAT ID must be at most 20 characters").optional(),
});

export const batchSchema = z.object({
  transactions: z
    .array(calculationSchema)
    .min(1, "At least one transaction is required")
    .max(1000, "Maximum 1000 transactions per batch"),
});

export type CalculationInput = z.infer<typeof calculationSchema>;
export type BatchInput = z.infer<typeof batchSchema>;

export function validateCalculation(req: Request, res: Response, next: NextFunction): void {
  const result = calculationSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }
  req.body = result.data;
  next();
}

export function validateBatch(req: Request, res: Response, next: NextFunction): void {
  const result = batchSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({
      error: "Validation failed",
      details: result.error.flatten().fieldErrors,
    });
    return;
  }
  req.body = result.data;
  next();
}
