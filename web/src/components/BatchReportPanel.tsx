import { useState, useRef, useCallback } from 'react';
import type { HistoryEntry, BatchSummary, VatCalculationRequest } from '../types';
import { COUNTRY_FLAGS, COUNTRY_NAMES, CATEGORY_LABELS } from '../types';
import { calculateBatch } from '../lib/api';
import { EmptyState } from './EmptyState';

interface Props {
  entries: HistoryEntry[];
}

function formatEur(n: number): string {
  return new Intl.NumberFormat('en-EU', { style: 'currency', currency: 'EUR' }).format(n);
}

export function BatchReportPanel({ entries }: Props) {
  const [summary, setSummary] = useState<BatchSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const lastFetchedLength = useRef(0);

  const fetchReport = useCallback(async (items: HistoryEntry[]) => {
    setLoading(true);
    const transactions: VatCalculationRequest[] = items.map((e) => ({
      customerCountry: e.customerCountry,
      productAmount: e.netAmount,
      productCategory: e.productCategory,
      customerType: e.customerType,
    }));
    try {
      const res = await calculateBatch(transactions);
      setSummary(res.summary);
    } catch {
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }, []);

  if (entries.length === 0) {
    return <EmptyState title="No data for report" description="Make some calculations first" />;
  }

  if (entries.length !== lastFetchedLength.current) {
    lastFetchedLength.current = entries.length;
    fetchReport(entries);
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <span className="inline-block w-6 h-6 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
        <p className="text-xs text-gray-500 mt-3 font-mono uppercase tracking-wider">Loading report...</p>
      </div>
    );
  }

  if (!summary) return null;

  const countryEntries = Object.values(summary.byCountry).sort((a, b) => b.totalGross - a.totalGross);
  const categoryEntries = Object.values(summary.byCategory).sort((a, b) => b.totalGross - a.totalGross);
  const avgRate = summary.totalNetAmount > 0
    ? ((summary.totalVatAmount / summary.totalNetAmount) * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total Orders" value={String(summary.totalTransactions)} color="cyan" />
        <KpiCard label="Total VAT" value={formatEur(summary.totalVatAmount)} color="purple" />
        <KpiCard label="Avg VAT Rate" value={`${avgRate}%`} color="amber" />
        <KpiCard label="Reverse Charges" value={String(summary.reverseChargeCount)} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h4 className="text-[10px] font-bold text-neon-cyan/50 uppercase tracking-[0.15em] mb-3">By Country</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-neon-cyan/10">
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Country</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Txns</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Net</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">VAT</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Gross</th>
                </tr>
              </thead>
              <tbody>
                {countryEntries.map((c) => (
                  <tr key={c.country} className="border-b border-white/5 hover:bg-neon-cyan/5 transition-colors">
                    <td className="px-3 py-1.5 text-xs">{COUNTRY_FLAGS[c.country]} <span className="text-gray-300">{COUNTRY_NAMES[c.country]}</span></td>
                    <td className="px-3 py-1.5 text-xs text-gray-500 font-mono">{c.transactionCount}</td>
                    <td className="px-3 py-1.5 text-xs font-mono text-gray-400">{formatEur(c.totalNet)}</td>
                    <td className="px-3 py-1.5 text-xs font-mono text-neon-purple">{formatEur(c.totalVat)}</td>
                    <td className="px-3 py-1.5 text-xs font-mono font-bold text-neon-cyan">{formatEur(c.totalGross)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h4 className="text-[10px] font-bold text-neon-cyan/50 uppercase tracking-[0.15em] mb-3">By Category</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-neon-cyan/10">
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Category</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Txns</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Net</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">VAT</th>
                  <th className="px-3 py-2 text-left text-[10px] font-bold text-gray-600 uppercase tracking-wider">Gross</th>
                </tr>
              </thead>
              <tbody>
                {categoryEntries.map((c) => (
                  <tr key={c.category} className="border-b border-white/5 hover:bg-neon-cyan/5 transition-colors">
                    <td className="px-3 py-1.5 text-xs text-gray-300">{CATEGORY_LABELS[c.category]}</td>
                    <td className="px-3 py-1.5 text-xs text-gray-500 font-mono">{c.transactionCount}</td>
                    <td className="px-3 py-1.5 text-xs font-mono text-gray-400">{formatEur(c.totalNet)}</td>
                    <td className="px-3 py-1.5 text-xs font-mono text-neon-purple">{formatEur(c.totalVat)}</td>
                    <td className="px-3 py-1.5 text-xs font-mono font-bold text-neon-cyan">{formatEur(c.totalGross)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="text-right text-[10px] text-gray-600 font-mono uppercase tracking-wider pt-2 border-t border-white/5">
        Gross: {formatEur(summary.totalGrossAmount)} | Net: {formatEur(summary.totalNetAmount)}
      </div>
    </div>
  );
}

const colorMap = {
  cyan: { bg: 'bg-neon-cyan/5', border: 'border-neon-cyan/15', text: 'text-neon-cyan', glow: 'shadow-[0_0_10px_rgba(0,240,255,0.08)]' },
  purple: { bg: 'bg-neon-purple/5', border: 'border-neon-purple/15', text: 'text-neon-purple', glow: 'shadow-[0_0_10px_rgba(180,74,255,0.08)]' },
  amber: { bg: 'bg-neon-amber/5', border: 'border-neon-amber/15', text: 'text-neon-amber', glow: 'shadow-[0_0_10px_rgba(255,174,0,0.08)]' },
  green: { bg: 'bg-neon-green/5', border: 'border-neon-green/15', text: 'text-neon-green', glow: 'shadow-[0_0_10px_rgba(57,255,20,0.08)]' },
} as const;

function KpiCard({ label, value, color }: { label: string; value: string; color: keyof typeof colorMap }) {
  const c = colorMap[color];
  return (
    <div className={`${c.bg} ${c.glow} rounded-xl p-4 text-center border ${c.border}`}>
      <p className="text-[10px] text-gray-500 mb-1 font-mono uppercase tracking-wider">{label}</p>
      <p className={`text-lg font-bold font-mono ${c.text}`}>{value}</p>
    </div>
  );
}
