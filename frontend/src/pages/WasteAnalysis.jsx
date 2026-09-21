import React, { useState, useEffect } from 'react';
import {
  TrendingDown,
  BrainCircuit,
  Send,
  HelpCircle,
  BarChart3,
  Calendar,
  AlertTriangle,
  Info,
  Sparkles
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import MetricCard from '../components/MetricCard';
import { fetchWasteAnalysis, askWasteAnalysisQuery } from '../services/api';

export default function WasteAnalysis() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [aiAnswer, setAiAnswer] = useState(null);
  const [queryLoading, setQueryLoading] = useState(false);

  const presets = [
    "Why was food waste high this week?",
    "Which day generated the most waste?",
    "Which menu had the highest recorded waste?",
    "What patterns can you see in our food waste?",
    "How can we reduce waste tomorrow?"
  ];

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchWasteAnalysis();
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAsk = async (qText) => {
    const textToAsk = qText || query;
    if (!textToAsk.trim()) return;

    setQueryLoading(true);
    setAiAnswer(null);
    try {
      const res = await askWasteAnalysisQuery(textToAsk);
      setAiAnswer(res);
      setQuery(textToAsk);
    } catch (err) {
      setAiAnswer({ answer: "Error querying waste analysis: " + err.message });
    } finally {
      setQueryLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-emerald-400">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Loading Food Waste Analysis...</span>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {
    total_prepared: 0,
    total_served: 0,
    total_wasted: 0,
    avg_waste_pct: 0.0,
    highest_waste_day: "N/A",
    lowest_waste_day: "N/A"
  };

  const charts = data?.charts || {};

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <TrendingDown className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Food Waste Analysis</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Empirical historical waste analytics & grounded AI pattern detection for college canteens.
              </p>
            </div>
          </div>

          <span className="bg-amber-500/10 text-amber-300 text-xs font-bold px-3 py-1 rounded-lg border border-amber-500/20 hidden sm:inline-block">
            SDG 12 Target 12.3
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Prepared"
          value={summary.total_prepared}
          unit="meals"
          subtitle="Cumulative kitchen preparation"
          icon={BarChart3}
          color="blue"
        />
        <MetricCard
          title="Total Meals Served"
          value={summary.total_served}
          unit="meals"
          subtitle="Actual student consumption"
          icon={BarChart3}
          color="emerald"
        />
        <MetricCard
          title="Total Meals Wasted"
          value={summary.total_wasted}
          unit="meals"
          subtitle={`Prepared minus served`}
          icon={TrendingDown}
          color="amber"
        />
        <MetricCard
          title="Average Waste %"
          value={`${summary.avg_waste_pct}%`}
          unit=""
          subtitle={`Highest: ${summary.highest_waste_day} | Lowest: ${summary.lowest_waste_day}`}
          icon={AlertTriangle}
          color="purple"
        />
      </div>

      {/* AI Waste Analysis Query Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold text-slate-100">AI Grounded Waste Analysis Assistant</h2>
        </div>
        <p className="text-xs text-slate-400">
          Ask questions about your canteen's food waste patterns. FoodWise AI evaluates empirical database records without fabricating unverified causes.
        </p>

        {/* Presets */}
        <div className="flex flex-wrap gap-2 pt-1">
          {presets.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleAsk(p)}
              className="text-xs bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-emerald-500/40 px-3 py-1.5 rounded-lg transition"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type your question (e.g., Why was Thursday waste high?)..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={queryLoading}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 shrink-0"
          >
            <Send className={`w-3.5 h-3.5 ${queryLoading ? 'animate-spin' : ''}`} />
            <span>{queryLoading ? 'Analyzing...' : 'Analyze with AI'}</span>
          </button>
        </form>

        {/* AI Answer Box */}
        {aiAnswer && (
          <div className="bg-slate-950/80 border border-emerald-500/30 p-4 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Data-Grounded AI Analysis Answer
              </span>
              <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                {aiAnswer.data_summary || 'Analyzed DB records'}
              </span>
            </div>
            <div className="text-slate-200 whitespace-pre-line leading-relaxed font-sans pt-1">
              {aiAnswer.answer}
            </div>
          </div>
        )}
      </div>

      {/* 4 Required Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Food waste over time */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h3 className="text-sm font-bold text-slate-100 mb-1">1. Food Waste Over Time</h3>
          <p className="text-xs text-slate-400 mb-4">Daily total meals wasted (Meals Prepared - Meals Served)</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.waste_over_time || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(s) => s.slice(5)} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }} />
                <Line type="monotone" dataKey="wasted" name="Meals Wasted" stroke="#f59e0b" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Meals prepared vs meals served */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h3 className="text-sm font-bold text-slate-100 mb-1">2. Meals Prepared vs Meals Served</h3>
          <p className="text-xs text-slate-400 mb-4">Daily volume comparison of kitchen output vs actual consumption</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.prepared_vs_served || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(s) => s.slice(5)} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }} />
                <Bar dataKey="prepared" name="Prepared" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="served" name="Served" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Attendance vs meals served */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h3 className="text-sm font-bold text-slate-100 mb-1">3. Attendance vs Meals Served</h3>
          <p className="text-xs text-slate-400 mb-4">Student attendance turnout compared to total meals served</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.attendance_vs_served || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(s) => s.slice(5)} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }} />
                <Line type="monotone" dataKey="attendance" name="Attendance" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="served" name="Served" stroke="#06b6d4" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Waste percentage over time */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h3 className="text-sm font-bold text-slate-100 mb-1">4. Waste Percentage Over Time (%)</h3>
          <p className="text-xs text-slate-400 mb-4">Percentage of prepared food wasted per day [(Wasted/Prepared)*100]</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.waste_pct_over_time || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(s) => s.slice(5)} />
                <YAxis stroke="#94a3b8" fontSize={10} unit="%" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }} />
                <Line type="monotone" dataKey="waste_pct" name="Waste %" stroke="#ec4899" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
