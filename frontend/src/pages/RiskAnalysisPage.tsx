import React from 'react';
import { Sliders, AlertTriangle, ShieldCheck, AlertOctagon, CheckCircle2, TrendingDown } from 'lucide-react';

export const RiskAnalysisPage: React.FC = () => {
  const riskTiers = [
    {
      tier: '0 – 30 LOW RISK',
      color: 'emerald',
      bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      description: 'Healthy customer track record with high historical payment reliability. Eligible for immediate autonomous link dispatch.',
      action: 'Full Autonomous Action Allowed (< ₹50k)'
    },
    {
      tier: '31 – 60 MEDIUM RISK',
      color: 'blue',
      bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
      description: 'Minor delinquency or slight invoice amount deviation. Standard automated reminder and payment link creation.',
      action: 'Automated Recovery with Monitoring'
    },
    {
      tier: '61 – 80 HIGH RISK',
      color: 'amber',
      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      description: 'Repeated failure history or aging delinquency (> 7 days). Mandates Human-in-the-Loop review for invoices > ₹15k.',
      action: 'Human Review Recommended'
    },
    {
      tier: '81 – 100 CRITICAL RISK',
      color: 'rose',
      bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
      description: 'Severe delinquency (> 20 days) or poor payment history. Automated outreach halted to avoid customer friction.',
      action: 'Mandatory Finance Escalation'
    },
  ];

  const penaltyFactors = [
    { factor: 'Past Failure Ratio (> 35%)', penalty: '+10 to +25 pts', desc: 'Penalizes accounts with high lifetime failure rates.' },
    { factor: 'Aging Overdue Debt (> 3 days)', penalty: '+2.5 pts / day', desc: 'Linear penalty for every additional day overdue.' },
    { factor: 'Large Amount Spike (> 1.8x avg)', penalty: '+10 to +20 pts', desc: 'Flags invoices deviating substantially from historical mean.' },
    { factor: 'Repeated Gateway Retries (>= 2)', penalty: '+5.0 pts / retry', desc: 'Indicates card limit exhaustion or repeated bank declines.' },
    { factor: 'Poor Past Recovery (< 40%)', penalty: '+15 to +25 pts', desc: 'Account has low historical responsiveness to payment links.' },
    { factor: 'Reliable Past Recovery (> 80%)', penalty: '-12.0 pts credit', desc: 'Rewards customers who consistently resolve past failures.' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          Risk Scoring Engine Architecture
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Composite 0–100 Index
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Multidimensional risk evaluation engine evaluating velocity, amount spikes, and recovery historical yields.
        </p>
      </div>

      {/* 4 Risk Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {riskTiers.map((tier, idx) => (
          <div key={idx} className={`rounded-2xl border p-5 bg-slate-900/80 backdrop-blur-md flex flex-col justify-between ${tier.bg}`}>
            <div>
              <span className="text-xs font-bold font-mono tracking-wider">{tier.tier}</span>
              <p className="mt-3 text-xs text-slate-300 leading-relaxed">{tier.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] font-semibold">
              Policy: {tier.action}
            </div>
          </div>
        ))}
      </div>

      {/* Penalty Factors Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
        <div className="border-b border-slate-800 pb-4 mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="h-4 w-4 text-indigo-400" />
            Risk Factor Evaluation Weights
          </h3>
          <p className="text-xs text-slate-400">Deterministic diagnostic penalties applied to calculate risk index</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {penaltyFactors.map((pf, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{pf.factor}</span>
                <span className="font-mono text-xs font-extrabold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {pf.penalty}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">{pf.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
