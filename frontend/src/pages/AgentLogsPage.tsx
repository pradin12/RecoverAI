import React, { useState, useEffect } from 'react';
import { Bot, RefreshCw, CheckCircle2, ShieldAlert, FileText, Code } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { AgentActionLog } from '../types';
import { api } from '../services/api';

export const AgentLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AgentActionLog[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api.getAgentActions({ action_type: actionFilter, page, page_size: 5 });
      setLogs(res.actions || []);
      setTotal(res.total || 0);
    } catch (e) {
      console.error('Failed to load agent logs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter, page]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            AI Agent Decision Audit Trail
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {total} AI Decisions
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete explainability logs tracking every autonomous decision, LLM confidence score, and tool outcome.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Action Decisions</option>
          <option value="CREATE_PAYMENT_LINK">CREATE_PAYMENT_LINK</option>
          <option value="SEND_REMINDER">SEND_REMINDER</option>
          <option value="RETRY_PAYMENT">RETRY_PAYMENT</option>
          <option value="ESCALATE_TO_HUMAN">ESCALATE_TO_HUMAN</option>
          <option value="SCHEDULE_FOLLOWUP">SCHEDULE_FOLLOWUP</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Case Code</th>
                <th className="px-4 py-3.5">Customer & Amount</th>
                <th className="px-4 py-3.5">Agent Decision</th>
                <th className="px-4 py-3.5">Confidence</th>
                <th className="px-4 py-3.5">Reasoning Rationale</th>
                <th className="px-4 py-3.5">Tool Executed</th>
                <th className="px-4 py-3.5">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                      <span>Loading decision logs...</span>
                    </div>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No action logs found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 text-slate-400 font-mono whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-indigo-400">
                      {log.case_code || log.case_id?.slice(0, 8)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-white block truncate max-w-[140px]">{log.customer_name || 'Customer'}</span>
                      <span className="text-[11px] font-bold text-emerald-400">₹{log.amount?.toLocaleString() || '0'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 whitespace-nowrap">
                        {log.action_type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-400">
                      {Math.round(log.confidence * 100)}%
                    </td>
                    <td className="px-4 py-3 text-slate-300 max-w-xs truncate" title={log.reason}>
                      {log.reason}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                      {log.tool_name || 'autonomous_executor'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={log.result || 'SUCCESS'} size="sm" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>Showing {total === 0 ? 0 : (page - 1) * 5 + 1} to {Math.min(total, page * 5)} of {total} logs</span>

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
    </div>
  );
};
