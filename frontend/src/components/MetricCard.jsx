import React from 'react';

export default function MetricCard({ title, value, unit = "meals", subtitle, icon: Icon, trend, color = "emerald" }) {
  const colorStyles = {
    emerald: "from-emerald-500/10 to-teal-500/5 border-emerald-500/20 text-emerald-400",
    blue: "from-blue-500/10 to-indigo-500/5 border-blue-500/20 text-blue-400",
    amber: "from-amber-500/10 to-yellow-500/5 border-amber-500/20 text-amber-400",
    purple: "from-purple-500/10 to-pink-500/5 border-purple-500/20 text-purple-400",
    rose: "from-rose-500/10 to-red-500/5 border-rose-500/20 text-rose-400"
  };

  return (
    <div className={`bg-slate-900 border rounded-xl p-4 bg-gradient-to-br transition-all hover:border-slate-700 ${colorStyles[color] || colorStyles.emerald}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 tracking-wide uppercase">{title}</span>
        {Icon && (
          <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {unit && <span className="text-xs text-slate-400 font-medium">{unit}</span>}
      </div>

      {subtitle && (
        <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
      )}

      {trend && (
        <div className="mt-2 text-[11px] flex items-center gap-1 font-medium">
          <span className={trend.isPositive ? 'text-emerald-400' : 'text-amber-400'}>
            {trend.text}
          </span>
        </div>
      )}
    </div>
  );
}
