import React, { useState, useEffect } from 'react';
import { Search, Filter, RefreshCw, CreditCard, ExternalLink, CheckCircle2, AlertCircle } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { Payment } from '../types';
import { api } from '../services/api';

export const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<Payment[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.getTransactions({
        status: statusFilter,
        method: methodFilter,
        search,
        page,
        page_size: 5,
      });
      setTransactions(res.transactions || []);
      setTotal(res.total || 0);
    } catch (e) {
      console.error('Failed to load transactions:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [statusFilter, methodFilter, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Transactions & Payments
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {total} Records
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete transaction ledger across UPI, Cards, Netbanking, and Wallets.
          </p>
        </div>

        <button
          onClick={fetchTransactions}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Ledger</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Payment ID, Customer..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILED">FAILED</option>
          <option value="PENDING">PENDING</option>
          <option value="REFUNDED">REFUNDED</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) => { setMethodFilter(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Payment Methods</option>
          <option value="upi">UPI</option>
          <option value="card">Credit / Debit Card</option>
          <option value="netbanking">Netbanking</option>
          <option value="emi">EMI</option>
          <option value="wallet">Digital Wallet</option>
        </select>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Payment ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Method</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Failure Diagnostic</th>
                <th className="px-4 py-3.5">Date & Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                      <span>Loading transactions...</span>
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-slate-200">
                      {t.payment_id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white truncate max-w-[150px]">{t.customer_name}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[150px]">{t.customer_email}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-white whitespace-nowrap">
                      ₹{t.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className="uppercase text-[11px] font-semibold text-slate-300 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                        {t.method}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} size="sm" />
                    </td>
                    <td className="px-4 py-3">
                      {t.failure_reason ? (
                        <div className="text-[11px] text-rose-300">
                          <span className="font-semibold">{t.failure_reason}</span>
                          {t.error_code && <span className="font-mono text-slate-500 block text-[10px]">{t.error_code}</span>}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                      {new Date(t.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>Showing {total === 0 ? 0 : (page - 1) * 5 + 1} to {Math.min(total, page * 5)} of {total} transactions</span>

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
