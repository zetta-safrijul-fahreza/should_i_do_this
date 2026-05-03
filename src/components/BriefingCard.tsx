import React, { useState } from 'react';
import type { DecisionResult, Verdict } from '../types';
import { CheckCircle2, Clock, XCircle, Trash2, Image as ImageIcon, AlertCircle, Quote, ArrowRight } from 'lucide-react';
import { buildMemeUrl } from '../utils/memegen';

interface BriefingCardProps {
  result: DecisionResult;
  onInitiate: () => void;
  onDrop?: () => void;
}

interface VerdictStyle {
  // *************** Tailwind classes for stamp + accents (literal strings so v4 sees them)
  stampClass: string;
  surfaceClass: string;
  ledClass: string;
  ribbonClass: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
}

const VERDICT_STYLES: Record<Verdict, VerdictStyle> = {
  'Do it': {
    stampClass: 'text-moss-700',
    surfaceClass: 'bg-moss-100/60 border-moss-300',
    ledClass: 'bg-moss-500',
    ribbonClass: 'bg-moss-700 text-parchment-100',
    Icon: CheckCircle2,
    label: 'Proceed',
  },
  'Delegate': {
    stampClass: 'text-ochre-700',
    surfaceClass: 'bg-ochre-100/60 border-ochre-300',
    ledClass: 'bg-ochre-500',
    ribbonClass: 'bg-ochre-700 text-parchment-100',
    Icon: AlertCircle,
    label: 'Hand Off',
  },
  'Drop': {
    stampClass: 'text-rust-700',
    surfaceClass: 'bg-rust-100/60 border-rust-300',
    ledClass: 'bg-rust-500',
    ribbonClass: 'bg-rust-700 text-parchment-100',
    Icon: XCircle,
    label: 'Abandon',
  },
  'Delay': {
    stampClass: 'text-sky-faded-700',
    surfaceClass: 'bg-sky-faded-100/60 border-sky-faded-300',
    ledClass: 'bg-sky-faded-500',
    ribbonClass: 'bg-sky-faded-700 text-parchment-100',
    Icon: Clock,
    label: 'Postpone',
  },
};

