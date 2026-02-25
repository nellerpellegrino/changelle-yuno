import {
  calculateVat,
  calculateBatch,
  isValidVatId,
  VatCalculationError,
} from "../src/services/vat.service.js";
import type { CalculationRequest } from "../src/types/vat.types.js";

function makeRequest(overrides: Partial<CalculationRequest> = {}): CalculationRequest {
  return {
    customerCountry: "ES",
    amount: 100,
    productCategory: "clothing",
    customerType: "B2C",
    ...overrides,
  };
}

describe("calculateVat", () => {
  describe("B2C domestic transactions", () => {
    it("charges 21% for ES clothing", () => {
      const result = calculateVat(makeRequest());

      expect(result.vatRate).toBe(21);
      expect(result.vatAmount).toBe(21);
      expect(result.grossAmount).toBe(121);
      expect(result.reverseCharge).toBe(false);
    });

    it("charges 10% reduced rate for ES children_clothing", () => {
      const result = calculateVat(makeRequest({ productCategory: "children_clothing" }));

      expect(result.vatRate).toBe(10);
      expect(result.vatAmount).toBe(10);
      expect(result.grossAmount).toBe(110);
    });
  });

  describe("B2C foreign transactions", () => {
    it("charges 19% for DE clothing", () => {
      const result = calculateVat(makeRequest({ customerCountry: "DE" }));

      expect(result.vatRate).toBe(19);
      expect(result.vatAmount).toBe(19);
      expect(result.grossAmount).toBe(119);
    });

    it("charges 5.5% for FR children_clothing", () => {
      const result = calculateVat(
        makeRequest({ customerCountry: "FR", productCategory: "children_clothing" })
      );

      expect(result.vatRate).toBe(5.5);
      expect(result.vatAmount).toBe(5.5);
      expect(result.grossAmount).toBe(105.5);
    });
  });

  describe("B2B reverse charge", () => {
    it("applies 0% when valid VAT ID and foreign country (DE)", () => {
      const result = calculateVat(
        makeRequest({
          customerCountry: "DE",
          customerType: "B2B",
          vatId: "DE123456789",
        })
      );

      expect(result.vatRate).toBe(0);
      expect(result.vatAmount).toBe(0);
      expect(result.grossAmount).toBe(100);
      expect(result.reverseCharge).toBe(true);
      expect(result.vatIdValid).toBe(true);
    });

    it("charges standard VAT for domestic ES even with valid VAT ID", () => {
      const result = calculateVat(
        makeRequest({
          customerCountry: "ES",
          customerType: "B2B",
          vatId: "ESX1234567A",
        })
      );

      expect(result.vatRate).toBe(21);
      expect(result.vatAmount).toBe(21);
      expect(result.reverseCharge).toBe(false);
      expect(result.vatIdValid).toBe(true);
    });

    it("charges standard VAT when no VAT ID provided", () => {
      const result = calculateVat(
        makeRequest({
          customerCountry: "DE",
          customerType: "B2B",
        })
      );

      expect(result.vatRate).toBe(19);
      expect(result.vatAmount).toBe(19);
      expect(result.reverseCharge).toBe(false);
      expect(result.vatIdValid).toBeUndefined();
    });

    it("charges standard VAT when VAT ID format is invalid", () => {
      const result = calculateVat(
        makeRequest({
          customerCountry: "DE",
          customerType: "B2B",
          vatId: "INVALID123",
        })
      );

      expect(result.vatRate).toBe(19);
      expect(result.vatAmount).toBe(19);
      expect(result.reverseCharge).toBe(false);
      expect(result.vatIdValid).toBe(false);
    });
  });

  describe("error handling", () => {
    it("throws VatCalculationError for unknown country", () => {
      expect(() => calculateVat(makeRequest({ customerCountry: "XX" }))).toThrow(
        VatCalculationError
      );
      expect(() => calculateVat(makeRequest({ customerCountry: "XX" }))).toThrow(
        /No VAT rates available for country: XX/
      );
    });
  });

  describe("rounding", () => {
    it("rounds amounts to 2 decimal places", () => {
      const result = calculateVat(
        makeRequest({ customerCountry: "FR", productCategory: "children_clothing", amount: 33.33 })
      );

      expect(result.vatAmount).toBe(1.83);
      expect(result.grossAmount).toBe(35.16);
      expect(result.netAmount).toBe(33.33);
    });
  });

  describe("explanation", () => {
    it("describes B2C rule", () => {
      const result = calculateVat(makeRequest());
      expect(result.explanation).toContain("B2C");
      expect(result.explanation).toContain("21%");
      expect(result.explanation).toContain("ES");
    });

    it("describes reverse charge rule", () => {
      const result = calculateVat(
        makeRequest({ customerCountry: "DE", customerType: "B2B", vatId: "DE123456789" })
      );
      expect(result.explanation).toContain("reverse charge");
      expect(result.explanation).toContain("DE123456789");
    });

    it("describes B2B domestic rule", () => {
      const result = calculateVat(
        makeRequest({ customerType: "B2B", vatId: "ESX1234567A" })
      );
      expect(result.explanation).toContain("B2B domestic");
      expect(result.explanation).toContain("ES");
    });

    it("describes B2B without VAT ID", () => {
      const result = calculateVat(
        makeRequest({ customerType: "B2B" })
      );
      expect(result.explanation).toContain("B2B without VAT ID");
    });

    it("describes invalid VAT ID", () => {
      const result = calculateVat(
        makeRequest({ customerCountry: "DE", customerType: "B2B", vatId: "INVALID" })
      );
      expect(result.explanation).toContain("invalid");
    });
  });
});

