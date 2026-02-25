import { Router } from "express";
import { handleCalculate, handleBatchCalculate } from "../controllers/vat.controller.js";
import { validateCalculation, validateBatch } from "../validators/vat.validator.js";

const router = Router();

router.post("/calculate", validateCalculation, handleCalculate);
router.post("/calculate/batch", validateBatch, handleBatchCalculate);

export default router;
