import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  variant?: 'emerald' | 'indigo' | 'amber' | 'rose' | 'cyan' | 'blue';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  change,
  isPositive = true,
  icon: Icon,
  variant = 'indigo',
}) => {
  const variantStyles = {
    emerald: 'from-emerald-500/10 to-transparent border-emerald-500/30 text-emerald-400',
    indigo: 'from-indigo-500/10 to-transparent border-indigo-500/30 text-indigo-400',
    amber: 'from-amber-500/10 to-transparent border-amber-500/30 text-amber-400',
    rose: 'from-rose-500/10 to-transparent border-rose-500/30 text-rose-400',
    cyan: 'from-cyan-500/10 to-transparent border-cyan-500/30 text-cyan-400',
    blue: 'from-blue-500/10 to-transparent border-blue-500/30 text-blue-400',
  };

  const iconBgStyles = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-slate-900/80 bg-gradient-to-b p-5 backdrop-blur-md transition-all duration-200 hover:border-slate-700 hover:shadow-lg hover:shadow-indigo-500/5 ${variantStyles[variant]}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${iconBgStyles[variant]}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-white">{value}</span>
        {change && (
          <span
            className={`text-xs font-semibold ${
              isPositive ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-slate-400 flex items-center gap-1.5">
          {subtitle}
        </p>
      )}
    </div>
  );
};
