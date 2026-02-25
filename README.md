# Vitora Fashion — EU VAT Calculator

Full-stack VAT calculation tool for cross-border European e-commerce transactions. Built for the Yuno Engineering Challenge.

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### 1. Start the backend API

```bash
cd api
npm install
npm run dev
```

The API runs on `http://localhost:3001`.

### 2. Start the frontend

```bash
cd web
npm install
npm run dev
```

The UI runs on `http://localhost:5173`. The Vite dev server proxies `/api` requests to the backend.

### 3. Run tests

```bash
cd api
npm test              # run all tests
npm run test:coverage # run with coverage report
```

## Architecture

```
changelle-yuno/
├── api/                          # Express + TypeScript backend
│   ├── src/
│   │   ├── services/vat.service.ts    # Core business logic (pure functions)
│   │   ├── validators/vat.validator.ts # Zod input validation
│   │   ├── controllers/               # HTTP request handlers
│   │   ├── routes/                    # Route definitions
│   │   ├── data/                      # VAT rates + sample transactions
│   │   └── types/                     # Shared TypeScript interfaces
│   └── tests/                    # Vitest unit + integration tests
└── web/                          # React + Vite + Tailwind frontend
    └── src/
        ├── components/           # VatCalculator, ResultCard, HistoryTable
        ├── hooks/                # useVatCalculator (state management)
        ├── api/                  # API client (fetch wrapper)
        └── types/                # Frontend type definitions
```

### Key design decisions

- **Separated `app.ts` from `index.ts`** — enables supertest to import the Express app without starting a server
- **Pure service layer** — `calculateVat()` takes data in, returns data out. No HTTP awareness. Trivially testable.
- **Zod validation** — typed request parsing with automatic error messages at the API boundary
- **Custom `VatCalculationError`** — distinguishes business logic errors (unsupported country) from unexpected 500s
- **Per-transaction batch error handling** — one bad transaction doesn't fail the whole batch; errors are reported individually alongside successful results
- **Global error middleware** — malformed JSON returns a clean JSON error (not Express HTML stack traces); unknown routes return JSON 404
- **Frontend state in a single hook** — `useVatCalculator` owns loading, error, result, and history state. Components are presentational only.
- **Vite proxy** — the frontend proxies `/api` to localhost:3001, avoiding CORS issues in development
- **In-memory history** — session-based calculation history stored in React state (no backend persistence needed)

## API Endpoints

### `POST /api/vat/calculate` — Single calculation

**Request:**
```json
{
  "customerCountry": "DE",
  "amount": 100,
  "productCategory": "clothing",
  "customerType": "B2B",
  "vatId": "DE123456789"
}
```

**Response:**
```json
{
  "netAmount": 100,
  "vatRate": 0,
  "vatAmount": 0,
  "grossAmount": 100,
  "explanation": "B2B reverse charge applied: valid VAT ID (DE123456789), customer in DE, seller in ES. VAT to be accounted for by the buyer.",
  "reverseCharge": true,
  "customerCountry": "DE",
  "productCategory": "clothing",
  "customerType": "B2B",
  "vatIdValid": true
}
```

### `POST /api/vat/calculate/batch` — Batch calculation

**Request:**
```json
{
  "transactions": [
    { "customerCountry": "ES", "amount": 100, "productCategory": "clothing", "customerType": "B2C" },
    { "customerCountry": "DE", "amount": 200, "productCategory": "accessories", "customerType": "B2B", "vatId": "DE123456789" }
  ]
}
```

**Response:**
```json
{
  "results": [
    { "index": 0, "success": true, "data": { "netAmount": 100, "vatRate": 21, "vatAmount": 21, "grossAmount": 121, "..." : "..." } },
    { "index": 1, "success": true, "data": { "netAmount": 200, "vatRate": 0, "vatAmount": 0, "grossAmount": 200, "..." : "..." } }
  ],
  "summary": { "totalNet": 300, "totalVat": 21, "totalGross": 321, "successCount": 2, "errorCount": 0 }
}
```

If a transaction has an unsupported country, it returns an error for that entry without failing the batch:
```json
{ "index": 1, "success": false, "error": "No VAT rates available for country: XX. Supported: ES, DE, FR, IT, PT, NL, BE, AT" }
```

### Error responses

**Validation error (400):**
```json
{
  "error": "Validation failed",
  "details": {
    "amount": ["Amount must be at least €0.01"],
    "productCategory": ["Product category must be one of: clothing, accessories, children_clothing"]
  }
}
```

