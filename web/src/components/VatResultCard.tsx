import type { VatCalculationResponse } from '../types';
import { COUNTRY_FLAGS, COUNTRY_NAMES, CATEGORY_LABELS } from '../types';
import { BreakdownBar } from './BreakdownBar';
import { EmptyState } from './EmptyState';

interface Props {
  result: VatCalculationResponse | null;
  error: string | null;
}

function accentColor(result: VatCalculationResponse) {
  if (result.reverseCharge) return { border: 'border-l-neon-amber', glow: 'shadow-[0_0_15px_rgba(255,174,0,0.15)]', badge: 'bg-neon-amber/10 text-neon-amber border-neon-amber/20' };
  if (result.vatRate === 0) return { border: 'border-l-neon-green', glow: 'shadow-[0_0_15px_rgba(57,255,20,0.15)]', badge: 'bg-neon-green/10 text-neon-green border-neon-green/20' };
  return { border: 'border-l-neon-cyan', glow: 'shadow-[0_0_15px_rgba(0,240,255,0.1)]', badge: 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/20' };
}

function formatEur(n: number): string {
  return new Intl.NumberFormat('en-EU', { style: 'currency', currency: 'EUR' }).format(n);
}

export function VatResultCard({ result, error }: Props) {
  if (error) {
    return (
      <div className="glass rounded-2xl p-6 border border-neon-pink/30 shadow-[0_0_20px_rgba(255,45,149,0.1)]">
        <p className="text-sm text-neon-pink font-bold uppercase tracking-wider">Error</p>
        <p className="text-sm text-neon-pink/70 mt-2 font-mono">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="glass rounded-2xl neon-border">
        <EmptyState title="No calculation yet" description="Fill in the form and click Calculate" />
      </div>
    );
  }

  const colors = accentColor(result);

  return (
    <div className={`glass rounded-2xl border-l-4 ${colors.border} ${colors.glow} p-6 animate-fade-in`}>
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 bg-gradient-to-b from-neon-cyan to-neon-purple rounded-full" />
          <h3 className="text-sm font-bold uppercase tracking-[0.15em] text-gray-200">Result</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">{COUNTRY_FLAGS[result.customerCountry]}</span>
          <span className="text-xs text-gray-400 font-mono">{COUNTRY_NAMES[result.customerCountry]}</span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold tracking-wider border ${
            result.customerType === 'B2C'
              ? 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/20'
              : 'bg-neon-purple/10 text-neon-purple border-neon-purple/20'
          }`}>
            {result.customerType}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-5">
        <StatBlock label="Net Amount" value={formatEur(result.netAmount)} />
        <StatBlock label="VAT Rate" value={`${result.vatRate}%`} highlight />
        <StatBlock label="VAT Amount" value={formatEur(result.vatAmount)} />
        <div className="glass-light rounded-lg p-3">
          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono mb-1">Gross Total</p>
          <p className="text-2xl font-bold text-neon-cyan neon-text font-mono">{formatEur(result.grossTotal)}</p>
        </div>
      </div>

      <BreakdownBar netAmount={result.netAmount} vatAmount={result.vatAmount} />

      <div className="mt-5 pt-4 border-t border-white/5">
        <p className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-1">Category</p>
        <p className="text-sm text-gray-300 mb-3">{CATEGORY_LABELS[result.productCategory]}</p>
        <p className="text-[10px] text-gray-600 uppercase tracking-wider font-mono mb-1">Rule Applied</p>
        {result.rulesApplied.map((rule, i) => (
          <p key={i} className="text-sm text-gray-400 font-mono leading-relaxed">{rule}</p>
        ))}
        {result.reverseCharge && (
          <span className={`inline-block mt-3 text-[10px] px-3 py-1 rounded-full font-bold tracking-wider border ${colors.badge}`}>
            REVERSE CHARGE
          </span>
        )}
      </div>
    </div>
  );
}

function StatBlock({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="glass-light rounded-lg p-3">
      <p className="text-[10px] text-gray-500 uppercase tracking-wider font-mono mb-1">{label}</p>
      <p className={`text-lg font-bold font-mono ${highlight ? 'text-neon-purple' : 'text-gray-200'}`}>{value}</p>
    </div>
  );
}
