import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { resetDemoData } from '../services/api';

export default function DemoBanner({ onResetSuccess }) {
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleReset = async () => {
    setResetting(true);
    setMessage(null);
    try {
      await resetDemoData();
      setMessage("Demo data reset successfully!");
      if (onResetSuccess) onResetSuccess();
      setTimeout(() => setMessage(null), 4000);
    } catch (err) {
      setMessage("Error resetting demo data");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2.5 text-xs text-amber-300 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded text-[10px] tracking-wider uppercase border border-amber-500/30">
          DEMO MODE
        </span>
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>Data shown in Demo Mode is synthetic (~100 records) and for demonstration purposes. Replace with real canteen data for production.</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {message && (
          <span className="text-emerald-400 flex items-center gap-1 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {message}
          </span>
        )}
        <button
          onClick={handleReset}
          disabled={resetting}
          className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/30 px-2.5 py-1 rounded transition disabled:opacity-50 font-medium"
        >
          <RefreshCw className={`w-3 h-3 ${resetting ? 'animate-spin' : ''}`} />
          {resetting ? 'Resetting...' : 'Reset Demo Data'}
        </button>
      </div>
    </div>
  );
}
