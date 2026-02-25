import request from "supertest";
import { createApp } from "../src/app.js";

const app = createApp();

describe("POST /api/vat/calculate", () => {
  it("returns 200 with correct VAT calculation for valid request", async () => {
    const res = await request(app)
      .post("/api/vat/calculate")
      .send({
        customerCountry: "ES",
        amount: 100,
        productCategory: "clothing",
        customerType: "B2C",
      });

    expect(res.status).toBe(200);
    expect(res.body.vatRate).toBe(21);
    expect(res.body.vatAmount).toBe(21);
    expect(res.body.grossAmount).toBe(121);
    expect(res.body.netAmount).toBe(100);
    expect(res.body.reverseCharge).toBe(false);
    expect(res.body.explanation).toBeDefined();
  });

  it("returns 400 for missing required fields", async () => {
    const res = await request(app)
      .post("/api/vat/calculate")
      .send({ amount: 100 });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
    expect(res.body.details).toBeDefined();
  });

  it("returns 400 for unsupported country", async () => {
    const res = await request(app)
      .post("/api/vat/calculate")
      .send({
        customerCountry: "XX",
        amount: 100,
        productCategory: "clothing",
        customerType: "B2C",
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("No VAT rates available");
  });

  it("returns 400 for invalid amount", async () => {
    const res = await request(app)
      .post("/api/vat/calculate")
      .send({
        customerCountry: "ES",
        amount: -10,
        productCategory: "clothing",
        customerType: "B2C",
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });
});

describe("POST /api/vat/calculate/batch", () => {
  it("returns 200 with results and summary for valid batch", async () => {
    const res = await request(app)
      .post("/api/vat/calculate/batch")
      .send({
        transactions: [
          { customerCountry: "ES", amount: 100, productCategory: "clothing", customerType: "B2C" },
          { customerCountry: "DE", amount: 200, productCategory: "accessories", customerType: "B2C" },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(2);
    expect(res.body.summary).toBeDefined();
    expect(res.body.summary.successCount).toBe(2);
    expect(res.body.summary.errorCount).toBe(0);
    expect(res.body.summary.totalNet).toBe(300);
    expect(res.body.summary.totalVat).toBe(21 + 38);
    expect(res.body.summary.totalGross).toBe(121 + 238);
  });

  it("returns 400 for empty transactions array", async () => {
    const res = await request(app)
      .post("/api/vat/calculate/batch")
      .send({ transactions: [] });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("returns 400 for missing transactions field", async () => {
    const res = await request(app)
      .post("/api/vat/calculate/batch")
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });
});

describe("POST /api/vat/calculate/batch - per-transaction errors", () => {
  it("returns partial results when some transactions have unsupported countries", async () => {
    const res = await request(app)
      .post("/api/vat/calculate/batch")
      .send({
        transactions: [
          { customerCountry: "ES", amount: 100, productCategory: "clothing", customerType: "B2C" },
          { customerCountry: "XX", amount: 50, productCategory: "clothing", customerType: "B2C" },
          { customerCountry: "DE", amount: 200, productCategory: "clothing", customerType: "B2C" },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.results).toHaveLength(3);
    expect(res.body.summary.successCount).toBe(2);
    expect(res.body.summary.errorCount).toBe(1);
    expect(res.body.results[0].success).toBe(true);
    expect(res.body.results[1].success).toBe(false);
    expect(res.body.results[1].error).toContain("XX");
    expect(res.body.results[2].success).toBe(true);
  });
});

describe("GET /api/health", () => {
  it("returns 200 with status ok", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("Error handling", () => {
  it("returns 404 JSON for unknown routes", async () => {
    const res = await request(app).get("/api/unknown");

    expect(res.status).toBe(404);
    expect(res.body.error).toBe("Not found");
  });

  it("returns 400 JSON for malformed JSON body", async () => {
    const res = await request(app)
      .post("/api/vat/calculate")
      .set("Content-Type", "application/json")
      .send("{invalid json}");

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid JSON in request body");
  });
});
