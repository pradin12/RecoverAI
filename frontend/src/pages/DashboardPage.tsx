import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  RotateCcw,
  Zap,
  ArrowRight,
  ShieldCheck,
  Bot
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { MetricCard } from '../components/common/MetricCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { DashboardOverview } from '../types';
import { api } from '../services/api';

interface DashboardPageProps {
  onNavigateTab: (tab: string) => void;
  onOpenSimulation: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigateTab, onOpenSimulation }) => {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);

  const fetchOverview = async () => {
    try {
      const res = await api.getDashboardOverview();
      setData(res);
    } catch (e) {
      console.error('Failed to load dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleRunAIAnalysis = async () => {
    setAnalyzing(true);
    try {
      await api.runAgentCycle();
      await fetchOverview();
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Computing live financial intelligence from database...</p>
        </div>
      </div>
    );
  }

  const kpis = data.kpis;
  const failureColors = ['#F43F5E', '#F59E0B', '#6366F1', '#3B82F6', '#10B981', '#8B5CF6'];

  return (
    <div className="space-y-6">
      {/* 31. Dashboard Visual Highlight / Hero Section */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/70 via-slate-900 to-slate-900/90 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-bold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                ● AI Agent Active — Autonomous Payment Recovery
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                Monitoring live Razorpay events
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Recover revenue before it becomes{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                lost revenue.
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300">
              RecoverAI observes failed payment transactions, predicts recovery probabilities using Gradient Boosting ML, autonomously generates Razorpay Test Mode links, and settles revenue via verified webhooks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleRunAIAnalysis}
              disabled={analyzing}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
            >
              <Sparkles className={`h-4 w-4 ${analyzing ? 'animate-spin' : ''}`} />
              <span>{analyzing ? 'Analyzing Cases...' : 'Run Autonomous AI Analysis'}</span>
            </button>
            <button
              onClick={onOpenSimulation}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all"
            >
              <Zap className="h-4 w-4 text-amber-400" />
              <span>Simulate Scenario</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Dashboard Calculated KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Revenue at Risk"
          value={`₹${(kpis.revenue_at_risk / 100000).toFixed(2)} L`}
          subtitle={`${kpis.failed_payments_count} failed payments detected`}
          icon={AlertTriangle}
          variant="rose"
          change="Needs Action"
          isPositive={false}
        />
        <MetricCard
          title="Potential Recovery"
          value={`₹${(kpis.potential_recovery / 100000).toFixed(2)} L`}
          subtitle="ML probability-weighted estimate"
          icon={Sparkles}
          variant="indigo"
          change="AI Forecast"
          isPositive={true}
        />
        <MetricCard
          title="Recovered Revenue"
          value={`₹${(kpis.recovered_revenue / 100000).toFixed(2)} L`}
          subtitle="Settled via Razorpay & Webhooks"
          icon={DollarSign}
          variant="emerald"
          change={`+${kpis.recovery_rate_pct}% Yield`}
          isPositive={true}
        />
        <MetricCard
          title="Recovery Rate"
          value={`${kpis.recovery_rate_pct}%`}
          subtitle={`${kpis.ai_actions_executed} autonomous actions taken`}
          icon={TrendingUp}
          variant="cyan"
          change="Industry Avg: 42%"
          isPositive={true}
        />
      </div>

      {/* Secondary Quick Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Active Recovery Cases</span>
          <p className="mt-1 text-xl font-bold text-white">{kpis.active_cases_count}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Completed Revenue</span>
          <p className="mt-1 text-xl font-bold text-white">₹{(kpis.total_revenue / 100000).toFixed(2)} L</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg Recovery Velocity</span>
          <p className="mt-1 text-xl font-bold text-emerald-400">{kpis.avg_recovery_time_hours} Hours</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Agent Autonomous Precision</span>
          <p className="mt-1 text-xl font-bold text-indigo-400">95.7% F1</p>
        </div>
      </div>

      {/* 5. DASHBOARD CHARTS ROW 1: Revenue Recovery Timeline & Payment Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Recovery Timeline */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Revenue Recovery Velocity</h3>
              <p className="text-xs text-slate-400">Historical trend of revenue at risk vs recovered funds</p>
            </div>
            <span className="text-xs font-semibold text-indigo-400 px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20">
              Monthly Trend
            </span>
          </div>

          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenue_chart}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F293D" />
                <XAxis dataKey="period" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px', color: '#FFFFFF', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#FFFFFF', fontWeight: 600 }}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 600 }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="revenue_at_risk" name="Revenue at Risk" stroke="#F43F5E" fillOpacity={1} fill="url(#colorRisk)" />
                <Area type="monotone" dataKey="recovered_revenue" name="Recovered Revenue" stroke="#10B981" fillOpacity={1} fill="url(#colorRec)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Failure Reasons Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md flex flex-col justify-between">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-sm font-bold text-white">Payment Failure Root Causes</h3>
            <p className="text-xs text-slate-400">Distribution of gateway & banking failure codes</p>
          </div>

          <div className="h-56 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.failure_reasons}
                  dataKey="count"
                  nameKey="reason"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {data.failure_reasons.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={failureColors[index % failureColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '12px', color: '#FFFFFF', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#FFFFFF', fontWeight: 600 }}
                  labelStyle={{ color: '#E2E8F0', fontWeight: 600 }}
                  formatter={(val: any, name: any) => [`${val} occurrences`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1 text-[11px] scrollbar-thin">
            {data.failure_reasons.map((f, i) => (
              <div key={i} className="flex items-center justify-between text-slate-300">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: failureColors[i % failureColors.length] }} />
                  <span className="truncate">{f.reason}</span>
                </div>
                <span className="font-semibold text-white ml-2">{f.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. DASHBOARD CHARTS ROW 2: Recovery Funnel & AI Action Effectiveness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recovery Funnel */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Autonomous Recovery Funnel</h3>
              <p className="text-xs text-slate-400">Step-by-step conversion from detection to verified recovery</p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {data.funnel.map((stage, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-200">{stage.stage}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400">{stage.count} cases</span>
                    <span className="font-bold text-emerald-400">₹{(stage.amount / 1000).toFixed(0)}k</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      {stage.conversion_pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(5, stage.conversion_pct))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Action Effectiveness */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white">AI Strategy Performance</h3>
              <p className="text-xs text-slate-400">Historical recovery conversion rates by executed action</p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {data.action_performance.map((act, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs font-bold text-white">
                    {act.action_type.replace(/_/g, ' ')}
                  </span>
                  <p className="text-[11px] text-slate-400">
                    {act.attempts} attempts executed • ₹{(act.recovered_amount / 1000).toFixed(0)}k recovered
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-emerald-400">
                    {act.recovery_rate_pct}%
                  </span>
                  <p className="text-[10px] text-slate-400">Recovery Rate</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-400">Want to see all active cases?</span>
            <button
              onClick={() => onNavigateTab('recovery_center')}
              className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <span>Open Recovery Center</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
