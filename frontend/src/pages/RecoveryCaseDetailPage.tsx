import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Copy,
  ExternalLink,
  CreditCard,
  User,
  Clock,
  Zap,
  Check,
  AlertCircle
} from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { RiskGauge } from '../components/common/RiskGauge';
import { AIExplanationCard } from '../components/common/AIExplanationCard';
import { ApprovalModal } from '../components/common/ApprovalModal';
import { RecoveryCaseDetail } from '../types';
import { api } from '../services/api';

interface RecoveryCaseDetailPageProps {
  caseId: string;
  onBack: () => void;
  onSelectCustomer: (customerId: string) => void;
}

export const RecoveryCaseDetailPage: React.FC<RecoveryCaseDetailPageProps> = ({
  caseId,
  onBack,
  onSelectCustomer,
}) => {
  const [caseData, setCaseData] = useState<RecoveryCaseDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [approvalModalOpen, setApprovalModalOpen] = useState<boolean>(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await api.getRecoveryCaseDetail(caseId);
      setCaseData(res);
    } catch (e) {
      console.error('Failed to load case detail:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [caseId]);

  const handleReanalyze = async () => {
    setAnalyzing(true);
    try {
      await api.analyzeCase(caseId);
      await fetchDetail();
      setActionSuccessMsg('ML prediction & explainability report refreshed.');
      setTimeout(() => setActionSuccessMsg(null), 4000);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCreatePaymentLink = async () => {
    if (!caseData) return;
    try {
      await api.createPaymentLink({
        customer_id: caseData.customer_id,
        amount: caseData.amount,
        description: `Recovery Link for ${caseData.case_id}`,
      });
      await fetchDetail();
      setActionSuccessMsg('Razorpay Test Mode Payment Link generated successfully!');
      setTimeout(() => setActionSuccessMsg(null), 4000);
    } catch (e: any) {
      alert(e.message || 'Payment link creation failed');
    }
  };

  const handleApprove = async (cId: string, notes?: string, modifiedAction?: string) => {
    await api.approveCase(cId, notes, modifiedAction);
    await fetchDetail();
    setActionSuccessMsg('Action approved and executed successfully.');
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  const handleReject = async (cId: string, notes?: string) => {
    await api.rejectCase(cId, notes);
    await fetchDetail();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading || !caseData) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Loading Case Intelligence...</p>
        </div>
      </div>
    );
  }

  const { customer, payment } = caseData;
  const mockShortUrl = `https://rzp.io/i/rec_${caseData.case_id.toLowerCase().replace('-', '')}`;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-extrabold font-mono text-white">
                {caseData.case_id}
              </h1>
              <StatusBadge status={caseData.status} size="md" />
            </div>
            <p className="text-xs text-slate-400">
              Created {new Date(caseData.created_at).toLocaleString()} • {caseData.days_overdue} days overdue
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleReanalyze}
            disabled={analyzing}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <Sparkles className={`h-3.5 w-3.5 ${analyzing ? 'animate-spin' : 'text-indigo-400'}`} />
            <span>{analyzing ? 'Re-scoring...' : 'Re-run ML Model'}</span>
          </button>

          {caseData.status === 'PENDING_APPROVAL' && (
            <button
              onClick={() => setApprovalModalOpen(true)}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-lg shadow-amber-500/20"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>Review & Authorize</span>
            </button>
          )}

          {caseData.status !== 'RECOVERED' && caseData.status !== 'ACTION_TAKEN' && (
            <button
              onClick={handleCreatePaymentLink}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Create Razorpay Link</span>
            </button>
          )}
        </div>
      </div>

      {actionSuccessMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-300 animate-fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* 3-Column Profile Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1. Customer Intelligence */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2 text-slate-300 font-bold text-xs">
              <User className="h-4 w-4 text-indigo-400" />
              <span>Customer Profile</span>
            </div>
            <button
              onClick={() => onSelectCustomer(customer.customer_id || customer.id)}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              View 360 Profile →
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Name:</span>
              <span className="font-semibold text-white">{customer.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Email:</span>
              <span className="text-slate-200">{customer.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Segment:</span>
              <span className="font-semibold uppercase text-indigo-400">{customer.segment}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Customer Lifetime Value:</span>
              <span className="font-bold text-emerald-400">₹{customer.clv.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Payment Track Record:</span>
              <span className="font-semibold text-slate-200">
                {customer.successful_payments} Successful / {customer.failed_payments} Failed
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Historical Recovery Rate:</span>
              <span className="font-bold text-emerald-400">
                {Math.round(customer.previous_recovery_rate * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* 2. Transaction Diagnostics */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-slate-300 font-bold text-xs border-b border-slate-800 pb-3">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            <span>Transaction Diagnostics</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Payment ID:</span>
              <span className="font-mono text-slate-200">{payment?.payment_id || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Invoice Amount:</span>
              <span className="text-base font-extrabold text-white">₹{caseData.amount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Payment Method:</span>
              <span className="font-semibold uppercase text-slate-200">{payment?.method || 'UPI'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Gateway Error:</span>
              <span className="font-mono text-rose-400">{payment?.error_code || 'BAD_REQUEST_ERROR'}</span>
            </div>
            <div className="flex justify-between border-t border-slate-800/80 pt-2">
              <span className="text-slate-400">Failure Reason:</span>
              <span className="font-medium text-rose-300">{payment?.failure_reason || 'Insufficient Funds'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Retry Count:</span>
              <span className="text-slate-200">{payment?.retry_count || 0} attempts</span>
            </div>
          </div>
        </div>

        {/* 3. AI Predictions & Risk */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-slate-300 font-bold text-xs border-b border-slate-800 pb-3">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <span>AI Predictive Metrics</span>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Recovery Probability</span>
              <span className="text-base font-extrabold text-emerald-400">
                {Math.round(caseData.recovery_probability * 100)}%
              </span>
            </div>

            <RiskGauge score={caseData.risk_score} />

            <div className="rounded-lg bg-slate-950/60 p-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Expected Recovery Yield:</span>
                <span className="font-bold text-white">₹{caseData.expected_recovery_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recommended Action:</span>
                <span className="font-bold text-indigo-400">
                  {caseData.recommended_action?.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 8. AI Model Explainability Card */}
      <AIExplanationCard
        explanation={caseData.ai_explanation}
        recoveryProbability={caseData.recovery_probability}
        priority={caseData.recommended_priority}
      />

      {/* 13. Razorpay Payment Link Section */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Razorpay Test Mode Payment Link
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Test Mode
              </span>
            </h3>
            <p className="text-xs text-slate-400">Direct recovery link with webhook synchronization</p>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="space-y-1 truncate max-w-full">
            <span className="text-[11px] font-semibold text-slate-400">Payment Link URL</span>
            <div className="font-mono text-xs text-indigo-400 truncate select-all">
              {mockShortUrl}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleCopy(mockShortUrl)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
            </button>
            <a
              href={mockShortUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Link</span>
            </a>
          </div>
        </div>
      </div>

      {/* Approval Modal */}
      <ApprovalModal
        isOpen={approvalModalOpen}
        caseItem={caseData}
        onClose={() => setApprovalModalOpen(false)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};
