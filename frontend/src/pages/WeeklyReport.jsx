import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Sparkles
} from 'lucide-react';
import { fetchWeeklyReport } from '../services/api';

function formatReportText(text) {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-slate-100 print:text-slate-900">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function ReportContent({ content }) {
  return (
    <div className="space-y-3 pt-1">
      {content.split('\n').map((line, index) => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return null;

        const heading = trimmedLine.match(/^#{1,3}\s+(.+)$/);
        if (heading) {
          return (
            <h4 key={index} className="pt-2 text-[11px] font-bold uppercase tracking-wide text-blue-300 first:pt-0 print:text-slate-700">
              {heading[1]}
            </h4>
          );
        }

        const bullet = trimmedLine.match(/^[-*]\s+(.+)$/);
        const numbered = trimmedLine.match(/^\d+\.\s+(.+)$/);
        const listText = bullet?.[1] || numbered?.[1];
        if (listText) {
          return (
            <p key={index} className="flex gap-2 pl-1 text-slate-300 print:text-slate-700">
              <span className="text-emerald-400 print:text-slate-500">{numbered ? `${trimmedLine.match(/^\d+/)[0]}.` : '•'}</span>
              <span>{formatReportText(listText)}</span>
            </p>
          );
        }

        return (
          <p key={index} className="text-slate-300 print:text-slate-700">
            {formatReportText(trimmedLine)}
          </p>
        );
      })}
    </div>
  );
}

export default function WeeklyReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadReport = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      const res = await fetchWeeklyReport();
      setReport(res);
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Unable to load the weekly summary.');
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
          <span className="text-xs font-semibold">Preparing the weekly summary...</span>
        </div>
      </div>
    );
  }

  if (errorMessage || !report) {
    return (
      <div role="alert" className="bg-slate-900 border border-rose-500/30 rounded-2xl p-6 text-center max-w-xl mx-auto">
        <p className="text-sm text-rose-300">{errorMessage || 'No weekly summary is available.'}</p>
        <button
          onClick={loadReport}
          className="mt-4 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold px-4 py-2 rounded-lg"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!report.metrics) {
    return <p role="status" className="p-5 text-sm text-slate-300">{report.message}</p>;
  }

  const metrics = report.metrics;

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
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Weekly canteen summary</h1>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              A weekly summary of meals prepared, served, and wasted.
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
              WEEKLY SUMMARY
            </span>
            <h2 className="text-xl font-bold text-slate-100 tracking-tight mt-2">{report?.title || "WEEKLY FOOD WASTE SUMMARY"}</h2>
            <p className="text-xs text-slate-400 mt-1">{report?.subtitle || "College canteen meal and waste records"}</p>
          </div>
          <div className="text-right text-xs text-slate-400">
            <p>Week of <strong className="text-slate-200 print:text-slate-900">{report.period_start} to {report.period_end}</strong></p>
            <p className="text-[11px] text-emerald-400 mt-0.5 font-medium">{report.record_count} records, including {report.demo_record_count} demo records</p>
          </div>
        </div>

        {/* 6 Key Summary Cards (Calculated) */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Weekly totals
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

        {/* Report notes */}
        <div className="bg-slate-950 p-5 rounded-xl border border-blue-500/30 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-blue-400 flex items-center gap-1.5 uppercase tracking-wide">
              <Sparkles className="w-4 h-4 text-blue-400" />
              Summary and observations
            </h3>
          </div>

          {report?.content ? (
            <ReportContent content={report.content} />
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <h4 className="font-bold text-emerald-400 uppercase text-[11px]">Observation</h4>
                <p className="text-slate-300 leading-relaxed">
                  {report?.ai_observation || `The available records show that ${metrics.highest_waste_day} had the highest recorded food waste during this period.`}
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-amber-400 uppercase text-[11px]">Possible explanation</h4>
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

        {/* Report footer */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-[11px] text-slate-500 gap-2">
          <p>FoodWise AI • Canteen meal and waste records</p>
          <p>FoodWise AI — College Canteen Sustainability Project</p>
        </div>
      </div>
    </div>
  );
}
