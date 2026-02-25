import { useState, useCallback } from 'react';
import type { HistoryEntry } from '../types';
import { COUNTRY_FLAGS, COUNTRY_NAMES, CATEGORY_LABELS } from '../types';
import { EmptyState } from './EmptyState';

interface Props {
  entries: HistoryEntry[];
}

type SortKey = 'id' | 'customerCountry' | 'productCategory' | 'customerType' | 'netAmount' | 'vatRate' | 'vatAmount' | 'grossTotal';

function formatEur(n: number): string {
  return new Intl.NumberFormat('en-EU', { style: 'currency', currency: 'EUR' }).format(n);
}

function SortHeader({ label, field, sortKey, sortAsc, onSort }: {
  label: string;
  field: SortKey;
  sortKey: SortKey;
  sortAsc: boolean;
  onSort: (key: SortKey) => void;
}) {
  return (
    <th
      onClick={() => onSort(field)}
      className="px-3 py-2.5 text-left text-[10px] font-bold text-neon-cyan/50 uppercase tracking-[0.15em] cursor-pointer hover:text-neon-cyan/80 select-none transition-colors"
    >
      {label}
      {sortKey === field && <span className="ml-1 text-neon-cyan">{sortAsc ? '\u25B2' : '\u25BC'}</span>}
    </th>
  );
}

export function HistoryTable({ entries }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortAsc, setSortAsc] = useState(false);

  const handleSort = useCallback((key: SortKey) => {
    setSortKey((prev) => {
      if (prev === key) {
        setSortAsc((a) => !a);
        return prev;
      }
      setSortAsc(true);
      return key;
    });
  }, []);

  if (entries.length === 0) {
    return <EmptyState title="No history yet" description="Calculations will appear here" />;
  }

  const sorted = [...entries].sort((a, b) => {
    const av = a[sortKey];
    const bv = b[sortKey];
    const cmp = typeof av === 'number' ? (av as number) - (bv as number) : String(av).localeCompare(String(bv));
    return sortAsc ? cmp : -cmp;
  });

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-neon-cyan/10 bg-dark-bg/30">
            <SortHeader label="#" field="id" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="Country" field="customerCountry" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="Category" field="productCategory" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="Type" field="customerType" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="Net" field="netAmount" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="VAT%" field="vatRate" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="VAT" field="vatAmount" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
            <SortHeader label="Gross" field="grossTotal" sortKey={sortKey} sortAsc={sortAsc} onSort={handleSort} />
          </tr>
        </thead>
        <tbody>
          {sorted.map((entry, i) => (
            <tr
              key={entry.id}
              className={`border-b border-white/5 hover:bg-neon-cyan/5 transition-colors ${i === 0 ? 'animate-fade-in' : ''}`}
            >
              <td className="px-3 py-2.5 text-xs text-gray-600 font-mono">{entry.id}</td>
              <td className="px-3 py-2.5 text-sm">
                <span className="mr-1">{COUNTRY_FLAGS[entry.customerCountry]}</span>
                <span className="text-gray-300 text-xs">{COUNTRY_NAMES[entry.customerCountry]}</span>
              </td>
              <td className="px-3 py-2.5 text-xs text-gray-400">{CATEGORY_LABELS[entry.productCategory]}</td>
              <td className="px-3 py-2.5">
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider border ${
                  entry.customerType === 'B2C'
                    ? 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/20'
                    : 'bg-neon-purple/10 text-neon-purple border-neon-purple/20'
                }`}>
                  {entry.customerType}
                </span>
                {entry.reverseCharge && (
                  <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-neon-amber/10 text-neon-amber border border-neon-amber/20 rounded-full font-bold">RC</span>
                )}
              </td>
              <td className="px-3 py-2.5 text-xs text-gray-300 font-mono">{formatEur(entry.netAmount)}</td>
              <td className="px-3 py-2.5 text-xs text-neon-purple font-mono font-bold">{entry.vatRate}%</td>
              <td className="px-3 py-2.5 text-xs text-gray-300 font-mono">{formatEur(entry.vatAmount)}</td>
              <td className="px-3 py-2.5 text-xs text-neon-cyan font-mono font-bold">{formatEur(entry.grossTotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
