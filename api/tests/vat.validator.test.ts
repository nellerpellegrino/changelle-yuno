import { calculationSchema } from "../src/validators/vat.validator.js";

function validInput() {
  return {
    customerCountry: "ES",
    amount: 100,
    productCategory: "clothing",
    customerType: "B2C",
  };
}

describe("calculationSchema", () => {
  it("accepts valid input", () => {
    const result = calculationSchema.safeParse(validInput());

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.customerCountry).toBe("ES");
      expect(result.data.amount).toBe(100);
      expect(result.data.productCategory).toBe("clothing");
      expect(result.data.customerType).toBe("B2C");
    }
  });

  it("accepts valid input with optional vatId", () => {
    const result = calculationSchema.safeParse({ ...validInput(), vatId: "ESX1234567A" });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.vatId).toBe("ESX1234567A");
    }
  });

  it("accepts missing vatId (optional field)", () => {
    const input = validInput();
    const result = calculationSchema.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.vatId).toBeUndefined();
    }
  });

  describe("customerCountry", () => {
    it("rejects missing customerCountry", () => {
      const { customerCountry, ...rest } = validInput();
      const result = calculationSchema.safeParse(rest);

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.customerCountry).toBeDefined();
      }
    });

    it("rejects non-2-char country code (too short)", () => {
      const result = calculationSchema.safeParse({ ...validInput(), customerCountry: "E" });

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.customerCountry).toBeDefined();
        expect(errors.customerCountry![0]).toContain("2 characters");
      }
    });

    it("rejects non-2-char country code (too long)", () => {
      const result = calculationSchema.safeParse({ ...validInput(), customerCountry: "ESP" });

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.customerCountry).toBeDefined();
      }
    });

    it("transforms country code to uppercase", () => {
      const result = calculationSchema.safeParse({ ...validInput(), customerCountry: "es" });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.customerCountry).toBe("ES");
      }
    });
  });

  describe("amount", () => {
    it("rejects amount = 0", () => {
      const result = calculationSchema.safeParse({ ...validInput(), amount: 0 });

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.amount).toBeDefined();
        expect(errors.amount![0]).toContain("greater than 0");
      }
    });

    it("rejects negative amount", () => {
      const result = calculationSchema.safeParse({ ...validInput(), amount: -50 });

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.amount).toBeDefined();
        expect(errors.amount![0]).toContain("greater than 0");
      }
    });

    it("rejects missing amount", () => {
      const { amount, ...rest } = validInput();
      const result = calculationSchema.safeParse(rest);

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.amount).toBeDefined();
      }
    });
  });

  describe("productCategory", () => {
    it("rejects invalid productCategory", () => {
      const result = calculationSchema.safeParse({ ...validInput(), productCategory: "electronics" });

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.productCategory).toBeDefined();
        expect(errors.productCategory![0]).toContain("must be one of");
      }
    });

    it("accepts all valid categories", () => {
      for (const cat of ["clothing", "accessories", "children_clothing"]) {
        const result = calculationSchema.safeParse({ ...validInput(), productCategory: cat });
        expect(result.success).toBe(true);
      }
    });
  });

  describe("customerType", () => {
    it("rejects invalid customerType", () => {
      const result = calculationSchema.safeParse({ ...validInput(), customerType: "B2G" });

      expect(result.success).toBe(false);
      if (!result.success) {
        const errors = result.error.flatten().fieldErrors;
        expect(errors.customerType).toBeDefined();
        expect(errors.customerType![0]).toContain("must be one of");
      }
    });

    it("accepts B2C and B2B", () => {
      for (const type of ["B2C", "B2B"]) {
        const result = calculationSchema.safeParse({ ...validInput(), customerType: type });
        expect(result.success).toBe(true);
      }
    });
  });
});