export const BriefingCard: React.FC<BriefingCardProps> = ({ result, onInitiate, onDrop }) => {
  const [memeFailed, setMemeFailed] = useState(false);
  const v = VERDICT_STYLES[result.verdict];
  const memeUrl = buildMemeUrl(result.meme.template, result.meme.top, result.meme.bottom);

  return (
    <div
      className={`relative mt-8 field-card border rounded-[28px] overflow-hidden ${v.surfaceClass}`}
      style={{ animation: 'var(--animate-rise)' }}
    >
      {/* *************** Ribbon header strip with pulse LED */}
      <div className={`flex items-center gap-3 px-6 py-2.5 ${v.ribbonClass} caption-stamp`}>
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${v.ledClass} opacity-75`} />
          <span className={`relative inline-flex rounded-full h-2 w-2 ${v.ledClass}`} />
        </span>
        <span>Briefing · Mission Commander</span>
        <span className="ml-auto text-parchment-100/70 normal-case tracking-normal font-sans font-medium text-[0.7rem]">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <div className="p-7 sm:p-9">
        {/* *************** Verdict stamp + label */}
        <div
          className="flex items-start gap-6 mb-6"
          style={{ animation: 'var(--animate-rise)', animationDelay: '60ms' }}
        >
          <div
            className={`stamp rounded-full w-32 h-32 flex-col gap-1 shrink-0 ${v.stampClass} bg-parchment-50/40`}
            style={{ animation: 'var(--animate-stamp)' }}
          >
            <v.Icon className="w-7 h-7" strokeWidth={1.6} />
            <span className="text-[0.55rem] tracking-[0.32em]">{v.label}</span>
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <div className="caption-stamp text-ink-400 mb-1.5">Verdict</div>
            <h3 className={`headline-display text-4xl sm:text-5xl font-black ${v.stampClass} leading-none`}>
              {result.verdict}.
            </h3>
            <div className="caption-stamp text-ink-400 mt-3">Logged by Commander</div>
          </div>
        </div>

        {/* *************** Reasoning — serif pull-quote */}
        <blockquote
          className="relative my-7 pl-8 pr-4 py-4 border-l-2 border-ink-800/40"
          style={{ animation: 'var(--animate-rise)', animationDelay: '120ms' }}
        >
          <Quote className="absolute -left-3 top-2 w-6 h-6 bg-parchment-50 text-ink-400 p-0.5" strokeWidth={1.4} />
          <p className="headline-display italic text-xl text-ink-800 leading-snug">
            {result.reasoning}
          </p>
        </blockquote>

        {/* *************** Field sticker — meme tucked into a paper frame */}
        <div
          className="my-7 p-3 bg-parchment-50/70 border border-parchment-300 rounded-2xl"
          style={{ animation: 'var(--animate-rise)', animationDelay: '180ms' }}
        >
          <div className="flex items-center gap-2 caption-stamp text-ink-400 mb-2 px-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-ochre-500" />
            Field Sticker
            <span className="ml-auto normal-case tracking-normal font-sans font-medium text-[0.7rem] text-ink-400/80">
              {result.meme.template}
            </span>
          </div>
          {memeFailed ? (
            <div className="flex flex-col items-center gap-2 py-10 text-ink-400">
              <ImageIcon className="w-8 h-8" />
              <span className="text-sm font-medium">Meme template "{result.meme.template}" unavailable</span>
              <span className="caption-stamp text-ink-400/70 text-center">{result.meme.top} · {result.meme.bottom}</span>
            </div>
          ) : (
            <div className="flex justify-center bg-parchment-100/40 rounded-xl py-3">
              <img
                src={memeUrl}
                alt={`${result.meme.top} ${result.meme.bottom}`}
                className="max-h-72 rounded-lg shadow-md ring-1 ring-ink-900/10"
                onError={() => setMemeFailed(true)}
                loading="lazy"
              />
            </div>
          )}
        </div>

        {/* *************** Drop verdict — finalize with single rust action */}
        {result.verdict === 'Drop' && onDrop && (
          <button
            onClick={onDrop}
            className="w-full py-4 mt-4 bg-rust-600 hover:bg-rust-700 text-parchment-100 rounded-xl font-bold flex items-center justify-center gap-3 transition-colors shadow-lg group"
            style={{ animation: 'var(--animate-rise)', animationDelay: '240ms' }}
          >
            <Trash2 className="w-5 h-5" />
            <span className="caption-stamp text-[0.78rem]">Drop this idea</span>
            <span className="text-parchment-100/70 text-xs italic font-display normal-case">
              earn the Deadweight Dropper
            </span>
          </button>
        )}

        {/* *************** Roadmap — numbered trail markers */}
        {result.verdict !== 'Drop' && result.roadmap.length > 0 && (
          <div
            className="mt-2 bg-parchment-50/80 p-6 sm:p-7 rounded-2xl border border-parchment-300"
            style={{ animation: 'var(--animate-rise)', animationDelay: '240ms' }}
          >
            <div className="flex items-baseline justify-between mb-5">
              <div>
                <div className="caption-stamp text-ochre-600">Phase II · Tactical Roadmap</div>
                <h4 className="headline-display text-2xl font-extrabold text-ink-900 mt-0.5">
                  Your trail to the summit
                </h4>
              </div>
              <span className="caption-stamp text-ink-400">{result.roadmap.length} steps</span>
            </div>

            <ol className="relative space-y-4 mb-7 pl-2">
              {/* *************** Vertical dotted "trail" connecting markers */}
              <span
                className="absolute left-[1.05rem] top-3 bottom-3 w-px bg-[image:linear-gradient(to_bottom,var(--color-ink-400)_50%,transparent_0)] bg-[length:1px_8px] bg-repeat-y"
                aria-hidden
              />
              {result.roadmap.map((step, idx) => (
                <li key={idx} className="relative flex items-start gap-4">
                  <span className="relative z-10 flex-shrink-0 w-9 h-9 rounded-full bg-ink-900 text-parchment-100 flex items-center justify-center font-mono text-sm font-bold shadow-md ring-4 ring-parchment-50">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="pt-1.5 font-medium text-ink-800 leading-snug">{step}</span>
                </li>
              ))}
            </ol>

            <button
              onClick={onInitiate}
              className="btn-ink w-full py-4 rounded-xl font-bold flex items-center justify-center gap-3 group"
            >
              <span className="caption-stamp text-[0.78rem]">Initiate launch · start the trail</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
