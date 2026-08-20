import React, { useState, useEffect } from 'react';
import {
  Bot,
  Sparkles,
  ShieldAlert,
  PlayCircle,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
  Code2,
  Cpu,
  Layers,
  FileCheck
} from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { ApprovalModal } from '../components/common/ApprovalModal';
import { RecoveryCase } from '../types';
import { api } from '../services/api';

interface AIAgentPageProps {
  onSelectCase: (caseId: string) => void;
}

export const AIAgentPage: React.FC<AIAgentPageProps> = ({ onSelectCase }) => {
  const [agentStatus, setAgentStatus] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [currentRunningCase, setCurrentRunningCase] = useState<string>('');
  const [decisionOutput, setDecisionOutput] = useState<any>(null);
  const [pendingCases, setPendingCases] = useState<RecoveryCase[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);

  // Approval modal
  const [selectedApprovalCase, setSelectedApprovalCase] = useState<RecoveryCase | null>(null);

  const fetchStatusAndQueue = async () => {
    try {
      const [statusRes, casesRes] = await Promise.all([
        api.getAgentStatus(),
        api.getRecoveryCases({ status: 'PENDING_APPROVAL', page_size: 10 }),
      ]);
      setAgentStatus(statusRes);
      setPendingCases(casesRes.cases || []);
    } catch (e) {
      console.error('Failed to load agent status:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatusAndQueue();
  }, []);

  const handleRunAgent = async (caseId?: string) => {
    setRunning(true);
    setTimeline([]);
    setDecisionOutput(null);
    try {
      const res = await api.runAgentCycle(caseId);
      setTimeline(res.timeline || []);
      setDecisionOutput(res.decision);
      setCurrentRunningCase(res.case_id);
      await fetchStatusAndQueue();
    } catch (e: any) {
      alert(e.message || 'Agent execution failed');
    } finally {
      setRunning(false);
    }
  };

  const handleApprove = async (caseId: string, notes?: string, modifiedAction?: string) => {
    await api.approveCase(caseId, notes, modifiedAction);
    await fetchStatusAndQueue();
  };

  const handleReject = async (caseId: string, notes?: string) => {
    await api.rejectCase(caseId, notes);
    await fetchStatusAndQueue();
  };

  const availableTools = [
    { name: 'get_customer_history()', desc: 'Queries customer lifetime value, success ratio, risk scores.' },
    { name: 'get_transaction_details()', desc: 'Extracts gateway error codes, retry count, failure reason.' },
    { name: 'calculate_recovery_probability()', desc: 'Invokes trained Gradient Boosting ML inference pipeline.' },
    { name: 'calculate_risk_score()', desc: 'Evaluates customer overdue delay, amount deviation, risk index.' },
    { name: 'create_payment_link()', desc: 'Generates Razorpay Test Mode Payment Link with short URL.' },
    { name: 'generate_reminder()', desc: 'Dispatches automated SMS/Email payment reminder notification.' },
    { name: 'escalate_case()', desc: 'Routes high-risk or high-value cases to Human Approval queue.' },
    { name: 'record_agent_action()', desc: 'Persists decision, tool params, and result into immutable audit log.' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            AI Recovery Agent Console
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Autonomous Active
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Agentic execution engine implementing Detect → Analyze → Predict → Decide → Act → Verify → Learn.
          </p>
        </div>

        <button
          onClick={() => handleRunAgent()}
          disabled={running}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-emerald-500 transition-all self-start sm:self-auto"
        >
          <PlayCircle className={`h-4 w-4 ${running ? 'animate-spin' : ''}`} />
          <span>{running ? 'Executing Recovery Cycle...' : 'Run Autonomous Cycle'}</span>
        </button>
      </div>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center gap-2 text-indigo-400 mb-1">
            <Bot className="h-4 w-4" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Provider & Model</span>
          </div>
          <p className="text-sm font-bold text-white">
            {agentStatus?.llm_provider || 'OPENAI'} • {agentStatus?.model || 'gpt-4o-mini'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center gap-2 text-emerald-400 mb-1">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Auto-Action Threshold</span>
          </div>
          <p className="text-sm font-bold text-white">
            &lt; ₹{agentStatus?.auto_action_limit_inr?.toLocaleString() || '5,000'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center gap-2 text-amber-400 mb-1">
            <ShieldAlert className="h-4 w-4" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Mandatory Approval</span>
          </div>
          <p className="text-sm font-bold text-white">
            &gt; ₹{agentStatus?.human_approval_threshold_inr?.toLocaleString() || '50,000'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="flex items-center gap-2 text-rose-400 mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Pending Approvals</span>
          </div>
          <p className="text-sm font-bold text-amber-400">
            {pendingCases.length} Cases Awaiting Review
          </p>
        </div>
      </div>

      {/* Main Agent Activity & Decision Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: 9. Agent Activity Timeline */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                Live Agent Execution Flow
              </h3>
              <p className="text-xs text-slate-400">
                {currentRunningCase ? `Tracing Case: ${currentRunningCase}` : '7-stage autonomous observation & action pipeline'}
              </p>
            </div>
            {running && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
                Processing Step...
              </span>
            )}
          </div>

          <div className="mt-5 space-y-4">
            {timeline.length === 0 ? (
              <div className="py-12 text-center rounded-xl border border-dashed border-slate-800 p-6">
                <Bot className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-300 font-semibold">Agent execution idle</p>
                <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                  Click "Run Autonomous Cycle" above or pick a case below to observe the real-time reasoning and tool execution sequence.
                </p>
              </div>
            ) : (
              timeline.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3.5 relative">
                  {/* Step Connector Line */}
                  {idx < timeline.length - 1 && (
                    <div className="absolute left-4 top-8 -bottom-4 w-0.5 bg-slate-800" />
                  )}

                  {/* Step Number / Icon */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono text-xs font-bold z-10">
                    {idx + 1}
                  </div>

                  {/* Step Content Card */}
                  <div className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-900">
                          {step.stage}
                        </span>
                        <span className="text-xs font-bold text-white">{step.title}</span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400">{step.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* 10. Agent Decision JSON Schema Card */}
          {decisionOutput && (
            <div className="mt-6 rounded-xl border border-indigo-500/30 bg-slate-950 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-indigo-400 flex items-center gap-1.5">
                  <Code2 className="h-3.5 w-3.5" />
                  Validated Structured Decision Output (Pydantic / Zod Guard)
                </span>
                <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Confidence: {Math.round(decisionOutput.confidence * 100)}%
                </span>
              </div>
              <pre className="font-mono text-[11px] text-slate-300 bg-slate-900/90 p-3 rounded-lg overflow-x-auto border border-slate-800">
                {JSON.stringify(decisionOutput, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Right Col: 11. Safe Predefined Tools Available */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md">
            <div className="border-b border-slate-800 pb-3 mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-emerald-400" />
                Predefined Agent Tools
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Strict function calling whitelist — zero arbitrary code execution.
              </p>
            </div>

            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
              {availableTools.map((t, idx) => (
                <div key={idx} className="rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 space-y-1">
                  <span className="font-mono text-[11px] font-bold text-emerald-400 block">{t.name}</span>
                  <p className="text-[11px] text-slate-400 leading-snug">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 12. Human-in-the-Loop Review Queue */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-400" />
              Human-in-the-Loop Pending Authorizations
            </h3>
            <p className="text-xs text-slate-400">
              High-value or high-risk cases that mandate human approval before dispatching payment links.
            </p>
          </div>
          <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
            {pendingCases.length} Pending
          </span>
        </div>

        {pendingCases.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No cases currently pending human authorization. All automated thresholds are satisfied!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingCases.map((pc) => (
              <div key={pc.id} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-indigo-400">{pc.case_id}</span>
                    <span className="text-xs font-bold text-white">₹{pc.amount.toLocaleString()}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 mt-1">{pc.customer_name}</p>
                  <p className="text-[11px] text-slate-400">{pc.failure_reason}</p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] bg-slate-900 p-2 rounded border border-slate-800">
                    <span className="text-slate-400">ML Prob: <strong className="text-emerald-400">{Math.round(pc.recovery_probability * 100)}%</strong></span>
                    <span className="text-slate-400">Risk: <strong className="text-amber-400">{pc.risk_score}/100</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => setSelectedApprovalCase(pc)}
                    className="flex-1 rounded-lg bg-amber-500 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 text-center"
                  >
                    Review & Authorize
                  </button>
                  <button
                    onClick={() => onSelectCase(pc.case_id || pc.id)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval Modal */}
      <ApprovalModal
        isOpen={!!selectedApprovalCase}
        caseItem={selectedApprovalCase}
        onClose={() => setSelectedApprovalCase(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};
