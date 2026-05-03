import React, { useState } from 'react';
import { X, KeyRound, Check } from 'lucide-react';
import type { AiConfig, AiProvider } from '../types';
import { getAiConfig, isConfigured, setAiConfig } from '../services/aiService';

interface SettingsPanelProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ open, onClose, onSaved }) => {
  const [config, setConfig] = useState<AiConfig>(() => getAiConfig());
  const [savedFlash, setSavedFlash] = useState(false);

  if (!open) return null;

  const update = <K extends keyof AiConfig>(k: K, v: AiConfig[K]) => {
    setConfig((c) => ({ ...c, [k]: v }));
  };

  const handleSave = () => {
    setAiConfig(config);
    setSavedFlash(true);
    onSaved();
    setTimeout(() => setSavedFlash(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 backdrop-blur-md p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="field-card rounded-[24px] shadow-2xl max-w-lg w-full p-7 relative"
        style={{ animation: 'var(--animate-rise)' }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-ink-900 text-parchment-100">
              <KeyRound className="w-4 h-4" strokeWidth={1.6} />
            </span>
            <div className="leading-tight">
              <div className="caption-stamp text-ochre-600">Equipment Cache</div>
              <h2 className="headline-display text-xl font-extrabold text-ink-900">AI Configuration</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-ink-400 hover:text-ink-900 p-1 rounded-md hover:bg-parchment-200/60 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rule-dashed my-5" />

        <div className="space-y-5">
          <div>
            <label className="caption-stamp text-ink-600 block mb-2">Provider</label>
            <div className="grid grid-cols-3 gap-2">
              {(['google-ai-studio', 'vertex-ai', 'mock'] as AiProvider[]).map((p) => (
                <button
                  key={p}
                  onClick={() => update('provider', p)}
                  className={`px-3 py-2.5 rounded-lg caption-stamp border transition-all ${
                    config.provider === p
                      ? 'bg-ink-900 text-parchment-100 border-ink-900 shadow-sm'
                      : 'bg-parchment-50/60 text-ink-700 border-parchment-300 hover:border-ink-400 hover:bg-parchment-200/40'
                  }`}
                >
                  {p === 'google-ai-studio' ? 'AI Studio' : p === 'vertex-ai' ? 'Vertex AI' : 'Demo'}
                </button>
              ))}
            </div>
          </div>

          {config.provider === 'google-ai-studio' && (
            <div>
              <label className="caption-stamp text-ink-600 block mb-2">
                Google AI Studio Key
              </label>
              <input
                type="password"
                value={config.apiKey || ''}
                onChange={(e) => update('apiKey', e.target.value)}
                placeholder="AIza..."
                className="w-full px-3 py-2.5 bg-parchment-50/60 border border-parchment-300 rounded-lg focus:border-ink-800 focus:bg-parchment-50 outline-none font-mono text-sm text-ink-900"
              />
              <p className="text-xs text-ink-400 mt-2 leading-relaxed">
                Get a free key at{' '}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-dotted decoration-ochre-500 underline-offset-4 text-ink-700 hover:text-ink-900"
                >
                  aistudio.google.com/apikey
                </a>
                . Stored locally — never leaves your browser.
              </p>
            </div>
          )}

          {config.provider === 'vertex-ai' && (
            <div className="space-y-3">
              <div>
                <label className="caption-stamp text-ink-600 block mb-1.5">GCP Project ID</label>
                <input
                  type="text"
                  value={config.project || ''}
                  onChange={(e) => update('project', e.target.value)}
                  placeholder="my-gcp-project"
                  className="w-full px-3 py-2.5 bg-parchment-50/60 border border-parchment-300 rounded-lg focus:border-ink-800 outline-none font-mono text-sm text-ink-900"
                />
              </div>
              <div>
                <label className="caption-stamp text-ink-600 block mb-1.5">Location</label>
                <input
                  type="text"
                  value={config.location || ''}
                  onChange={(e) => update('location', e.target.value)}
                  placeholder="us-central1"
                  className="w-full px-3 py-2.5 bg-parchment-50/60 border border-parchment-300 rounded-lg focus:border-ink-800 outline-none font-mono text-sm text-ink-900"
                />
              </div>
              <div>
                <label className="caption-stamp text-ink-600 block mb-1.5">Access Token</label>
                <input
                  type="password"
                  value={config.accessToken || ''}
                  onChange={(e) => update('accessToken', e.target.value)}
                  placeholder="ya29..."
                  className="w-full px-3 py-2.5 bg-parchment-50/60 border border-parchment-300 rounded-lg focus:border-ink-800 outline-none font-mono text-sm text-ink-900"
                />
                <p className="text-xs text-ink-400 mt-2 leading-relaxed">
                  Run <code className="bg-parchment-200/60 px-1.5 py-0.5 rounded font-mono text-ink-700">gcloud auth print-access-token</code> to fetch one. Tokens expire — refresh as needed.
                </p>
              </div>
            </div>
          )}

          {config.provider === 'mock' && (
            <div className="bg-ochre-100/60 border border-ochre-300/70 rounded-lg p-4 text-sm text-ochre-700 italic font-display">
              Demo mode uses a deterministic mock — verdicts vary by question, no API calls are made.
            </div>
          )}
        </div>

        <div className="rule-dashed my-6" />

        <div className="flex items-center justify-between">
          <span className="caption-stamp text-ink-400">
            Status:{' '}
            <strong className={isConfigured(config) ? 'text-moss-700' : 'text-ochre-600'}>
              {isConfigured(config) ? 'Configured' : 'Not configured'}
            </strong>
          </span>
          <button
            onClick={handleSave}
            className="btn-ink px-5 py-2.5 rounded-lg flex items-center gap-2 caption-stamp"
          >
            {savedFlash && <Check className="w-3.5 h-3.5" />}
            {savedFlash ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};
