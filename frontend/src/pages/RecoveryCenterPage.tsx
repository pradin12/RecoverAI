import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Sparkles,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Eye,
  Zap,
  ArrowRight
} from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { RiskGauge } from '../components/common/RiskGauge';
import { ApprovalModal } from '../components/common/ApprovalModal';
import { RecoveryCase } from '../types';
import { api } from '../services/api';

interface RecoveryCenterPageProps {
  onSelectCase: (caseId: string) => void;
}

export const RecoveryCenterPage: React.FC<RecoveryCenterPageProps> = ({ onSelectCase }) => {
  const [cases, setCases] = useState<RecoveryCase[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<string>('desc');

  // Human approval modal
  const [selectedApprovalCase, setSelectedApprovalCase] = useState<RecoveryCase | null>(null);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const res = await api.getRecoveryCases({
        status: statusFilter,
        risk_priority: priorityFilter,
        search: searchQuery,
        page,
        page_size: 5,
      });
      setCases(res.cases || []);
      setTotal(res.total || 0);
    } catch (e) {
      console.error('Failed to load recovery cases:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [statusFilter, priorityFilter, page, sortBy, sortOrder]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCases();
  };

  const handleApprove = async (caseId: string, notes?: string, modifiedAction?: string) => {
    await api.approveCase(caseId, notes, modifiedAction);
    await fetchCases();
  };

  const handleReject = async (caseId: string, notes?: string) => {
    await api.rejectCase(caseId, notes);
    await fetchCases();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Recovery Center
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {total} Total Cases
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Monitor, prioritize, and trigger autonomous AI recovery for failed payments.
          </p>
        </div>

        <button
          onClick={fetchCases}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Cases</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search */}
        <form onSubmit={handleSearch} className="lg:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Case ID, Customer Name, Email..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </form>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="DETECTED">Detected</option>
            <option value="PENDING_APPROVAL">Pending Human Approval</option>
            <option value="ACTION_TAKEN">Action Taken</option>
            <option value="RECOVERED">Recovered</option>
            <option value="ESCALATED">Escalated</option>
          </select>
        </div>

        {/* Priority Filter */}
        <div>
          <select
            value={priorityFilter}
            onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="ALL">All Risk Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>
        </div>

        {/* Sort Filter */}
        <div>
          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [sb, so] = e.target.value.split('-');
              setSortBy(sb);
              setSortOrder(so);
            }}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="created_at-desc">Newest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="recovery_probability-desc">Highest Probability</option>
            <option value="days_overdue-desc">Most Days Overdue</option>
          </select>
        </div>
      </div>

      {/* Cases Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Case ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">ML Probability</th>
                <th className="px-4 py-3.5">Risk Score</th>
                <th className="px-4 py-3.5">Days Overdue</th>
                <th className="px-4 py-3.5">AI Recommended Action</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                      <span>Loading recovery cases...</span>
                    </div>
                  </td>
                </tr>
              ) : cases.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No recovery cases matched your filter criteria.
                  </td>
                </tr>
              ) : (
                cases.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => onSelectCase(c.case_id || c.id)}
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-400">
                      {c.case_id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white truncate max-w-[160px]">{c.customer_name}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[160px]">{c.customer_email}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-white whitespace-nowrap">
                      ₹{c.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-400">
                          {Math.round(c.recovery_probability * 100)}%
                        </span>
                        <div className="h-1.5 w-12 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
                          <div
                            className="h-full bg-emerald-400 rounded-full"
                            style={{ width: `${c.recovery_probability * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        c.risk_score <= 30 ? 'bg-emerald-500/10 text-emerald-400' :
                        c.risk_score <= 60 ? 'bg-blue-500/10 text-blue-400' :
                        c.risk_score <= 80 ? 'bg-amber-500/10 text-amber-400' :
                        'bg-rose-500/10 text-rose-400'
                      }`}>
                        {c.risk_score}/100
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {c.days_overdue} day{c.days_overdue > 1 ? 's' : ''}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] font-semibold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                        {c.recommended_action?.replace(/_/g, ' ') || 'CREATE PAYMENT LINK'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        {c.status === 'PENDING_APPROVAL' ? (
                          <button
                            onClick={() => setSelectedApprovalCase(c)}
                            className="flex items-center gap-1 rounded bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/30"
                          >
                            <ShieldAlert className="h-3 w-3" />
                            <span>Review</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onSelectCase(c.case_id || c.id)}
                            className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800"
                            title="View Case Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>
            Showing {total === 0 ? 0 : (page - 1) * 5 + 1} to {Math.min(total, page * 5)} of {total} cases
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="rounded border border-slate-800 bg-slate-950 px-3 py-1 text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            <span className="font-semibold text-white px-2">Page {page} of {Math.max(1, Math.ceil(total / 5))}</span>
            <button
              disabled={page * 5 >= total}
              onClick={() => setPage(page + 1)}
              className="rounded border border-slate-800 bg-slate-950 px-3 py-1 text-slate-300 hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Human Approval Modal */}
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
