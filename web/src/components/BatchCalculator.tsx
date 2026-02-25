import { useState } from "react";
import { calculateBatch } from "../api/vatClient";
import type { BatchResult } from "../types/vat.types";

const SAMPLE_JSON = `[
  { "customerCountry": "ES", "amount": 100, "productCategory": "clothing", "customerType": "B2C" },
  { "customerCountry": "DE", "amount": 200, "productCategory": "accessories", "customerType": "B2B", "vatId": "DE123456789" },
  { "customerCountry": "FR", "amount": 75, "productCategory": "children_clothing", "customerType": "B2C" }
]`;

const COUNTRY_NAMES: Record<string, string> = {
  ES: "Spain", DE: "Germany", FR: "France", IT: "Italy",
  PT: "Portugal", NL: "Netherlands", BE: "Belgium", AT: "Austria",
};

const CATEGORY_LABELS: Record<string, string> = {
  clothing: "Clothing", accessories: "Accessories", children_clothing: "Children's",
};

const FLAG: Record<string, string> = {
  ES: "\u{1F1EA}\u{1F1F8}", DE: "\u{1F1E9}\u{1F1EA}", FR: "\u{1F1EB}\u{1F1F7}", IT: "\u{1F1EE}\u{1F1F9}",
  PT: "\u{1F1F5}\u{1F1F9}", NL: "\u{1F1F3}\u{1F1F1}", BE: "\u{1F1E7}\u{1F1EA}", AT: "\u{1F1E6}\u{1F1F9}",
};

export function BatchCalculator() {
  const [json, setJson] = useState("");
  const [result, setResult] = useState<BatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setResult(null);

    let transactions;
    try {
      transactions = JSON.parse(json);
      if (!Array.isArray(transactions)) {
        setError("Input must be a JSON array of transactions");
        return;
      }
    } catch {
      setError("Invalid JSON. Please check your input.");
      return;
    }

    setLoading(true);
    try {
      const res = await calculateBatch(transactions);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const successResults = result
    ? result.results.filter((r) => r.success).map((r) => r.data)
    : [];

  const vatByCountry = successResults.reduce<Record<string, number>>((acc, r) => {
    acc[r.customerCountry] = (acc[r.customerCountry] || 0) + r.vatAmount;
    return acc;
  }, {});

  const vatByCategory = successResults.reduce<Record<string, number>>((acc, r) => {
    acc[r.productCategory] = (acc[r.productCategory] || 0) + r.vatAmount;
    return acc;
  }, {});

  const fmt = (n: number) =>
    new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Batch Calculator</h2>
          <button
            onClick={() => setJson(SAMPLE_JSON)}
            className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50"
          >
            Load Sample Data
          </button>
        </div>

        <textarea
          value={json}
          onChange={(e) => setJson(e.target.value)}
          rows={10}
          placeholder="Paste a JSON array of transactions..."
          className="w-full rounded-md border border-gray-300 px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
        />

        <div className="mt-4">
          <button
            onClick={handleSubmit}
            disabled={loading || !json.trim()}
            className="rounded-md bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Processing..." : "Calculate Batch"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {result && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm text-gray-500">Successful</p>
              <p className="text-2xl font-bold text-gray-900">{result.summary.successCount}</p>
            </div>
            {result.summary.errorCount > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-500">Errors</p>
                <p className="text-2xl font-bold text-red-600">{result.summary.errorCount}</p>
              </div>
            )}
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm text-gray-500">Total Net</p>
              <p className="text-2xl font-bold text-gray-900">{fmt(result.summary.totalNet)}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm text-gray-500">Total VAT</p>
              <p className="text-2xl font-bold text-amber-600">{fmt(result.summary.totalVat)}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <p className="text-sm text-gray-500">Total Gross</p>
              <p className="text-2xl font-bold text-indigo-600">{fmt(result.summary.totalGross)}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-gray-200 bg-white p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase text-gray-500">VAT by Country</h3>
              <div className="space-y-2">
                {Object.entries(vatByCountry)
                  .sort(([, a], [, b]) => b - a)
                  .map(([code, amount]) => (
                    <div key={code} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">
                        {FLAG[code] || ""} {COUNTRY_NAMES[code] || code}
                      </span>
                      <span className="text-sm font-medium text-amber-600">{fmt(amount)}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase text-gray-500">VAT by Category</h3>
              <div className="space-y-2">
                {Object.entries(vatByCategory)
                  .sort(([, a], [, b]) => b - a)
                  .map(([cat, amount]) => (
                    <div key={cat} className="flex items-center justify-between">
                      <span className="text-sm text-gray-700">{CATEGORY_LABELS[cat] || cat}</span>
                      <span className="text-sm font-medium text-amber-600">{fmt(amount)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">#</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Country</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Type</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Net</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">VAT %</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">VAT</th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase text-gray-500">Gross</th>
                  <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">RC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {result.results.map((entry) =>
                  entry.success ? (
                    <tr key={entry.index} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm text-gray-400">{entry.index + 1}</td>
                      <td className="px-4 py-2 text-sm">
                        <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">OK</span>
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {FLAG[entry.data.customerCountry] || ""} {COUNTRY_NAMES[entry.data.customerCountry] || entry.data.customerCountry}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-700">
                        {CATEGORY_LABELS[entry.data.productCategory] || entry.data.productCategory}
                      </td>
                      <td className="px-4 py-2 text-sm">
                        <span
                          className={`rounded px-2 py-0.5 text-xs font-medium ${
                            entry.data.customerType === "B2B"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-sky-100 text-sky-700"
                          }`}
                        >
                          {entry.data.customerType}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-right text-sm text-gray-900">{fmt(entry.data.netAmount)}</td>
                      <td className="whitespace-nowrap px-4 py-2 text-right text-sm text-gray-900">{entry.data.vatRate}%</td>
                      <td className="whitespace-nowrap px-4 py-2 text-right text-sm font-medium text-amber-600">{fmt(entry.data.vatAmount)}</td>
                      <td className="whitespace-nowrap px-4 py-2 text-right text-sm font-medium text-indigo-600">{fmt(entry.data.grossAmount)}</td>
                      <td className="px-4 py-2 text-center text-sm">
                        {entry.data.reverseCharge ? (
                          <span className="text-emerald-600 font-medium">Yes</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ) : (
                    <tr key={entry.index} className="bg-red-50">
                      <td className="px-4 py-2 text-sm text-gray-400">{entry.index + 1}</td>
                      <td className="px-4 py-2 text-sm">
                        <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Error</span>
                      </td>
                      <td colSpan={8} className="px-4 py-2 text-sm text-red-600">
                        {entry.error}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
