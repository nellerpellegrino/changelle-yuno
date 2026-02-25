interface Props {
  netAmount: number;
  vatAmount: number;
}

export function BreakdownBar({ netAmount, vatAmount }: Props) {
  const total = netAmount + vatAmount;
  if (total === 0) return null;

  const netPercent = (netAmount / total) * 100;
  const vatPercent = (vatAmount / total) * 100;

  return (
    <div>
      <div className="flex rounded-full overflow-hidden h-2.5 bg-dark-bg/80 border border-white/5">
        <div
          className="bg-gradient-to-r from-neon-cyan to-neon-cyan/70 transition-all duration-700 shadow-[0_0_10px_rgba(0,240,255,0.3)]"
          style={{ width: `${netPercent}%` }}
          title={`Net: ${netPercent.toFixed(1)}%`}
        />
        <div
          className="bg-gradient-to-r from-neon-purple/70 to-neon-purple transition-all duration-700 shadow-[0_0_10px_rgba(180,74,255,0.3)]"
          style={{ width: `${vatPercent}%` }}
          title={`VAT: ${vatPercent.toFixed(1)}%`}
        />
      </div>
      <div className="flex justify-between mt-2 text-[10px] font-mono uppercase tracking-wider text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-neon-cyan/70 shadow-[0_0_6px_rgba(0,240,255,0.4)]" />
          Net ({netPercent.toFixed(0)}%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-neon-purple/70 shadow-[0_0_6px_rgba(180,74,255,0.4)]" />
          VAT ({vatPercent.toFixed(0)}%)
        </span>
      </div>
    </div>
  );
}
