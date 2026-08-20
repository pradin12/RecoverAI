import React, { useState } from 'react';
import { ShieldAlert, Check, X, Edit3 } from 'lucide-react';
import { RecoveryCase } from '../../types';

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseItem: RecoveryCase | null;
  onApprove: (caseId: string, notes?: string, modifiedAction?: string) => Promise<void>;
  onReject: (caseId: string, notes?: string) => Promise<void>;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  isOpen,
  onClose,
  caseItem,
  onApprove,
  onReject,
}) => {
  const [notes, setNotes] = useState('');
  const [actionChoice, setActionChoice] = useState<string>('CREATE_PAYMENT_LINK');
  const [isModifying, setIsModifying] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !caseItem) return null;

  const handleApprove = async () => {
    setSubmitting(true);
    try {
      await onApprove(caseItem.case_id || caseItem.id, notes, isModifying ? actionChoice : undefined);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleReject = async () => {
    setSubmitting(true);
    try {
      await onReject(caseItem.case_id || caseItem.id, notes);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Human-in-the-Loop Approval</h3>
            <p className="text-xs text-slate-400">
              Case {caseItem.case_id} — {caseItem.customer_name}
            </p>
          </div>
        </div>

        {/* Case Summary */}
        <div className="mt-4 rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-2.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Invoice Amount:</span>
            <span className="font-bold text-white">₹{caseItem.amount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">ML Recovery Probability:</span>
            <span className="font-bold text-emerald-400">
              {Math.round(caseItem.recovery_probability * 100)}%
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Risk Score:</span>
            <span className="font-bold text-amber-400">{caseItem.risk_score}/100</span>
          </div>
          <div className="flex justify-between text-xs border-t border-slate-800/80 pt-2">
            <span className="text-slate-400">AI Recommended Action:</span>
            <span className="font-semibold text-indigo-400">
              {caseItem.recommended_action?.replace(/_/g, ' ') || 'CREATE PAYMENT LINK'}
            </span>
          </div>
        </div>

        {/* Action Modification Toggle */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-300">Action to Authorize</label>
            <button
              type="button"
              onClick={() => setIsModifying(!isModifying)}
              className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
            >
              <Edit3 className="h-3 w-3" />
              {isModifying ? 'Use Recommended' : 'Modify Action'}
            </button>
          </div>

          {isModifying ? (
            <select
              value={actionChoice}
              onChange={(e) => setActionChoice(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="CREATE_PAYMENT_LINK">Create Razorpay Payment Link</option>
              <option value="SEND_REMINDER">Send Automated Reminder</option>
              <option value="RETRY_PAYMENT">Retry Payment Gateway</option>
              <option value="ESCALATE_TO_HUMAN">Escalate to Manual Collection</option>
            </select>
          ) : (
            <div className="mt-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-3 py-2 text-xs text-indigo-300 font-medium">
              Execute: {caseItem.recommended_action?.replace(/_/g, ' ') || 'CREATE PAYMENT LINK'}
            </div>
          )}
        </div>

        {/* Reviewer Notes */}
        <div className="mt-4">
          <label className="text-xs font-semibold text-slate-300">Approval / Rejection Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add justification or specific instructions..."
            rows={2}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleReject}
            disabled={submitting}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
          >
            <X className="h-3.5 w-3.5" />
            Reject Action
          </button>
          <button
            type="button"
            onClick={handleApprove}
            disabled={submitting}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 shadow-lg shadow-emerald-600/20"
          >
            <Check className="h-3.5 w-3.5" />
            Approve & Execute
          </button>
        </div>
      </div>
    </div>
  );
};
