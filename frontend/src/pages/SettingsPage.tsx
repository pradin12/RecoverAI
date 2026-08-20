import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, ShieldCheck, Bot, CreditCard, Sliders, CheckCircle2, Save } from 'lucide-react';
import { SystemSettings } from '../types';
import { api } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Form states
  const [autoMax, setAutoMax] = useState<string>('5000');
  const [humanThreshold, setHumanThreshold] = useState<string>('50000');
  const [maxRetries, setMaxRetries] = useState<string>('3');
  const [reminderInterval, setReminderInterval] = useState<string>('2');
  const [agentEnabled, setAgentEnabled] = useState<boolean>(true);
  const [autoActionsEnabled, setAutoActionsEnabled] = useState<boolean>(true);
  const [llmProvider, setLlmProvider] = useState<string>('MOCK');
  const [llmModel, setLlmModel] = useState<string>('gpt-4o-mini');

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.getSettings();
        setSettings(res);
        setAutoMax(res.auto_action_max_amount?.toString() || '5000');
        setHumanThreshold(res.human_approval_threshold?.toString() || '50000');
        setMaxRetries(res.max_retry_attempts?.toString() || '3');
        setReminderInterval(res.reminder_interval_days?.toString() || '2');
        setAgentEnabled(res.agent_enabled);
        setAutoActionsEnabled(res.auto_actions_enabled);
        setLlmProvider(res.llm_provider || 'MOCK');
        setLlmModel(res.llm_model || 'gpt-4o-mini');
      } catch (e) {
        console.error('Failed to load settings:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings({
        auto_action_max_amount: parseFloat(autoMax),
        human_approval_threshold: parseFloat(humanThreshold),
        max_retry_attempts: parseInt(maxRetries),
        reminder_interval_days: parseInt(reminderInterval),
        agent_enabled: agentEnabled,
        auto_actions_enabled: autoActionsEnabled,
        llm_provider: llmProvider,
        llm_model: llmModel,
      });
      setSettings(updated);
      setSaveSuccessMsg('System governance rules updated successfully.');
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    } catch (e: any) {
      alert(e.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Loading Configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          Platform Governance & Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure Razorpay Test Mode, Agentic AI providers, autonomous limits, and human approval policies.
        </p>
      </div>

      {saveSuccessMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-300 animate-fade-in">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Payment Gateway Integration */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-bold text-sm border-b border-slate-800 pb-3">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            <span>Razorpay Integration (Test Mode / Sandbox)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-slate-400">Connection Mode</label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-semibold">{settings.razorpay_mode}</span>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Razorpay Key ID (Masked)</label>
              <div className="mt-1 font-mono rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2 text-slate-300">
                {settings.razorpay_key_id_masked}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Webhook Status</label>
              <div className="mt-1 font-mono text-emerald-400 rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2">
                ACTIVE (HMAC Verified)
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Security Policy</label>
              <p className="mt-1 text-[11px] text-slate-400 leading-snug">
                Secret keys are secured in backend environment variables and never exposed to client bundles.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: AI & LLM Provider Configuration */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-bold text-sm border-b border-slate-800 pb-3">
            <Bot className="h-4 w-4 text-indigo-400" />
            <span>AI Agent & LLM Configuration</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-slate-400">LLM Provider</label>
              <select
                value={llmProvider}
                onChange={(e) => setLlmProvider(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="MOCK">Mock Provider (Offline Deterministic Heuristics)</option>
                <option value="OPENAI">OpenAI Compatible (GPT-4o-mini)</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Model Name</label>
              <input
                type="text"
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>

            <div className="flex items-center justify-between sm:col-span-2 rounded-xl bg-slate-950 p-3.5 border border-slate-800">
              <div>
                <span className="font-semibold text-white block">Global Autonomous Recovery Agent</span>
                <span className="text-[11px] text-slate-400">Enable 24/7 background event observation and decision execution.</span>
              </div>
              <input
                type="checkbox"
                checked={agentEnabled}
                onChange={(e) => setAgentEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Recovery & Safety Guardrails */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md space-y-4">
          <div className="flex items-center gap-2 text-slate-200 font-bold text-sm border-b border-slate-800 pb-3">
            <ShieldCheck className="h-4 w-4 text-amber-400" />
            <span>Human-in-the-Loop Governance Thresholds</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-slate-400">
                Auto-Execution Limit (₹ INR)
              </label>
              <p className="text-[10px] text-slate-500 mb-1">Amounts under this limit execute automatically.</p>
              <input
                type="number"
                value={autoMax}
                onChange={(e) => setAutoMax(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">
                Mandatory Human Approval Threshold (₹ INR)
              </label>
              <p className="text-[10px] text-slate-500 mb-1">Amounts exceeding this threshold mandate manual sign-off.</p>
              <input
                type="number"
                value={humanThreshold}
                onChange={(e) => setHumanThreshold(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Maximum Automated Gateway Retries</label>
              <input
                type="number"
                value={maxRetries}
                onChange={(e) => setMaxRetries(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400">Follow-up Reminder Interval (Days)</label>
              <input
                type="number"
                value={reminderInterval}
                onChange={(e) => setReminderInterval(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </form>
    </div>
  );
};