**Business logic error (400):**
```json
{ "error": "No VAT rates available for country: XX. Supported: ES, DE, FR, IT, PT, NL, BE, AT" }
```

**Malformed JSON (400):**
```json
{ "error": "Invalid JSON in request body" }
```

**Not found (404):**
```json
{ "error": "Not found" }
```

### `GET /api/health` — Health check

Returns `{ "status": "ok" }`.

## VAT Rate Rules

Seller is based in **Spain (ES)**. Rates are defined in `api/src/data/vat-rates.json`.

| Country | Clothing | Accessories | Children's Clothing |
|---------|----------|-------------|---------------------|
| Spain (ES) | 21% | 21% | 10% |
| Germany (DE) | 19% | 19% | 7% |
| France (FR) | 20% | 20% | 5.5% |
| Italy (IT) | 22% | 22% | 5% |
| Portugal (PT) | 13% | 23% | 6% |
| Netherlands (NL) | 21% | 21% | 9% |
| Belgium (BE) | 21% | 21% | 6% |
| Austria (AT) | 10% | 20% | 10% |

Note: Portugal and Austria apply reduced rates to clothing but standard rates to accessories, creating meaningful differentiation across product categories.

### Business rules

- **B2C**: VAT is always charged at the customer's country rate
- **B2B + valid VAT ID + cross-border**: Reverse charge applied (0% VAT). Buyer accounts for VAT in their country.
- **B2B + valid VAT ID + domestic (ES)**: Standard VAT charged (no reverse charge for domestic transactions)
- **B2B + no VAT ID or invalid VAT ID**: Standard VAT charged as if B2C
- **Unsupported country**: Returns 400 error listing supported countries

### VAT ID Validation (Stretch Goal B)

VAT IDs are validated against per-country regex patterns:

| Country | Format |
|---------|--------|
| ES | `ES` + letter/digit + 7 digits + letter/digit |
| DE | `DE` + 9 digits |
| FR | `FR` + 2 alphanumeric + 9 digits |
| IT | `IT` + 11 digits |
| PT | `PT` + 9 digits |
| NL | `NL` + 9 digits + `B` + 2 digits |
| BE | `BE` + `0` or `1` + 9 digits |
| AT | `ATU` + 8 digits |

Unknown countries fall back to: country code + 8–12 digits.

## Test Data

22 sample transactions are provided in `api/src/data/sample-transactions.json` covering:

- B2C transactions across all 8 countries
- B2B with valid VAT IDs (domestic + cross-border for reverse charge testing)
- B2B without VAT IDs
- B2B with invalid VAT ID format
- Various product categories and amounts (10–500 EUR)

### Testing with curl

```bash
# Single B2C calculation
curl -X POST http://localhost:3001/api/vat/calculate \
  -H "Content-Type: application/json" \
  -d '{"customerCountry":"FR","amount":75,"productCategory":"children_clothing","customerType":"B2C"}'

# B2B reverse charge
curl -X POST http://localhost:3001/api/vat/calculate \
  -H "Content-Type: application/json" \
  -d '{"customerCountry":"DE","amount":500,"productCategory":"clothing","customerType":"B2B","vatId":"DE123456789"}'

# Batch calculation
curl -X POST http://localhost:3001/api/vat/calculate/batch \
  -H "Content-Type: application/json" \
  -d @api/src/data/sample-transactions.json
```

Note: For the batch endpoint, wrap the file contents in `{"transactions": [...]}`.

## Test Coverage

49 tests across 3 test files:

- **vat.service.test.ts** — 24 unit tests covering all business rules, edge cases, rounding, batch error handling, and VAT ID validation
- **vat.validator.test.ts** — 14 tests for input validation (Zod schemas)
- **vat.routes.test.ts** — 11 integration tests (supertest) including error handler, 404, malformed JSON, and batch partial errors

Coverage: **98.42% statements, 93.61% branches**.

## What I'd improve with more time

- **Persistent storage** — store calculation history in a database for audit trail
- **Real VIES integration** — validate VAT IDs against the EU's VIES API instead of regex
- **Multi-currency support** — handle GBP, SEK, etc. with exchange rate conversion
- **CSV export** — let the finance team export calculation history
- **Comprehensive batch UI** — file upload for CSV/JSON with drag-and-drop
- **Rate versioning** — VAT rates change over time; store effective dates for historical accuracy
- **Authentication** — protect the API for production use
- **E2E tests** — Playwright or Cypress tests for the full flow
