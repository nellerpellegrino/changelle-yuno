import { useState } from "react";
import { VatCalculator } from "./components/VatCalculator";
import { BatchCalculator } from "./components/BatchCalculator";

type Tab = "single" | "batch";

export default function App() {
  const [tab, setTab] = useState<Tab>("single");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto max-w-5xl px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">
              VF
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Vitora Fashion — VAT Calculator</h1>
              <p className="text-sm text-gray-500">Cross-border EU VAT calculation tool</p>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4">
        <div className="flex gap-1 border-b border-gray-200 pt-4">
          <button
            onClick={() => setTab("single")}
            className={`rounded-t-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === "single"
                ? "border-b-2 border-indigo-600 text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Single Calculation
          </button>
          <button
            onClick={() => setTab("batch")}
            className={`rounded-t-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === "batch"
                ? "border-b-2 border-indigo-600 text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            Batch Report
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {tab === "single" ? <VatCalculator /> : <BatchCalculator />}
      </main>
    </div>
  );
}