describe("calculateBatch", () => {
  it("processes multiple transactions and returns correct summary totals", () => {
    const requests: CalculationRequest[] = [
      makeRequest({ amount: 100 }),
      makeRequest({ customerCountry: "DE", amount: 200 }),
      makeRequest({ customerCountry: "FR", productCategory: "children_clothing", amount: 50 }),
    ];

    const batch = calculateBatch(requests);

    expect(batch.results).toHaveLength(3);
    expect(batch.summary.successCount).toBe(3);
    expect(batch.summary.errorCount).toBe(0);

    const expectedTotalNet = 100 + 200 + 50;
    const expectedTotalVat = 21 + 38 + 2.75;
    const expectedTotalGross = 121 + 238 + 52.75;

    expect(batch.summary.totalNet).toBe(expectedTotalNet);
    expect(batch.summary.totalVat).toBe(expectedTotalVat);
    expect(batch.summary.totalGross).toBe(expectedTotalGross);
  });

  it("summary totals match the sum of individual successful results", () => {
    const requests: CalculationRequest[] = [
      makeRequest({ amount: 33.33 }),
      makeRequest({ customerCountry: "FR", productCategory: "children_clothing", amount: 77.77 }),
    ];

    const batch = calculateBatch(requests);

    const successful = batch.results.filter((r) => r.success).map((r) => r.data);
    const sumNet = successful.reduce((s, r) => s + r.netAmount, 0);
    const sumVat = successful.reduce((s, r) => s + r.vatAmount, 0);
    const sumGross = successful.reduce((s, r) => s + r.grossAmount, 0);

    expect(batch.summary.totalNet).toBe(Math.round(sumNet * 100) / 100);
    expect(batch.summary.totalVat).toBe(Math.round(sumVat * 100) / 100);
    expect(batch.summary.totalGross).toBe(Math.round(sumGross * 100) / 100);
  });

  it("handles per-transaction errors without failing the whole batch", () => {
    const requests: CalculationRequest[] = [
      makeRequest({ amount: 100 }),
      makeRequest({ customerCountry: "XX", amount: 50 }),
      makeRequest({ customerCountry: "DE", amount: 200 }),
    ];

    const batch = calculateBatch(requests);

    expect(batch.results).toHaveLength(3);
    expect(batch.summary.successCount).toBe(2);
    expect(batch.summary.errorCount).toBe(1);

    expect(batch.results[0].success).toBe(true);
    expect(batch.results[1].success).toBe(false);
    if (!batch.results[1].success) {
      expect(batch.results[1].error).toContain("XX");
    }
    expect(batch.results[2].success).toBe(true);

    expect(batch.summary.totalNet).toBe(300);
  });
});

describe("isValidVatId", () => {
  it("validates DE format (DE + 9 digits)", () => {
    expect(isValidVatId("DE123456789", "DE")).toBe(true);
    expect(isValidVatId("DE12345678", "DE")).toBe(false);
    expect(isValidVatId("DE1234567890", "DE")).toBe(false);
  });

  it("validates ES format (ES + alphanumeric + 7 digits + alphanumeric)", () => {
    expect(isValidVatId("ESX1234567A", "ES")).toBe(true);
    expect(isValidVatId("ES12345678B", "ES")).toBe(true);
    expect(isValidVatId("ES123", "ES")).toBe(false);
  });

  it("validates FR format (FR + 2 alphanumeric + 9 digits)", () => {
    expect(isValidVatId("FRAB123456789", "FR")).toBe(true);
    expect(isValidVatId("FR12123456789", "FR")).toBe(true);
    expect(isValidVatId("FR1234", "FR")).toBe(false);
  });

  it("validates AT format (ATU + 8 digits)", () => {
    expect(isValidVatId("ATU12345678", "AT")).toBe(true);
    expect(isValidVatId("ATU1234567", "AT")).toBe(false);
    expect(isValidVatId("AT12345678", "AT")).toBe(false);
  });

  it("rejects invalid IDs for known countries", () => {
    expect(isValidVatId("GARBAGE", "DE")).toBe(false);
    expect(isValidVatId("", "ES")).toBe(false);
    expect(isValidVatId("XX000000000", "FR")).toBe(false);
  });

  it("falls back to generic pattern for unknown countries", () => {
    expect(isValidVatId("XX12345678", "XX")).toBe(true);
    expect(isValidVatId("AB1234567890123", "ZZ")).toBe(false);
    expect(isValidVatId("short", "XX")).toBe(false);
  });
});
