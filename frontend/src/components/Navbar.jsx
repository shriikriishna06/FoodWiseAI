import React from 'react';
import {
  Menu,
  Sparkles,
  Calendar,
  TrendingDown,
  Bot,
  FileSpreadsheet,
  UserCheck
} from 'lucide-react';

export default function Navbar({ setMobileOpen, setCurrentPage, currentUser }) {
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
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-100 tracking-tight">FOODWISE AI</h2>
            <span className="hidden sm:inline-block text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium">
              IBM SkillsBuild & AICTE Internship
            </span>
          </div>
          <p className="text-xs text-slate-400 hidden sm:block">
            "Smarter Food Planning. Less Waste."
          </p>
        </div>
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
        <button
          onClick={() => setCurrentPage('predictor')}
          className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs px-3 py-1.5 rounded-lg transition shadow-md shadow-emerald-500/10 shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Plan Today's Food</span>
        </button>

        <button
          onClick={() => setCurrentPage('tomorrow')}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg transition shrink-0"
        >
          <Calendar className="w-3.5 h-3.5 text-teal-400" />
          <span className="hidden md:inline">Plan Tomorrow</span>
        </button>

        <button
          onClick={() => setCurrentPage('waste-analysis')}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg transition shrink-0"
        >
          <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">Analyze Waste</span>
        </button>

        <button
          onClick={() => setCurrentPage('assistant')}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg transition shrink-0"
        >
          <Bot className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden lg:inline">Ask FoodWise AI</span>
        </button>

        <button
          onClick={() => setCurrentPage('weekly-report')}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg transition shrink-0"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden xl:inline">Generate Weekly Report</span>
        </button>
      </div>
    </header>
  );
}
