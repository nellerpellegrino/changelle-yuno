# Vitora VAT Calculator — Project Guide

## What This Is

Full-stack EU VAT calculator for a fashion e-commerce brand based in Barcelona (Spain). Monorepo with `/api` (backend) and `/web` (frontend).

## How to Run

```bash
# Backend (Express + TypeScript)
cd api && npm install && npm run dev
# → http://localhost:3001

# Frontend (React + Vite + Tailwind CSS v4)
cd web && npm install && npm run dev
# → http://localhost:5173 (proxies /api to backend)
```

To run on alternate ports (e.g. alongside another version):
```bash
cd api && PORT=3002 npm run dev
cd web && API_PORT=3002 npx vite --port 5174
```

## How to Test

```bash
cd api
npm test              # 81 tests
npm run test:coverage # 96% statement coverage
```

No frontend tests exist. Backend tests use **vitest** + **supertest**.

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, Zod (validation)
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4
- **No database** — all VAT rates are in-memory constants

## Project Structure

```
api/src/
  app.ts              # Express app setup (imported by tests)
  index.ts            # Server bootstrap (listen only)
  engine/             # Pure business logic (no HTTP)
    calculator.ts     # Wires rules + rates → result
    rules.ts          # B2C/B2B/reverse charge determination
    batch.ts          # Batch processing + aggregation
  data/
    vat-rates.ts      # 12 EU countries × 3 categories
    sample-transactions.ts  # 22 test transactions
  routes/
    vat.ts            # POST /api/vat/calculate, /api/vat/batch
    rates.ts          # GET /api/vat/rates
    validate.ts       # POST /api/vat/validate-id
  validators/
    request-validator.ts   # Zod schemas
    vat-id-validator.ts    # Country-specific VAT ID regex
  errors/index.ts     # VatError, VatValidationError
  utils/money.ts      # round2(), calculateVatAmount()

web/src/
  App.tsx             # Main app (form + result + history + batch report)
  components/
    VatCalculatorForm.tsx  # Calculator inputs
    VatResultCard.tsx      # Result display with breakdown bar
    HistoryTable.tsx       # Sortable calculation history
    BatchReportPanel.tsx   # Batch analytics (KPIs, by-country, by-category)
    Layout.tsx, EmptyState.tsx, BreakdownBar.tsx
  hooks/useVatCalculation.ts  # API call hook
  lib/api.ts          # Fetch wrapper for all endpoints
  types/index.ts      # Shared types (mirrors backend)
```

## Key Architecture Decisions

- **app.ts vs index.ts split**: `app.ts` exports the Express app without calling `.listen()`, so supertest can import it for integration tests. `index.ts` just starts the server.
- **Engine is pure functions**: `engine/` has zero side effects — fully testable without HTTP.
- **Vite proxy**: Frontend `vite.config.ts` proxies `/api` to the backend. `API_PORT` env var configures the target port.
- **Decimal-safe math**: `round2()` uses `Number.EPSILON` to prevent floating-point drift.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/vat/calculate` | Single VAT calculation |
| POST | `/api/vat/batch` | Batch calculation with summary |
| POST | `/api/vat/validate-id` | VAT ID format validation |
| GET | `/api/vat/rates` | All countries, categories, rates |
| GET | `/api/health` | Health check |

## VAT Business Rules

Seller = Spain (ES). Three scenarios:
1. **B2C** → destination country rate
2. **B2B + valid VAT ID + cross-border** → 0% reverse charge
3. **B2B + valid VAT ID + domestic ES** → normal Spanish rate
4. **B2B + no/invalid VAT ID** → destination country rate

Special reduced rates: IE children's clothing = 0%, PL children's clothing = 8%.

## Common Tasks

- **Add a country**: Edit `api/src/data/vat-rates.ts` — add entry to `VAT_RATES`, add to `CountryCode` type in `api/src/types/index.ts` and `web/src/types/index.ts`, add flag/name to frontend types.
- **Add a product category**: Edit `PRODUCT_CATEGORIES` in `vat-rates.ts`, update `ProductCategory` type in both `types/index.ts` files, add rate for each country.
- **Change a VAT rate**: Edit the `rates` object for that country in `vat-rates.ts`.
