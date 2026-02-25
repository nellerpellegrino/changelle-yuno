import { useState, useRef, useEffect } from "react";
import { useVatCalculator } from "../hooks/useVatCalculator";
import { ResultCard } from "./ResultCard";
import { HistoryTable } from "./HistoryTable";
import { COUNTRIES, PRODUCT_CATEGORIES } from "../types/vat.types";
import type { ProductCategory, CustomerType } from "../types/vat.types";

const FLAG: Record<string, string> = {
  ES: "\u{1F1EA}\u{1F1F8}", DE: "\u{1F1E9}\u{1F1EA}", FR: "\u{1F1EB}\u{1F1F7}", IT: "\u{1F1EE}\u{1F1F9}",
  PT: "\u{1F1F5}\u{1F1F9}", NL: "\u{1F1F3}\u{1F1F1}", BE: "\u{1F1E7}\u{1F1EA}", AT: "\u{1F1E6}\u{1F1F9}",
};

export function VatCalculator() {
  const { calculate, loading, error, lastResult, history, clearHistory } = useVatCalculator();

  const [country, setCountry] = useState("ES");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ProductCategory>("clothing");
  const [customerType, setCustomerType] = useState<CustomerType>("B2C");
  const [vatId, setVatId] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  useEffect(() => {
    if (lastResult) {
      setShowSuccess(true);
      const timer = setTimeout(() => setShowSuccess(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [lastResult]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    await calculate({
      customerCountry: country,
      amount: parsedAmount,
      productCategory: category,
      customerType,
      ...(customerType === "B2B" && vatId.trim() ? { vatId: vatId.trim() } : {}),
    });

    setAmount("");
    setVatId("");
    amountRef.current?.focus();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Calculate VAT</h2>
          {showSuccess && (
            <span className="animate-fade-in rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
              Calculated
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="country" className="mb-1 block text-sm font-medium text-gray-700">
              Customer Country
            </label>
            <select
              id="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {FLAG[c.code] || ""} {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="amount" className="mb-1 block text-sm font-medium text-gray-700">
              Amount (EUR)
            </label>
            <input
              ref={amountRef}
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 100.00"
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="category" className="mb-1 block text-sm font-medium text-gray-700">
              Product Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
            >
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Customer Type</label>
            <div className="flex gap-4 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="customerType"
                  value="B2C"
                  checked={customerType === "B2C"}
                  onChange={() => { setCustomerType("B2C"); setVatId(""); }}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-700">B2C (Consumer)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="customerType"
                  value="B2B"
                  checked={customerType === "B2B"}
                  onChange={() => setCustomerType("B2B")}
                  className="text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-sm text-gray-700">B2B (Business)</span>
              </label>
            </div>
          </div>

          {customerType === "B2B" && (
            <div>
              <label htmlFor="vatId" className="mb-1 block text-sm font-medium text-gray-700">
                VAT ID (optional)
              </label>
              <input
                id="vatId"
                type="text"
                maxLength={20}
                value={vatId}
                onChange={(e) => setVatId(e.target.value)}
                placeholder="e.g. DE123456789"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="mt-5">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Calculating...
              </span>
            ) : (
              "Calculate VAT"
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {lastResult && <ResultCard result={lastResult} />}

      <HistoryTable history={history} onClear={clearHistory} />
    </div>
  );
}
