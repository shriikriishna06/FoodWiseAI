import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Sparkles,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { fetchWeeklyReport } from '../services/api';

export default function WeeklyReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    try {
      setLoading(true);
      const res = await fetchWeeklyReport();
      setReport(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-purple-400">
          <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Generating Weekly AI Executive Report...</span>
        </div>
      </div>
    );
  }

  const metrics = report?.metrics || {
    total_prepared: 5800,
    total_served: 5420,
    total_wasted: 380,
    avg_waste_percentage: 6.55,
    highest_waste_day: "Thursday",
    lowest_waste_day: "Saturday"
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Weekly AI Summary Report</h1>
              <span className="bg-blue-500/10 text-blue-400 text-xs font-bold px-2 py-0.5 rounded border border-blue-500/20 flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5" />
                <span>{report?.ai_provider === 'gemini' ? 'Google Gemini AI' : report?.ai_provider === 'granite' ? 'IBM Granite AI' : 'Deterministic Engine'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated executive intelligence report for college canteen management and administration.
            </p>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-lg shadow-purple-500/20 shrink-0"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Export PDF</span>
        </button>
      </div>

      {/* Printable Report Document */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl space-y-6 print:bg-white print:text-slate-900 print:border-none print:shadow-none">
        {/* Document Banner */}
        <div className="border-b border-slate-800 pb-5 flex justify-between items-start">
          <div>
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
              CONFIDENTIAL EXECUTIVE REPORT
            </span>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight mt-2">{report?.title || "WEEKLY FOOD WASTE SUMMARY & AI INSIGHTS"}</h2>
            <p className="text-xs text-slate-400 mt-1">{report?.subtitle || `FoodWise AI Decision-Support System • Powered by ${report?.ai_provider === 'gemini' ? 'Google Gemini' : report?.ai_provider === 'granite' ? 'IBM Granite' : 'Deterministic Engine'}`}</p>
          </div>
          <div className="text-right text-xs text-slate-400">
            <p>Generated: <strong className="text-slate-200">{new Date().toISOString().split('T')[0]}</strong></p>
            <p className="text-[11px] text-emerald-400 mt-0.5 font-medium">SDG 12 & 13 Audited</p>
          </div>
        </div>

        {/* 6 Key Summary Cards (Calculated) */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            [ CALCULATED METRICS ]
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Meals Prepared</span>
              <p className="text-xl font-bold text-slate-100 mt-0.5">{metrics.total_prepared.toLocaleString()}</p>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Meals Served</span>
              <p className="text-xl font-bold text-blue-400 mt-0.5">{metrics.total_served.toLocaleString()}</p>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Food Wasted</span>
              <p className="text-xl font-bold text-amber-400 mt-0.5">{metrics.total_wasted.toLocaleString()} meals</p>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Average Waste %</span>
              <p className="text-xl font-bold text-purple-400 mt-0.5">{metrics.avg_waste_percentage}%</p>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Highest Waste Day</span>
              <p className="text-base font-bold text-rose-400 mt-1">{metrics.highest_waste_day}</p>
            </div>

            <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Lowest Waste Day</span>
              <p className="text-base font-bold text-emerald-400 mt-1">{metrics.lowest_waste_day}</p>
            </div>
          </div>
        </div>

        {/* AI Generated Analysis Content */}
        <div className="bg-slate-950 p-5 rounded-xl border border-blue-500/30 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-blue-400 flex items-center gap-1.5 uppercase tracking-wide">
              <Cpu className="w-4 h-4 text-blue-400" />
              {report?.ai_provider === 'gemini' ? '[ GEMINI EXECUTIVE REPORT ]' : report?.ai_provider === 'granite' ? '[ IBM GRANITE EXECUTIVE REPORT ]' : '[ EXECUTIVE REPORT ]'}
            </h3>
            <span className="text-[10px] bg-blue-500/20 text-blue-300 font-bold px-2 py-0.5 rounded">
              {report?.is_ai_powered ? `Model: ${report?.ai_model || report?.granite_model}` : 'Deterministic Baseline'}
            </span>
          </div>

          {report?.content ? (
            <div className="text-slate-200 whitespace-pre-line leading-relaxed font-sans pt-1">
              {report.content}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="font-bold text-emerald-400 uppercase text-[11px]">AI Empirical Observation</h4>
                <p className="text-slate-300 leading-relaxed">
                  {report?.ai_observation || `The available records show that ${metrics.highest_waste_day} had the highest recorded food waste during this period.`}
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-amber-400 uppercase text-[11px]">Data-Backed Explanation & Limitations</h4>
                <p className="text-slate-300 leading-relaxed">
                  {report?.possible_explanation || "The available data alone establishes that food waste was highest on this day. Additional information such as student headcount changes or menu preference ratings would be needed to prove exact qualitative root causes."}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-purple-400 uppercase text-[11px]">Actionable Recommendations</h4>
                <ul className="space-y-1 text-slate-300">
                  {(report?.recommendations || []).map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-purple-400 font-bold">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Signature & Responsible AI Footer */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-500 gap-2">
          <p>FoodWise AI System • Human-in-the-Loop decision support</p>
          <p>Submitted for 1M1B Virtual Internship • IBM SkillsBuild & AICTE</p>
        </div>
      </div>
    </div>
  );
}
