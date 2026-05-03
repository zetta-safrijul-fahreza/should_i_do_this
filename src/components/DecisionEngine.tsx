import React, { useState } from 'react';
import { Loader2, DraftingCompass, ArrowRight } from 'lucide-react';
import { analyzeDecision } from '../services/aiService';
import type { DecisionResult } from '../types';
import { BriefingCard } from './BriefingCard';

interface DecisionEngineProps {
  onTasksGenerated: (tasks: string[], sourceQuery: string) => void;
  onDropConfirmed: () => void;
}

const PROMPTS = [
  'Should I rewrite the codebase in Rust?',
  'Should I ship a mobile app version this quarter?',
  'Should I take on this side-project?',
  'Should I cancel the recurring meeting?',
];

export const DecisionEngine: React.FC<DecisionEngineProps> = ({ onTasksGenerated, onDropConfirmed }) => {
  const [query, setQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState('');

  const handleAnalyze = async () => {
    if (!query.trim()) return;
    setIsAnalyzing(true);
    setResult(null);
    setSubmittedQuery(query);
    try {
      const res = await analyzeDecision(query);
      setResult(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInitiate = () => {
    if (!result) return;
    onTasksGenerated(result.roadmap, submittedQuery);
    setResult(null);
    setQuery('');
  };

  const handleDrop = () => {
    onDropConfirmed();
    setResult(null);
    setQuery('');
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="field-card rounded-[28px] p-7 sm:p-9 relative overflow-hidden">
        {/* *************** Decorative corner cross-marks — like a printed form */}
        <CornerMark className="top-3 left-3" />
        <CornerMark className="top-3 right-3" />
        <CornerMark className="bottom-3 left-3" />
        <CornerMark className="bottom-3 right-3" />

        <div className="flex items-start gap-4 mb-6">
          <div className="shrink-0 mt-0.5 w-12 h-12 rounded-full bg-ink-900 text-parchment-100 flex items-center justify-center ring-4 ring-parchment-200/60">
            <DraftingCompass className="w-6 h-6" strokeWidth={1.6} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="caption-stamp text-ochre-600">Phase I · The Briefing</div>
            <h2 className="headline-display text-2xl sm:text-3xl font-extrabold text-ink-900 mt-0.5">
              Pose your question to the Commander.
            </h2>
          </div>
        </div>

        <div className="rule-dashed mb-6" />

        <div className="relative">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Should I…?"
            className="w-full p-5 pr-14 text-lg headline-display font-medium leading-snug bg-parchment-100/40 border border-parchment-300 rounded-2xl focus:border-ink-800 focus:bg-parchment-50 focus:ring-0 outline-none transition-colors resize-none h-36 text-ink-900 placeholder-ink-400/70"
          />
          <span className="absolute top-4 right-5 caption-stamp text-ink-400 select-none pointer-events-none">
            {query.length}
          </span>
        </div>

        {!query && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="caption-stamp text-ink-400 mr-1">Try:</span>
            {PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => setQuery(p)}
                className="text-xs italic font-display text-ink-600 hover:text-ink-900 px-2.5 py-1 border border-parchment-300 rounded-full hover:bg-parchment-200/60 transition-colors"
              >
                "{p}"
              </button>
            ))}
          </div>
        )}

        <div className="mt-7 flex items-center justify-between gap-4">
          <p className="caption-stamp text-ink-400 hidden sm:block">
            Press the lever when ready &rarr;
          </p>
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !query.trim()}
            className="btn-ink disabled:bg-parchment-300 disabled:text-ink-400 disabled:cursor-not-allowed disabled:shadow-none px-7 py-3.5 rounded-xl font-bold flex items-center gap-3 group"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="caption-stamp text-[0.7rem]">Consulting Commander…</span>
              </>
            ) : (
              <>
                <span className="caption-stamp text-[0.72rem]">Get Verdict</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </div>

      {result && (
        <BriefingCard result={result} onInitiate={handleInitiate} onDrop={handleDrop} />
      )}
    </div>
  );
};

// *************** Tiny corner registration mark — printed-form aesthetic
const CornerMark: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`absolute w-3 h-3 text-ink-400/40 ${className}`}
    aria-hidden
  >
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1">
      <line x1="6" y1="0" x2="6" y2="12" />
      <line x1="0" y1="6" x2="12" y2="6" />
    </svg>
  </span>
);
