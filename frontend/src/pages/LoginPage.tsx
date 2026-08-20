import React, { useState } from 'react';
import { Bot, Shield, ArrowRight, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, demoLogin, loading } = useAuth();
  const [email, setEmail] = useState('admin@recoverai.fintech');
  const [password, setPassword] = useState('RecoverAI@2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    }
  };

  const handleDemo = async (role: string) => {
    setError(null);
    try {
      await demoLogin(role);
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    }
  };

  return (
    <div className="min-h-screen w-screen flex bg-[#0B0F19] text-white">
      {/* Left Column: Product Showcase */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 bg-gradient-to-br from-indigo-950/40 via-slate-900 to-[#080C14] border-r border-slate-800 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white font-black shadow-xl shadow-indigo-500/30">
              R
            </div>
            <span className="text-xl font-extrabold tracking-tight">
              Recover<span className="text-indigo-400">AI</span>
            </span>
          </div>

          <div className="mt-20 max-w-lg">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-400 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Autonomous Payment Recovery Platform
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
              Recover revenue before it becomes{' '}
              <span className="bg-gradient-to-r from-indigo-400 to-emerald-400 bg-clip-text text-transparent">
                lost revenue.
              </span>
            </h1>

            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              An agentic AI fintech platform that monitors payment failures in real time, computes ML recovery probabilities, executes automated Razorpay recovery actions, and verifies fund settlement with human-in-the-loop controls.
            </p>

            {/* Feature Highlights */}
            <div className="mt-8 space-y-3.5">
              {[
                'Detect -> Analyze -> Predict -> Decide -> Act -> Verify -> Learn lifecycle',
                'Champion Gradient Boosting ML model with 94.3% accuracy & ROC-AUC 0.987',
                'Automated Razorpay Test Mode Payment Links & Signed Webhook sync',
                'Enterprise Human-in-the-Loop threshold controls & immutable audit logging',
              ].map((feat, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          Crafted for Razorpay AI Intern Project 2026
        </div>
      </div>

      {/* Right Column: Authentication Card */}
      <div className="flex flex-1 items-center justify-center p-8 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-bold tracking-tight text-white">Welcome to RecoverAI</h2>
            <p className="mt-1.5 text-xs text-slate-400">
              Sign in to your FinTech control center or use 1-Click Demo Login
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-400">
              {error}
            </div>
          )}

          {/* Quick 1-Click Demo Accounts */}
          <div className="rounded-xl border border-indigo-500/20 bg-slate-900/60 p-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
              Instant 1-Click Demo Accounts
            </span>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemo('ADMIN')}
                disabled={loading}
                className="rounded-lg border border-indigo-500/30 bg-indigo-600/20 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-600 hover:text-white transition-all text-center"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleDemo('FINANCE_MANAGER')}
                disabled={loading}
                className="rounded-lg border border-emerald-500/30 bg-emerald-600/20 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-600 hover:text-white transition-all text-center"
              >
                Finance Head
              </button>
              <button
                type="button"
                onClick={() => handleDemo('ANALYST')}
                disabled={loading}
                className="rounded-lg border border-blue-500/30 bg-blue-600/20 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-600 hover:text-white transition-all text-center"
              >
                Analyst
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <span className="relative bg-[#0B0F19] px-3 text-[11px] font-semibold text-slate-400 uppercase">
              Or sign in with password
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300">Work Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Password</label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Demo password is: RecoverAI@2026'); }} className="text-[11px] text-indigo-400 hover:underline">
                  Forgot password?
                </a>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0"
              />
              <label htmlFor="remember" className="text-xs text-slate-400 select-none">
                Remember this device for 30 days
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{loading ? 'Authenticating...' : 'Sign In to Control Center'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
