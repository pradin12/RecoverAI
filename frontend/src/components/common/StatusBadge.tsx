import React from 'react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const normalized = (status || 'UNKNOWN').toUpperCase();

  const getStyle = () => {
    switch (normalized) {
      case 'RECOVERED':
      case 'SUCCESS':
      case 'PAID':
      case 'CAPTURED':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          dot: 'bg-emerald-400',
        };
      case 'ACTION_TAKEN':
      case 'ACTIVE':
      case 'PROCESSED':
        return {
          bg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
          dot: 'bg-cyan-400 animate-pulse',
        };
      case 'PENDING_APPROVAL':
      case 'PENDING':
      case 'CREATED':
      case 'ANALYZING':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          dot: 'bg-amber-400',
        };
      case 'ESCALATED':
      case 'HIGH':
      case 'CRITICAL':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          dot: 'bg-rose-400 animate-ping',
        };
      case 'FAILED':
      case 'REJECTED':
      case 'CANCELLED':
        return {
          bg: 'bg-slate-700/50 border-slate-600 text-slate-300',
          dot: 'bg-slate-400',
        };
      case 'DETECTED':
        return {
          bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
          dot: 'bg-indigo-400',
        };
      case 'MEDIUM':
        return {
          bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
          dot: 'bg-blue-400',
        };
      case 'LOW':
        return {
          bg: 'bg-slate-500/10 border-slate-500/30 text-slate-300',
          dot: 'bg-slate-400',
        };
      default:
        return {
          bg: 'bg-slate-800 border-slate-700 text-slate-400',
          dot: 'bg-slate-500',
        };
    }
  };

  const { bg, dot } = getStyle();

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 font-medium gap-1.5',
    md: 'text-xs px-2.5 py-1 font-semibold gap-2',
    lg: 'text-sm px-3.5 py-1.5 font-semibold gap-2',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${bg} ${sizeClasses[size]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      <span>{normalized.replace(/_/g, ' ')}</span>
    </span>
  );
};
