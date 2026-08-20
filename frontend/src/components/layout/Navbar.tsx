import React from 'react';
import { PlayCircle, Shield, LogOut, User as UserIcon, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenSimulation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSimulation }) => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0B0F19]/90 backdrop-blur-md px-6 flex items-center justify-between z-10">
      {/* Left: Mode Badge & Quick Status */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Razorpay Test Mode / Demo Sandbox</span>
        </div>

        <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span>Real-time ML Model: <strong>Gradient Boosting (94.3% Acc)</strong></span>
        </span>
      </div>

      {/* Right: Quick Simulation Button & User Account */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSimulation}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:from-indigo-500 hover:to-emerald-500 transition-all duration-200"
        >
          <PlayCircle className="h-4 w-4" />
          <span>Interactive Simulator</span>
        </button>

        {/* User Badge */}
        {user && (
          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 text-indigo-400 font-semibold text-xs">
              {user.full_name.charAt(0)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-none">{user.full_name}</p>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
