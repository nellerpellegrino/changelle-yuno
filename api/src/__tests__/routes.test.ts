import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { SAMPLE_TRANSACTIONS } from '../data/sample-transactions.js';

describe('POST /api/vat/calculate', () => {
  it('calculates B2C standard rate', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'DE', productAmount: 100, productCategory: 'clothing', customerType: 'B2C' });

    expect(res.status).toBe(200);
    expect(res.body.vatRate).toBe(19);
    expect(res.body.vatAmount).toBe(19);
    expect(res.body.grossTotal).toBe(119);
    expect(res.body.reverseCharge).toBe(false);
    expect(res.body.currency).toBe('EUR');
  });

  it('calculates B2B reverse charge', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'DE', productAmount: 500, productCategory: 'clothing', customerType: 'B2B', vatId: 'DE123456789' });

    expect(res.status).toBe(200);
    expect(res.body.vatRate).toBe(0);
    expect(res.body.reverseCharge).toBe(true);
  });

  it('calculates B2B domestic Spain without reverse charge', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'ES', productAmount: 400, productCategory: 'clothing', customerType: 'B2B', vatId: 'ESA12345678' });

    expect(res.status).toBe(200);
    expect(res.body.vatRate).toBe(21);
    expect(res.body.reverseCharge).toBe(false);
  });

  it('calculates reduced rate for IE children clothing', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'IE', productAmount: 55, productCategory: 'childrens_clothing', customerType: 'B2C' });

    expect(res.status).toBe(200);
    expect(res.body.vatRate).toBe(0);
    expect(res.body.vatAmount).toBe(0);
  });

  it('returns 400 for invalid country code', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'XX', productAmount: 100, productCategory: 'clothing', customerType: 'B2C' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('returns 400 for negative amount', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'DE', productAmount: -10, productCategory: 'clothing', customerType: 'B2C' });

    expect(res.status).toBe(400);
  });

  it('returns 400 for missing required fields', async () => {
    const res = await request(app)
      .post('/api/vat/calculate')
      .send({ customerCountry: 'DE' });

    expect(res.status).toBe(400);
    expect(res.body.details).toBeDefined();
  });
});

describe('POST /api/vat/batch', () => {
  it('processes a batch and returns summary', async () => {
    const res = await request(app)
      .post('/api/vat/batch')
      .send({
        transactions: [
          { customerCountry: 'DE', productAmount: 100, productCategory: 'clothing', customerType: 'B2C' },
          { customerCountry: 'FR', productAmount: 200, productCategory: 'luxury_goods', customerType: 'B2B', vatId: 'FR12345678901' },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(2);
    expect(res.body.summary.totalTransactions).toBe(2);
    expect(res.body.summary.reverseChargeCount).toBe(1);
    expect(res.body.summary.byCountry).toBeDefined();
    expect(res.body.summary.byCategory).toBeDefined();
  });

  it('processes sample transactions', async () => {
    const res = await request(app)
      .post('/api/vat/batch')
      .send({ transactions: SAMPLE_TRANSACTIONS });

    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(SAMPLE_TRANSACTIONS.length);
    expect(res.body.summary.totalTransactions).toBe(SAMPLE_TRANSACTIONS.length);
    expect(res.body.summary.totalNetAmount).toBeGreaterThan(0);
  });

  it('returns 400 for empty transactions array', async () => {
    const res = await request(app)
      .post('/api/vat/batch')
      .send({ transactions: [] });

    expect(res.status).toBe(400);
  });

  it('returns 400 for missing transactions field', async () => {
    const res = await request(app)
      .post('/api/vat/batch')
      .send({});

    expect(res.status).toBe(400);
  });
});

describe('POST /api/vat/validate-id', () => {
  it('validates a correct German VAT ID', async () => {
    const res = await request(app)
      .post('/api/vat/validate-id')
      .send({ vatId: 'DE123456789', countryCode: 'DE' });

    expect(res.status).toBe(200);
    expect(res.body.valid).toBe(true);
    expect(res.body.formatValid).toBe(true);
    expect(res.body.countryMatch).toBe(true);
  });

  it('rejects a mismatched VAT ID', async () => {
    const res = await request(app)
      .post('/api/vat/validate-id')
      .send({ vatId: 'FR12345678901', countryCode: 'DE' });

    expect(res.status).toBe(200);
    expect(res.body.valid).toBe(false);
    expect(res.body.countryMatch).toBe(false);
  });

  it('returns 400 for missing vatId', async () => {
    const res = await request(app)
      .post('/api/vat/validate-id')
      .send({ countryCode: 'DE' });

    expect(res.status).toBe(400);
  });

  it('returns 400 for invalid country code', async () => {
    const res = await request(app)
      .post('/api/vat/validate-id')
      .send({ vatId: 'XX123', countryCode: 'XX' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/vat/rates', () => {
  it('returns all 12 countries and 3 categories', async () => {
    const res = await request(app).get('/api/vat/rates');

    expect(res.status).toBe(200);
    expect(res.body.countries).toHaveLength(12);
    expect(res.body.categories).toHaveLength(3);
    expect(res.body.sellerCountry).toBe('ES');
  });

  it('includes correct rates for each country', async () => {
    const res = await request(app).get('/api/vat/rates');

    const de = res.body.countries.find((c: { code: string }) => c.code === 'DE');
    expect(de.rates.clothing).toBe(19);

    const ie = res.body.countries.find((c: { code: string }) => c.code === 'IE');
    expect(ie.rates.childrens_clothing).toBe(0);
  });
});

describe('GET /api/health', () => {
  it('returns ok status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });
});
