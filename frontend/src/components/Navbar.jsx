import React from 'react';
import { Menu } from 'lucide-react';

export default function Navbar({ setMobileOpen }) {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden text-slate-400 hover:text-slate-100 p-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h2 className="text-base font-bold text-slate-100 tracking-tight">Canteen meal planning</h2>
          <p className="text-xs text-slate-400 hidden sm:block">
            Prepare the right amount. Track what is left.
          </p>
        </div>
      </div>
    </header>
  );
}
