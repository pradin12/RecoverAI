import React, { useState } from 'react';
import {
  PlayCircle,
  Sparkles,
  ShieldAlert,
  Link2,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Zap,
  Bot,
  Webhook,
  ExternalLink,
  ShieldCheck,
  Code2,
  ChevronDown,
  ChevronUp,
  Clock
} from 'lucide-react';
import { api } from '../services/api';

interface SimulationPageProps {
  onSelectCase: (caseId: string) => void;
  onNavigateTab: (tab: string) => void;
}

export const SimulationPage: React.FC<SimulationPageProps> = ({ onSelectCase, onNavigateTab }) => {
  const [runningScenario, setRunningScenario] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<any | null>(null);
  const [resetting, setResetting] = useState<boolean>(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [showRawJson, setShowRawJson] = useState<boolean>(false);

  const scenarios = [
    {
      id: 'SCENARIO_1_FAILURE_DETECT',
      number: 'Scenario 1',
      title: 'Standard Payment Failure',
      subtitle: 'Detect → Predict → Analyze → Recommend',
      description: 'Simulates a standard UPI payment failure (₹4,200). The agent automatically evaluates customer payment history and chooses the optimal recovery path.',
      badge: 'Autonomous Flow',
      badgeColor: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      icon: Bot,
    },
    {
      id: 'SCENARIO_2_HIGH_VALUE_REVIEW',
      number: 'Scenario 2',
      title: 'High-Value Payment Failure (₹75,000)',
      subtitle: 'Safety Guardrail & Human Approval',
      description: 'Simulates a large B2B invoice failure. Exceeds the autonomous threshold, triggering mandatory Human-in-the-Loop review before dispatching actions.',
      badge: 'Human Governance',
      badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      icon: ShieldAlert,
    },
    {
      id: 'SCENARIO_3_AUTO_PAYMENT_LINK',
      number: 'Scenario 3',
      title: 'High Recovery Probability (86%)',
      subtitle: 'Razorpay Payment Link Generation',
      description: 'Customer with excellent historical track record fails invoice. Agent scores 86% probability and creates a Razorpay Test Mode Payment Link with short URL.',
      badge: 'Razorpay Test Link',
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      icon: Link2,
    },
    {
      id: 'SCENARIO_4_PAYMENT_RECOVERED',
      number: 'Scenario 4',
      title: 'Webhook Settlement Simulation',
      subtitle: 'payment_link.paid → Fund Settlement',
      description: 'Simulates customer completing payment via link. Verified signed Razorpay webhook updates recovery case to RECOVERED and increments revenue KPIs.',
      badge: 'Webhook Sync',
      badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      icon: Webhook,
    },
  ];

  const handleRun = async (scId: string) => {
    setRunningScenario(scId);
    setLastResult(null);
    setShowRawJson(false);
    try {
      const res = await api.triggerSimulation(scId);
      setLastResult(res);
    } catch (e: any) {
      alert(e.message || 'Simulation error');
    } finally {
      setRunningScenario(null);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Reset all demo recovery cases and transactions to default seed state?')) return;
    setResetting(true);
    setResetMessage(null);
    try {
      const res = await api.resetDemoData();
      setResetMessage(res.message || 'Data reseeded successfully!');
      setLastResult(null);
      setTimeout(() => setResetMessage(null), 4000);
    } catch (e: any) {
      alert(e.message || 'Reset failed');
    } finally {
      setResetting(false);
    }
  };

  const decision = lastResult?.details?.decision || {};
  const timeline = lastResult?.details?.timeline || [];
  const paymentLinkUrl = lastResult?.details?.payment_link_url || decision?.suggested_tool_params?.short_url;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Interactive Scenario Simulation Arena
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Demo Suite
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Demonstrate the complete payment recovery lifecycle live during interviews with 1-click end-to-end scenarios.
          </p>
        </div>

        <button
          onClick={handleResetData}
          disabled={resetting}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${resetting ? 'animate-spin' : ''}`} />
          <span>{resetting ? 'Reseeding...' : 'Reset Demo Data'}</span>
        </button>
      </div>

      {resetMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-300">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{resetMessage}</span>
        </div>
      )}

      {/* 4 Scenario Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {scenarios.map((sc) => {
          const Icon = sc.icon;
          const isCurrentRunning = runningScenario === sc.id;
          return (
            <div
              key={sc.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md flex flex-col justify-between hover:border-slate-700 transition-all shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-slate-400 uppercase">
                    {sc.number}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${sc.badgeColor}`}>
                    {sc.badge}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 border border-slate-800 text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{sc.title}</h3>
                    <p className="text-[11px] font-semibold text-indigo-400">{sc.subtitle}</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {sc.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <button
                  onClick={() => handleRun(sc.id)}
                  disabled={runningScenario !== null}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-40 transition-all"
                >
                  <PlayCircle className={`h-4 w-4 ${isCurrentRunning ? 'animate-spin' : ''}`} />
                  <span>{isCurrentRunning ? 'Simulating...' : 'Run Scenario'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Visual Result Section */}
      {lastResult && (
        <div className="rounded-2xl border border-indigo-500/30 bg-slate-950 p-6 shadow-2xl animate-fade-in space-y-5">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-white">Scenario Execution Successful</h3>
                <p className="text-xs text-slate-400">{lastResult.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {lastResult.case_id && (
                <button
                  onClick={() => onSelectCase(lastResult.case_id)}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500 shadow-md transition-all"
                >
                  <span>Inspect Case {lastResult.case_id}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                onClick={() => onNavigateTab('recovery_center')}
                className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all"
              >
                Recovery Center →
              </button>
            </div>
          </div>

          {/* Outcome Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Case Identifier</span>
              <p className="text-sm font-mono font-bold text-indigo-400">{lastResult.case_id || 'N/A'}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Action Selected</span>
              <p className="text-xs font-bold text-white uppercase">{decision.decision || lastResult.status || 'PROCESSED'}</p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Confidence</span>
              <p className="text-sm font-bold text-emerald-400">
                {decision.confidence ? `${Math.round(decision.confidence * 100)}%` : '95%'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Safety Governance</span>
              <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded ${
                decision.requires_human_approval
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                {decision.requires_human_approval ? 'Approval Required' : 'Auto-Executed'}
              </span>
            </div>
          </div>

          {/* AI Reasoning Summary */}
          {decision.reason && (
            <div className="rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs">
                <Sparkles className="h-4 w-4" />
                <span>AI Decision Engine Reasoning</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed pl-5">
                "{decision.reason}"
              </p>
            </div>
          )}

          {/* Generated Payment Link Badge if available */}
          {paymentLinkUrl && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <Link2 className="h-4 w-4 shrink-0" />
                <div>
                  <span className="text-xs font-bold text-white block">Razorpay Payment Link Generated</span>
                  <span className="font-mono text-xs text-emerald-300">{paymentLinkUrl}</span>
                </div>
              </div>
              <a
                href={paymentLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg shadow-md transition-all self-start sm:self-auto"
              >
                <span>Open Razorpay Checkout</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          {/* Execution Flow Timeline */}
          {timeline.length > 0 && (
            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-indigo-400" />
                <span>Autonomous Execution Step Sequence</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {timeline.map((step: any, idx: number) => (
                  <div key={idx} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-900">
                        {step.stage}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{step.timestamp}</span>
                    </div>
                    <p className="text-xs font-bold text-white truncate">{step.title}</p>
                    <p className="text-[11px] text-slate-300 line-clamp-2">{step.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Raw JSON Inspector for Technical Review */}
          <div className="border-t border-slate-800/80 pt-3">
            <button
              onClick={() => setShowRawJson(!showRawJson)}
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              <Code2 className="h-3.5 w-3.5 text-indigo-400" />
              <span>{showRawJson ? 'Hide Technical JSON Payload' : 'View Technical JSON Payload'}</span>
              {showRawJson ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {showRawJson && (
              <pre className="mt-3 font-mono text-[11px] text-slate-300 bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 max-h-60 overflow-y-auto scrollbar-thin animate-fade-in">
                {JSON.stringify(lastResult.details || lastResult, null, 2)}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
