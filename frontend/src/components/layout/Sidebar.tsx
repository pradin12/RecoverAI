import React from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Bot,
  BarChart3,
  CreditCard,
  Link as LinkIcon,
  Users,
  BrainCircuit,
  Sliders,
  Webhook,
  FileSpreadsheet,
  PlayCircle,
  Settings,
  Flame
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  pendingApprovalsCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  pendingApprovalsCount = 0,
}) => {
  const menuSections = [
    {
      title: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'RECOVERY',
      items: [
        { id: 'recovery_center', label: 'Recovery Center', icon: ShieldCheck, badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount}` : undefined },
        { id: 'ai_agent', label: 'AI Agent Console', icon: Bot },
        { id: 'analytics', label: 'Recovery Analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'PAYMENTS',
      items: [
        { id: 'transactions', label: 'Transactions', icon: CreditCard },
        { id: 'payment_links', label: 'Payment Links', icon: LinkIcon },
      ],
    },
    {
      title: 'INTELLIGENCE',
      items: [
        { id: 'customers', label: 'Customers 360', icon: Users },
        { id: 'ml_predictions', label: 'ML Model Insights', icon: BrainCircuit },
        { id: 'risk_analysis', label: 'Risk Engine', icon: Sliders },
        { id: 'agent_logs', label: 'AI Decision Logs', icon: FileSpreadsheet },
      ],
    },
    {
      title: 'DEVELOPER & DEMO',
      items: [
        { id: 'simulation', label: 'Demo Simulator', icon: PlayCircle, highlight: true },
        { id: 'webhooks', label: 'Webhooks Inspector', icon: Webhook },
        { id: 'audit_logs', label: 'Audit Trail', icon: Flame },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        { id: 'settings', label: 'Settings & Rules', icon: Settings },
      ],
    },
  ];

  return (
    <aside className="w-64 shrink-0 border-r border-slate-800 bg-[#080C14] flex flex-col justify-between select-none">
      {/* Brand Header */}
      <div>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 text-white font-black shadow-lg shadow-indigo-500/20">
            R
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-tight text-white">
                Recover<span className="text-indigo-400">AI</span>
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                PROD
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Autonomous Recovery</p>
          </div>
        </div>

        {/* Live Agent Status Widget */}
        <div className="mx-4 my-3 rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-white">AI Agent Active</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400 truncate">
            Monitoring Razorpay test events...
          </p>
        </div>

        {/* Navigation Menu */}
        <div className="px-3 py-2 space-y-5 overflow-y-auto max-h-[calc(100vh-210px)] scrollbar-thin">
          {menuSections.map((section, idx) => (
            <div key={idx}>
              <span className="px-3 text-[10px] font-bold tracking-wider text-slate-400">
                {section.title}
              </span>
              <div className="mt-1 space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/20'
                          : item.highlight
                          ? 'text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`h-4 w-4 ${isActive ? 'text-white' : item.highlight ? 'text-emerald-400' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-rose-500 text-white animate-pulse">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Razorpay AI Intern</span>
        <span className="font-mono text-[10px] text-slate-400">v1.0.0</span>
      </div>
    </aside>
  );
};
