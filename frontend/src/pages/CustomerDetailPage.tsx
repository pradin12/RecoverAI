import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, DollarSign, ShieldCheck, Clock, CheckCircle2, AlertTriangle, CreditCard } from 'lucide-react';
import { Customer } from '../types';
import { api } from '../services/api';

interface CustomerDetailPageProps {
  customerId: string;
  onBack: () => void;
}

export const CustomerDetailPage: React.FC<CustomerDetailPageProps> = ({ customerId, onBack }) => {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchCustomer = async () => {
      setLoading(true);
      try {
        const res = await api.getCustomerDetail(customerId);
        setCustomer(res);
      } catch (e) {
        console.error('Failed to load customer:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [customerId]);

  if (loading || !customer) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-xs text-slate-400">Loading Customer Profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-5">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-white">{customer.name}</h1>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
              {customer.segment}
            </span>
          </div>
          <p className="text-xs text-slate-400">{customer.customer_id} • {customer.email}</p>
        </div>
      </div>

      {/* 20. Customer Lifetime & Recovery Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Customer Lifetime Value</span>
          <p className="mt-1 text-xl font-bold text-emerald-400">₹{customer.clv.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Historical Recovery Rate</span>
          <p className="mt-1 text-xl font-bold text-white">{Math.round(customer.previous_recovery_rate * 100)}%</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg Days to Pay</span>
          <p className="mt-1 text-xl font-bold text-indigo-400">{customer.average_payment_delay_days} Days</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Payment Reliability</span>
          <p className="mt-1 text-xl font-bold text-white">
            {customer.successful_payments}/{customer.total_payments} Succ
          </p>
        </div>
      </div>

      {/* 20. Customer Timeline of Events */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 backdrop-blur-md">
        <div className="border-b border-slate-800 pb-4 mb-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-indigo-400" />
            Customer Activity Timeline
          </h3>
          <p className="text-xs text-slate-400">Order, payment, failure, and recovery touchpoints</p>
        </div>

        {customer.timeline && customer.timeline.length > 0 ? (
          <div className="space-y-4">
            {customer.timeline.map((event, idx) => (
              <div key={idx} className="flex items-start gap-3.5 relative">
                {idx < customer.timeline!.length - 1 && (
                  <div className="absolute left-4 top-8 -bottom-4 w-0.5 bg-slate-800" />
                )}
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-950 border border-slate-800 text-indigo-400 z-10">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div className="flex-1 rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{event.title}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-400">
            No recent payment failures recorded for this customer account.
          </div>
        )}
      </div>
    </div>
  );
};
