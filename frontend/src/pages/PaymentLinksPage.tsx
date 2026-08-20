import React, { useState, useEffect } from 'react';
import { Link2, Copy, ExternalLink, RefreshCw, Check, Plus, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../components/common/StatusBadge';
import { PaymentLink } from '../types';
import { api } from '../services/api';

export const PaymentLinksPage: React.FC = () => {
  const [links, setLinks] = useState<PaymentLink[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Manual create modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [amount, setAmount] = useState('5000');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await api.getPaymentLinks({ page, page_size: 5 });
      setLinks(res.payment_links || []);
      setTotal(res.total || 0);
    } catch (e) {
      console.error('Failed to load links:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, [page]);

  const handleCopy = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.createPaymentLink({
        customer_id: customerId,
        amount: parseFloat(amount),
        description,
      });
      setCreateModalOpen(false);
      await fetchLinks();
    } catch (err: any) {
      alert(err.message || 'Creation failed');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Razorpay Payment Links
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {total} Links Generated
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic friction-free checkout links generated via Razorpay Test Mode APIs.
          </p>
        </div>

        <button
          onClick={fetchLinks}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Links</span>
        </button>
      </div>

      {/* Links Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/50 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3.5">Link ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Short URL</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Created Date</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                      <span>Loading payment links...</span>
                    </div>
                  </td>
                </tr>
              ) : links.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No payment links found.
                  </td>
                </tr>
              ) : (
                links.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-indigo-400">
                      {l.link_id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white truncate max-w-[160px]">{l.customer_name}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[160px]">{l.customer_email}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-white whitespace-nowrap">
                      ₹{l.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                      {l.short_url}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.status} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                      {new Date(l.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleCopy(l.id, l.short_url)}
                          className="flex items-center gap-1 rounded bg-slate-800 border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                        >
                          {copiedId === l.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedId === l.id ? 'Copied' : 'Copy'}</span>
                        </button>
                        <a
                          href={l.short_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 rounded bg-indigo-600 text-white hover:bg-indigo-500"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-800 px-4 py-3 text-xs text-slate-400">
          <span>Showing {total === 0 ? 0 : (page - 1) * 5 + 1} to {Math.min(total, page * 5)} of {total} payment links</span>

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
