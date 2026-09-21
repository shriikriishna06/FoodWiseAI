import React from 'react';
import { Cpu, Sparkles } from 'lucide-react';

export default function AIStatusBadge({ statusObj }) {
  const provider = (statusObj?.provider || 'gemini').toLowerCase();
  const connected = Boolean(statusObj?.connected);
  const status = statusObj?.status || (connected ? 'Connected' : 'Not Configured');
  const model = statusObj?.model || (provider === 'gemini' ? 'gemini-2.5-flash' : provider === 'granite' ? 'ibm/granite-3-8b-instruct' : 'Deterministic Engine');
  
  const isFallback = !connected || provider === 'fallback';

  const providerName = isFallback
    ? 'Deterministic Fallback'
    : provider === 'gemini'
      ? 'Google Gemini'
      : provider === 'granite'
        ? 'IBM Granite'
        : 'AI Engine';
  
  const poweredByLabel = isFallback
    ? 'Deterministic Fallback Active'
    : provider === 'gemini'
      ? 'Powered by Google Gemini'
      : provider === 'granite'
        ? 'Powered by IBM Granite'
        : 'Powered by AI Engine';
  
  const displayLabel = statusObj?.display_label && connected
    ? statusObj.display_label
    : `${providerName.toUpperCase()} ● ${connected ? status : 'Active'}`;

  const getStyle = () => {
    if (connected && !isFallback) {
      return provider === 'gemini' 
        ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
        : 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    }
    if (status === 'Error' || status === 'error') {
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    }
    return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
  };

  const getDotStyle = () => {
    if (connected && !isFallback) {
      return provider === 'gemini' ? 'bg-purple-400 animate-pulse' : 'bg-blue-400 animate-pulse';
    }
    if (status === 'Error' || status === 'error') {
      return 'bg-rose-400';
    }
    return 'bg-amber-400';
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Primary Connection Status Badge */}
      <div
        title={statusObj?.status_message || displayLabel}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold border transition ${getStyle()}`}
      >
        <span className={`w-2 h-2 rounded-full ${getDotStyle()}`} />
        <Cpu className="w-3.5 h-3.5" />
        <span>{displayLabel}</span>
      </div>

      {/* Dynamic Powered By Badge */}
      <div className="inline-flex items-center gap-1.5 bg-slate-800/80 text-slate-300 border border-slate-700/80 px-2.5 py-1 rounded text-xs font-semibold">
        <Sparkles className="w-3 h-3 text-emerald-400" />
        <span>{poweredByLabel}</span>
        {connected && model && !isFallback && <span className="text-[10px] text-slate-400 font-mono">({model})</span>}
      </div>
    </div>
  );
}
