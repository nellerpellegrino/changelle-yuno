# Vitora Fashion — EU VAT Calculator

Full-stack VAT calculation tool for a Barcelona-based fashion e-commerce brand selling across 12 EU countries.

## Quick Start

```bash
# Terminal 1 — Backend API
cd api
npm install
npm run dev        # → http://localhost:3001

# Terminal 2 — Frontend
cd web
npm install
npm run dev        # → http://localhost:5173
```

The frontend proxies `/api` requests to the backend automatically.

## Architecture

```
api/                          web/
├── src/                      ├── src/
│   ├── app.ts (Express app)  │   ├── components/
│   ├── index.ts (bootstrap)  │   │   ├── VatCalculatorForm.tsx
│   ├── engine/               │   │   ├── VatResultCard.tsx
│   │   ├── calculator.ts     │   │   ├── BreakdownBar.tsx
│   │   ├── rules.ts          │   │   ├── HistoryTable.tsx
│   │   └── batch.ts          │   │   ├── BatchReportPanel.tsx
│   ├── data/                 │   │   └── Layout.tsx
│   │   └── vat-rates.ts      │   ├── hooks/
│   ├── validators/           │   │   └── useVatCalculation.ts
│   │   ├── vat-id-validator  │   └── lib/
│   │   └── request-validator │       └── api.ts
│   └── routes/               └── vite.config.ts
│       ├── vat.ts
│       ├── rates.ts
│       └── validate.ts
```

**Backend**: Node.js + Express + TypeScript. In-memory (no database). Zod for request validation.

**Frontend**: React + Vite + TypeScript + Tailwind CSS v4. Session-based history in React state.

### Key Design Decisions

- **In-memory data** — VAT rates stored as a typed constant map. No DB needed for reference data.
- **Engine separated from routes** — `engine/` contains pure functions (calculator, rules, batch) fully unit-testable without HTTP.
- **app.ts / index.ts split** — Express app setup is in `app.ts` (importable by supertest), server bootstrap is in `index.ts`.
- **Zod schemas** — Single source of truth for request validation, colocated with route handlers.
- **Decimal-safe math** — `round2()` utility with `Number.EPSILON` prevents floating-point drift in currency calculations.
- **Vite proxy** — Frontend proxies `/api` to backend in dev, avoiding CORS issues. `API_PORT` env var configures the target.

## API Endpoints

### POST /api/vat/calculate

Single VAT calculation.

```json
// Request
{
  "customerCountry": "DE",
  "productAmount": 100,
  "productCategory": "clothing",
  "customerType": "B2C"
}

// Response
{
  "netAmount": 100,
  "vatRate": 19,
  "vatAmount": 19,
  "grossTotal": 119,
  "currency": "EUR",
  "customerCountry": "DE",
  "productCategory": "clothing",
  "customerType": "B2C",
  "rulesApplied": ["B2C sale: VAT at DE rate (19%)"],
  "reverseCharge": false
}
```

### POST /api/vat/batch

Batch calculation with aggregated summary.

```json
// Request
{
  "transactions": [
    { "customerCountry": "DE", "productAmount": 100, "productCategory": "clothing", "customerType": "B2C" },
    { "customerCountry": "FR", "productAmount": 200, "productCategory": "luxury_goods", "customerType": "B2B", "vatId": "FR12345678901" }
  ]
}

// Response
{
  "results": [ /* individual results */ ],
  "summary": {
    "totalTransactions": 2,
    "totalNetAmount": 300,
    "totalVatAmount": 19,
    "totalGrossAmount": 319,
    "byCountry": { /* per-country breakdown */ },
    "byCategory": { /* per-category breakdown */ },
    "reverseChargeCount": 1
  }
}
```

### POST /api/vat/validate-id

Validate VAT ID format against country-specific patterns.

```json
// Request
{ "vatId": "DE123456789", "countryCode": "DE" }

// Response
{ "valid": true, "formatValid": true, "countryMatch": true, "message": "Valid format for DE" }
```

### GET /api/vat/rates

Returns all supported countries, categories, and their VAT rates.

## VAT Business Rules

Seller country: **Spain (ES)**

| Scenario | VAT Applied | Example |
|----------|-------------|---------|
| **B2C** | Destination country rate | B2C to Germany → 19% |
| **B2B + valid VAT ID + cross-border** | 0% (reverse charge) | B2B to Germany with DE VAT ID → 0% |
| **B2B + valid VAT ID + domestic** | Normal Spanish rate | B2B to Spain with ES VAT ID → 21% |
| **B2B + no/invalid VAT ID** | Destination country rate | B2B to Germany without VAT ID → 19% |

### Supported Countries & Rates

| Country | Standard | Children's Clothing |
|---------|----------|---------------------|
| ES Spain | 21% | 21% |
| DE Germany | 19% | 19% |
| FR France | 20% | 20% |
| IT Italy | 22% | 22% |
| NL Netherlands | 21% | 21% |
| PT Portugal | 23% | 23% |
| BE Belgium | 21% | 21% |
| AT Austria | 20% | 20% |
| IE Ireland | 23% | **0%** |
| PL Poland | 23% | **8%** |
| SE Sweden | 25% | 25% |
| FI Finland | 25.5% | 25.5% |

Three product categories: `clothing`, `childrens_clothing`, `luxury_goods`. Standard and luxury rates are the same per country; children's clothing has reduced rates in Ireland (0%) and Poland (8%).

## Test Data

22 sample transactions in `api/src/data/sample-transactions.ts` covering:
- B2C sales across 10 countries and all 3 categories
- B2B reverse charge (intra-EU with valid VAT ID)
- B2B domestic Spain (no reverse charge)
- B2B without VAT ID (normal VAT)
- B2B with mismatched VAT ID country
- Reduced rates: Ireland children's 0%, Poland children's 8%
- Edge amounts: minimum (10 EUR), near-maximum (499.99 EUR)

## Running on Alternate Ports

To run alongside another version without conflicts:

```bash
# API on port 3002
cd api && PORT=3002 npm run dev

# Frontend on port 5174, proxying to API on 3002
cd web && API_PORT=3002 npx vite --port 5174
```

## Testing

```bash
cd api
npm test              # Run all 81 tests
npm run test:coverage # With coverage report (96% statements)
```

7 test suites covering:
- **Unit tests**: calculator engine, business rules, VAT ID validation, batch processing, money utilities, error classes, request validators
- **Integration tests**: all HTTP routes via supertest (calculate, batch, validate-id, rates, health)

96% statement coverage. All engine, routes, validators, errors, and data files at 100%.
