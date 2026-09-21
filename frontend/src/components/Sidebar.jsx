import React from 'react';
import {
  LayoutDashboard,
  BrainCircuit,
  CalendarDays,
  TrendingDown,
  Database,
  Bot,
  FileText,
  History,
  ShieldCheck,
  Info,
  Leaf,
  LogOut,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, currentUser, onLogout, mobileOpen, setMobileOpen }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'predictor', label: 'Food Demand Predictor', icon: BrainCircuit, badge: 'AI' },
    { id: 'tomorrow', label: 'Tomorrow Planner', icon: CalendarDays },
    { id: 'waste-analysis', label: 'Food Waste Analysis', icon: TrendingDown },
    { id: 'historical-data', label: 'Historical Data', icon: Database },
    { id: 'assistant', label: 'AI Assistant', icon: Bot, badge: 'Chat' },
    { id: 'weekly-report', label: 'Weekly AI Report', icon: FileText },
    { id: 'history', label: 'Recommendations History', icon: History },
    { id: 'responsible-ai', label: 'Responsible AI', icon: ShieldCheck },
    { id: 'about', label: 'About Project', icon: Info }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-950 border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <h1 className="font-bold text-slate-100 text-lg tracking-tight leading-none flex items-center gap-1.5">
              FOODWISE <span className="text-emerald-400 font-extrabold text-xs bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">AI</span>
            </h1>
            <p className="text-[11px] text-slate-400 mt-1">Smarter Food Planning. Less Waste.</p>
          </div>
        </div>

        {/* SDG Badges Header */}
        <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/60 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">1M1B / IBM Internship</span>
          <div className="flex items-center gap-1">
            <span className="bg-amber-600/30 text-amber-300 font-bold px-1.5 py-0.5 rounded border border-amber-500/30" title="SDG 12 Responsible Consumption">
              SDG 12
            </span>
            <span className="bg-emerald-700/30 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30" title="SDG 13 Climate Action">
              SDG 13
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                  <span>{item.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
              </button>
            );
          })}
        </nav>

        {/* User Footer & Role Switcher */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950">
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5 flex items-center justify-between">
            <div className="truncate pr-2">
              <p className="text-xs font-semibold text-slate-200 truncate">{currentUser?.name || 'Alex Morgan'}</p>
              <p className="text-[10px] text-emerald-400 font-medium truncate">{currentUser?.role || 'College Canteen Manager'}</p>
            </div>
            <button
              onClick={onLogout}
              className="text-slate-400 hover:text-rose-400 p-1 rounded hover:bg-slate-800 transition"
              title="Switch User / Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
