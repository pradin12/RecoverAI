import React from 'react';

interface RiskGaugeProps {
  score: number;
  category?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({ score, category, size = 'md' }) => {
  const getRiskColor = (s: number) => {
    if (s <= 30) return { text: 'text-emerald-400', bg: 'bg-emerald-500', label: 'LOW RISK', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' };
    if (s <= 60) return { text: 'text-blue-400', bg: 'bg-blue-500', label: 'MEDIUM RISK', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/30' };
    if (s <= 80) return { text: 'text-amber-400', bg: 'bg-amber-500', label: 'HIGH RISK', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
    return { text: 'text-rose-400', bg: 'bg-rose-500', label: 'CRITICAL RISK', badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30' };
  };

  const risk = getRiskColor(score);
  const displayCategory = category || risk.label;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">Risk Score</span>
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${risk.badge}`}>
          {displayCategory} ({Math.round(score)}/100)
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${risk.bg}`}
          style={{ width: `${Math.min(100, Math.max(5, score))}%` }}
        />
      </div>
    </div>
  );
};
