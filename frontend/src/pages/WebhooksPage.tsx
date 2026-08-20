import React, { useState, useEffect } from 'react';
import { Webhook, RefreshCw, CheckCircle2, RotateCw, Code2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { WebhookLog } from '../types';
import { api } from '../services/api';

export const WebhooksPage: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookLog[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedWebhook, setSelectedWebhook] = useState<WebhookLog | null>(null);
  const [replaying, setReplaying] = useState<boolean>(false);
  const [replaySuccessMsg, setReplaySuccessMsg] = useState<string | null>(null);

  const fetchWebhooks = async () => {
    setLoading(true);
    try {
      const res = await api.getWebhookLogs(page);
      setWebhooks(res.webhooks || []);
      setTotal(res.total || 0);
      if (res.webhooks && res.webhooks.length > 0 && !selectedWebhook) {
        setSelectedWebhook(res.webhooks[0]);
      }
    } catch (e) {
      console.error('Failed to load webhooks:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWebhooks();
  }, [page]);

  const handleReplay = async (eventId: string) => {
    setReplaying(true);
    try {
      const res = await api.replayWebhook(eventId);
      setReplaySuccessMsg(`Webhook ${eventId} replayed: ${res.message}`);
      setTimeout(() => setReplaySuccessMsg(null), 5000);
      await fetchWebhooks();
    } catch (e: any) {
      alert(e.message || 'Replay failed');
    } finally {
      setReplaying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Signed Webhook Inspector & Dispatcher
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              HMAC-SHA256 Verified
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Endpoint: <code className="font-mono text-indigo-400">POST /api/webhooks/razorpay</code> • Strict idempotency guard
          </p>
        </div>

        <button
          onClick={fetchWebhooks}
          className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Events</span>
        </button>
      </div>

      {replaySuccessMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-300 animate-fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{replaySuccessMsg}</span>
        </div>
      )}

      {/* Grid: Events List & Payload Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Col: Webhooks List */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-md">
          <div className="border-b border-slate-800 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Received Event Deliveries</h3>
          </div>

          <div className="divide-y divide-slate-800/60 max-h-[500px] overflow-y-auto scrollbar-thin">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-400">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent mx-auto mb-2" />
                Loading webhook events...
              </div>
            ) : webhooks.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">No webhooks recorded.</div>
            ) : (
              webhooks.map((w) => (
                <div
                  key={w.id}
                  onClick={() => setSelectedWebhook(w)}
                  className={`p-4 cursor-pointer transition-colors flex items-center justify-between ${
                    selectedWebhook?.id === w.id ? 'bg-indigo-950/40 border-l-2 border-indigo-500' : 'hover:bg-slate-800/30'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-white">{w.event_type}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                        HMAC OK
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-slate-400">{w.event_id}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] font-semibold text-cyan-400 block">{w.status}</span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(w.received_at).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Col: Payload Inspector & Replay */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-indigo-400" />
                  Webhook Payload & Diagnostics
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedWebhook ? `Event ID: ${selectedWebhook.event_id}` : 'Select an event to inspect'}
                </p>
              </div>

              {selectedWebhook && (
                <button
                  onClick={() => handleReplay(selectedWebhook.event_id)}
                  disabled={replaying}
                  className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 shadow-md"
                >
                  <RotateCw className={`h-3.5 w-3.5 ${replaying ? 'animate-spin' : ''}`} />
                  <span>Replay Event</span>
                </button>
              )}
            </div>

            {selectedWebhook ? (
              <pre className="font-mono text-[11px] text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-800 max-h-96 overflow-y-auto scrollbar-thin">
                {JSON.stringify(selectedWebhook.payload, null, 2)}
              </pre>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500">
                Select a webhook event from the left list to inspect its signed payload.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
