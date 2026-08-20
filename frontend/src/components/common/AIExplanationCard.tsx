import React from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, ArrowUpRight, ArrowDownRight, ShieldCheck } from 'lucide-react';
import { AIExplanation } from '../../types';

interface AIExplanationCardProps {
  explanation?: AIExplanation;
  recoveryProbability?: number;
  priority?: string;
}

export const AIExplanationCard: React.FC<AIExplanationCardProps> = ({
  explanation,
  recoveryProbability = 0.86,
  priority = 'HIGH',
}) => {
  if (!explanation) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-indigo-400">
          <Sparkles className="h-5 w-5" />
          <h3 className="font-semibold text-white">AI Model Explainability</h3>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          ML feature attribution engine calculates transparent recovery weights for every invoice.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-indigo-500/20 bg-slate-900/80 p-6 backdrop-blur-md shadow-lg shadow-indigo-500/5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Explainable AI Intelligence
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Gradient Boosting Model
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Confidence: {Math.round((explanation.model_confidence || recoveryProbability) * 100)}% | Priority: {priority}
            </p>
          </div>
        </div>
      </div>

      {/* Summary Box */}
      <div className="mt-4 rounded-lg bg-indigo-950/30 border border-indigo-900/40 p-3.5 text-xs text-slate-200 leading-relaxed">
        {explanation.summary}
      </div>

      {/* Why is this high priority bullet points */}
      {explanation.why_priority && explanation.why_priority.length > 0 && (
        <div className="mt-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Why did the model produce this score?
          </h4>
          <ul className="mt-2.5 space-y-2">
            {explanation.why_priority.map((point, index) => (
              <li key={index} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Key Drivers Table / Grid */}
      {explanation.key_drivers && explanation.key_drivers.length > 0 && (
        <div className="mt-5 border-t border-slate-800 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Feature Attribution Factors
          </h4>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
            {explanation.key_drivers.map((driver, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-800 bg-slate-950/40 p-3 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400">{driver.factor}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                      driver.impact === 'POSITIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : driver.impact === 'NEGATIVE'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-slate-700/50 text-slate-300'
                    }`}
                  >
                    {driver.impact === 'POSITIVE' ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : driver.impact === 'NEGATIVE' ? (
                      <ArrowDownRight className="h-3 w-3" />
                    ) : null}
                    {driver.value}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-slate-400 leading-snug">
                  {driver.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Strategy Footnote */}
      {explanation.recommended_strategy && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-950/20 border border-emerald-500/20 p-3 text-xs text-emerald-300">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            <strong>Recommended Autonomous Strategy:</strong> {explanation.recommended_strategy}
          </span>
        </div>
      )}
    </div>
  );
};
