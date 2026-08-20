import React, { useState, useEffect } from 'react';
import { Search, Users, RefreshCw, Eye, ArrowRight, ShieldCheck, DollarSign } from 'lucide-react';
import { Customer } from '../types';
import { api } from '../services/api';

interface CustomersPageProps {
  onSelectCustomer: (customerId: string) => void;
}

export const CustomersPage: React.FC<CustomersPageProps> = ({ onSelectCustomer }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  const [segmentFilter, setSegmentFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomers({
        segment: segmentFilter,
        search,
        page,
        page_size: 5,
      });
      setCustomers(res.customers || []);
      setTotal(res.total || 0);
    } catch (e) {
      console.error('Failed to load customers:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [segmentFilter, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Customer Intelligence 360
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {total} Profiles
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Deep financial profiles, lifetime values, failure propensities, and recovery histories.
          </p>
        </div>

        <button
          onClick={fetchCustomers}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Profiles</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <form onSubmit={handleSearch} className="sm:col-span-2 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Customer Name, Email, ID..."
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
          />
        </form>

        <select
          value={segmentFilter}
          onChange={(e) => { setSegmentFilter(e.target.value); setPage(1); }}
          className="w-full rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Segments</option>
          <option value="enterprise">Enterprise</option>
          <option value="mid_market">Mid Market</option>
          <option value="smb">SMB</option>
          <option value="retail">Retail</option>
        </select>
      </div>

      {/* Customers Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Customer ID</th>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Segment</th>
                <th className="px-4 py-3.5">Lifetime Value (CLV)</th>
                <th className="px-4 py-3.5">Payment History</th>
                <th className="px-4 py-3.5">Recovery Rate</th>
                <th className="px-4 py-3.5">Risk Score</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                      <span>Loading customer intelligence...</span>
                    </div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => onSelectCustomer(c.customer_id || c.id)}
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-400">
                      {c.customer_id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white truncate max-w-[170px]">{c.name}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[170px]">{c.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="uppercase text-[10px] font-bold text-slate-300 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                        {c.segment}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-white whitespace-nowrap">
                      ₹{c.clv.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-300 whitespace-nowrap">
                      {c.successful_payments} Succ / {c.failed_payments} Fail
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-emerald-400">
                        {Math.round(c.previous_recovery_rate * 100)}%
                      </span>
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
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => onSelectCustomer(c.customer_id || c.id)}
                        className="text-indigo-400 hover:text-indigo-300 p-1 rounded"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>Showing {total === 0 ? 0 : (page - 1) * 5 + 1} to {Math.min(total, page * 5)} of {total} customers</span>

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
