import { useState, useCallback } from 'react';
import { Layout } from './components/Layout';
import { VatCalculatorForm } from './components/VatCalculatorForm';
import { VatResultCard } from './components/VatResultCard';
import { HistoryTable } from './components/HistoryTable';
import { BatchReportPanel } from './components/BatchReportPanel';
import { useVatCalculation } from './hooks/useVatCalculation';
import type { HistoryEntry, VatCalculationRequest } from './types';

function App() {
  const { result, loading, error, calculate } = useVatCalculation();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'report'>('history');
  const [counter, setCounter] = useState(1);

  const handleCalculate = useCallback(async (request: VatCalculationRequest) => {
    const data = await calculate(request);
    if (data) {
      setHistory((prev) => [
        { ...data, id: counter, timestamp: new Date() },
        ...prev,
      ]);
      setCounter((c) => c + 1);
    }
  }, [calculate, counter]);

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <VatCalculatorForm onCalculate={handleCalculate} loading={loading} />
        </div>
        <div>
          <VatResultCard result={result} error={error} />
        </div>
      </div>

      <div className="mt-10">
        <div className="border-b border-neon-cyan/10 mb-4">
          <nav className="flex gap-6">
            <TabButton
              active={activeTab === 'history'}
              onClick={() => setActiveTab('history')}
              label={`History (${history.length})`}
            />
            <TabButton
              active={activeTab === 'report'}
              onClick={() => setActiveTab('report')}
              label="Batch Report"
            />
          </nav>
        </div>

        <div className="glass rounded-2xl neon-border overflow-hidden">
          {activeTab === 'history' ? (
            <HistoryTable entries={history} />
          ) : (
            <div className="p-6">
              <BatchReportPanel entries={history} />
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function TabButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`pb-2.5 text-xs font-bold uppercase tracking-[0.15em] border-b-2 transition-all ${
        active
          ? 'border-neon-cyan text-neon-cyan'
          : 'border-transparent text-gray-600 hover:text-gray-400'
      }`}
    >
      {label}
    </button>
  );
}

export default App;
