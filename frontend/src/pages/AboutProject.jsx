import React from 'react';
import {
  Info,
  Globe,
  Users,
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Cpu,
  ShieldCheck
} from 'lucide-react';

export default function AboutProject() {
  const futureItems = [
    "Real college attendance system integration (RFID/Biometric)",
    "Real-time kitchen inventory tracking & ingredient stock management",
    "IoT food-waste weighing scale digital integration",
    "Menu item popularity & portion preference sentiment analysis",
    "Ingredient-level demand forecasting & supplier purchase ordering",
    "Automated weather & academic calendar event API integrations",
    "Mobile application for kitchen staff instant logging",
    "Advanced machine-learning neural forecasting after collecting multi-year real data"
  ];

  const limitationItems = [
    "Historical data may not fully represent future student demand.",
    "Student attendance turnouts can change unexpectedly due to unannounced campus events.",
    "Student menu preferences and dietary trends can shift dynamically.",
    "Weather events (heavy rain/heatwaves) alter canteen foot traffic unexpectedly.",
    "Synthetic demo dataset (~100 records) is for demonstration and does not mirror specific institution data.",
    "Small historical datasets produce higher uncertainty estimates.",
    "AI recommendations serve purely as decision support and must NEVER replace human judgment."
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Page Title Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Info className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">About FoodWise AI</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                AI for Sustainability Virtual Internship Project • 1M1B in collaboration with IBM SkillsBuild & AICTE.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-amber-600/20 text-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl border border-amber-500/30">
              Primary: SDG 12
            </span>
            <span className="bg-emerald-700/20 text-emerald-300 text-xs font-bold px-3 py-1.5 rounded-xl border border-emerald-500/30">
              Secondary: SDG 13
            </span>
          </div>
        </div>
      </div>

      {/* Problem Statement Box */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-2">
        <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          OFFICIAL PROBLEM STATEMENT
        </span>
        <blockquote className="text-base font-semibold text-slate-100 leading-relaxed pt-1">
          "How might we use AI to predict and reduce food wastage in college canteens so that food resources, money, and environmental impact can be managed more sustainably?"
        </blockquote>
        <p className="text-xs text-slate-400 leading-relaxed pt-2">
          College canteens commonly prepare food based on estimated demand. Actual attendance and meal consumption can vary significantly day to day, resulting in excess food preparation and food waste. FoodWise AI provides data-backed decision support for canteen managers using IBM Granite models and deterministic estimation math.
        </p>
      </div>

      {/* IBM Technologies & AI Architecture Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2 text-slate-100 font-bold">
          <Cpu className="w-5 h-5 text-blue-400" />
          <h2 className="text-base">IBM AI Technologies & Infrastructure</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <span className="font-bold text-blue-400 uppercase text-[11px]">IBM BOB ENVIRONMENT</span>
            <p className="text-slate-200 font-semibold">Development & Agentic Workflow Environment</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Utilized IBM BOB for end-to-end application development, AI workflow design, prompt engineering architecture, code refinement, testing, and debugging.
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <span className="font-bold text-emerald-400 uppercase text-[11px]">IBM GRANITE MODELS</span>
            <p className="text-slate-200 font-semibold">Core Language Intelligence (ibm/granite-3-8b-instruct)</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Drives natural-language understanding, historical data interpretation, weekly executive report generation, waste pattern reasoning, and RAG sustainability responses.
            </p>
          </div>
        </div>
      </div>

      {/* Target Users & AI Roles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Target Users */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-center gap-2 text-slate-100 font-bold">
            <Users className="w-5 h-5 text-blue-400" />
            <h2 className="text-base">Target Users</h2>
          </div>
          <div className="space-y-3 text-xs">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="font-bold text-emerald-400">Primary User:</span>
              <p className="text-slate-200 font-semibold mt-0.5">College Canteen Manager</p>
              <p className="text-[11px] text-slate-400 mt-1">Responsible for daily food preparation decisions, menu planning, and kitchen inventory management.</p>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="font-bold text-blue-400">Secondary Users:</span>
              <ul className="text-slate-300 mt-1 space-y-1 text-[11px]">
                <li>• College Administration (Sustainability reporting & SDG auditing)</li>
                <li>• Canteen Kitchen Staff (Batch cooking schedule execution)</li>
                <li>• Food Procurement Staff (Ingredient supply purchasing optimization)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* AI Roles */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
          <div className="flex items-center gap-2 text-slate-100 font-bold">
            <BrainCircuit className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base">AI Core Capabilities</h2>
          </div>
          <ul className="space-y-2.5 text-xs text-slate-300">
            <li className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1 shrink-0" />
              <div>
                <strong className="text-slate-100">Demand Estimation Explanation:</strong> Interprets historical consumption rates multiplied by expected headcount.
              </div>
            </li>
            <li className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-teal-400 mt-1 shrink-0" />
              <div>
                <strong className="text-slate-100">Pattern Detection:</strong> Identifies high-waste operational days (e.g. Thursday variance).
              </div>
            </li>
            <li className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-cyan-400 mt-1 shrink-0" />
              <div>
                <strong className="text-slate-100">Conversational AI Assistant:</strong> Natural language query resolution grounded in SQLite data + RAG sustainability knowledge base.
              </div>
            </li>
            <li className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-purple-400 mt-1 shrink-0" />
              <div>
                <strong className="text-slate-100">Decision Support:</strong> Guarantees Human-in-the-Loop review before recording preparation decisions.
              </div>
            </li>
          </ul>
        </div>
      </div>

      {/* Limitations Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2 text-amber-300 font-bold">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          <h2 className="text-base">System Limitations</h2>
        </div>

        <ul className="space-y-2 text-xs text-slate-300">
          {limitationItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-amber-400 font-bold">•</span>
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Future Improvements Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4">
        <div className="flex items-center gap-2 text-teal-300 font-bold">
          <Lightbulb className="w-5 h-5 text-teal-400" />
          <h2 className="text-base">Future Roadmap & Enhancements</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300">
          {futureItems.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
