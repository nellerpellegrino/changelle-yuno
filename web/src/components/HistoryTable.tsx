import type { HistoryEntry } from "../types/vat.types";

interface HistoryTableProps {
  history: HistoryEntry[];
  onClear: () => void;
}

const COUNTRY_NAMES: Record<string, string> = {
  ES: "Spain", DE: "Germany", FR: "France", IT: "Italy",
  PT: "Portugal", NL: "Netherlands", BE: "Belgium", AT: "Austria",
};

const FLAG: Record<string, string> = {
  ES: "\u{1F1EA}\u{1F1F8}", DE: "\u{1F1E9}\u{1F1EA}", FR: "\u{1F1EB}\u{1F1F7}", IT: "\u{1F1EE}\u{1F1F9}",
  PT: "\u{1F1F5}\u{1F1F9}", NL: "\u{1F1F3}\u{1F1F1}", BE: "\u{1F1E7}\u{1F1EA}", AT: "\u{1F1E6}\u{1F1F9}",
};

const CATEGORY_LABELS: Record<string, string> = {
  clothing: "Clothing", accessories: "Accessories", children_clothing: "Children's",
};

export function HistoryTable({ history, onClear }: HistoryTableProps) {
  if (history.length === 0) return null;

  const fmt = (n: number) =>
    new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Calculation History ({history.length})
        </h3>
        <button
          onClick={onClear}
          className="rounded-md px-3 py-1 text-sm text-red-600 hover:bg-red-50"
        >
          Clear History
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Time</th>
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
            {history.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-2 text-sm text-gray-500">
                  {formatTime(entry.timestamp)}
                </td>
                <td className="px-4 py-2 text-sm text-gray-900">
                  {FLAG[entry.result.customerCountry] || ""} {COUNTRY_NAMES[entry.result.customerCountry] || entry.result.customerCountry}
                </td>
                <td className="px-4 py-2 text-sm text-gray-700">
                  {CATEGORY_LABELS[entry.result.productCategory] || entry.result.productCategory}
                </td>
                <td className="px-4 py-2 text-sm">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      entry.result.customerType === "B2B"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-sky-100 text-sky-700"
                    }`}
                  >
                    {entry.result.customerType}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right text-sm text-gray-900">
                  {fmt(entry.result.netAmount)}
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right text-sm text-gray-900">
                  {entry.result.vatRate}%
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right text-sm font-medium text-amber-600">
                  {fmt(entry.result.vatAmount)}
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right text-sm font-medium text-indigo-600">
                  {fmt(entry.result.grossAmount)}
                </td>
                <td className="px-4 py-2 text-center text-sm">
                  {entry.result.reverseCharge ? (
                    <span className="text-emerald-600 font-medium">Yes</span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
