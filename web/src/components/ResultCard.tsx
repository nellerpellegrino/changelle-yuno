import type { CalculationResult } from "../types/vat.types";

interface ResultCardProps {
  result: CalculationResult;
}

const FLAG: Record<string, string> = {
  ES: "\u{1F1EA}\u{1F1F8}", DE: "\u{1F1E9}\u{1F1EA}", FR: "\u{1F1EB}\u{1F1F7}", IT: "\u{1F1EE}\u{1F1F9}",
  PT: "\u{1F1F5}\u{1F1F9}", NL: "\u{1F1F3}\u{1F1F1}", BE: "\u{1F1E7}\u{1F1EA}", AT: "\u{1F1E6}\u{1F1F9}",
};

export function ResultCard({ result }: ResultCardProps) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);

  return (
    <div
      className={`rounded-lg border-2 p-6 transition-all ${
        result.reverseCharge
          ? "border-emerald-400 bg-emerald-50"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">
          {FLAG[result.customerCountry] || ""} Calculation Result
        </h3>
        <div className="flex gap-2 ml-auto">
          {result.reverseCharge && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800">
              Reverse Charge
            </span>
          )}
          {result.vatIdValid !== undefined && (
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                result.vatIdValid
                  ? "bg-blue-100 text-blue-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              VAT ID {result.vatIdValid ? "Valid" : "Invalid"}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div>
          <p className="text-sm text-gray-500">Net Amount</p>
          <p className="text-xl font-bold text-gray-900">{fmt(result.netAmount)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">VAT Rate</p>
          <p className="text-xl font-bold text-gray-900">{result.vatRate}%</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">VAT Amount</p>
          <p className="text-xl font-bold text-amber-600">{fmt(result.vatAmount)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">Gross Amount</p>
          <p className="text-xl font-bold text-indigo-600">{fmt(result.grossAmount)}</p>
        </div>
      </div>

      <div className="mt-4 rounded-md bg-gray-50 p-3">
        <p className="text-sm text-gray-600">{result.explanation}</p>
      </div>
    </div>
  );
}
