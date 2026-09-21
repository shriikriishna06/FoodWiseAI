import React from 'react';
import {
  ShieldCheck,
  Scale,
  Eye,
  HeartHandshake,
  Lock,
  UserCheck,
  CheckCircle2,
  FileCheck
} from 'lucide-react';

export default function ResponsibleAI() {
  const pillars = [
    {
      title: "FAIRNESS",
      icon: Scale,
      color: "emerald",
      quote: "Recommendations should be based on available data rather than assumptions about particular student groups or demographic characteristics.",
      details: [
        "Models rely strictly on aggregated attendance headcount and historical meal counts.",
        "Zero demographic, gender, socioeconomic, or individual profile profiling.",
        "Equitable demand calculation regardless of hostel tier or student background."
      ]
    },
    {
      title: "TRANSPARENCY",
      icon: Eye,
      color: "blue",
      quote: "The system explains the historical inputs, calculations, assumptions, and uncertainty behind recommendations.",
      details: [
        "Full mathematical equation exposure for every meal estimate.",
        "Explicitly states safety buffer assumptions (e.g. 5% prototype buffer).",
        "Clear uncertainty disclaimers highlighting real-world headcount variations."
      ]
    },
    {
      title: "ETHICS",
      icon: HeartHandshake,
      color: "amber",
      quote: "The system is a decision-support tool. It does not autonomously make food preparation or disposal decisions.",
      details: [
        "Human-in-the-Loop mandate enforced on all prediction workflows.",
        "No automated food purchasing, kitchen ordering, or disposal actions.",
        "Ethical alignment with UN Sustainable Development Goals (SDG 12 & 13)."
      ]
    },
    {
      title: "PRIVACY",
      icon: Lock,
      color: "purple",
      quote: "Use aggregated attendance and consumption information whenever possible. Do not collect unnecessary student names, IDs, medical information, or other sensitive personal information.",
      details: [
        "Strictly anonymized, aggregated operational metrics (headcount, meal count).",
        "No collection of student names, roll numbers, biometric data, or dietary health records.",
        "Secure local SQLite storage complying with basic privacy principles."
      ]
    }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Responsible AI Framework</h1>
            <p className="text-xs text-slate-400 mt-1">
              Ethical guidelines, fairness standards, transparency protocols, and human oversight principles governing FoodWise AI.
            </p>
          </div>
        </div>
      </div>

      {/* Prominent Human Oversight Banner */}
      <div className="bg-gradient-to-r from-amber-500/20 via-slate-900 to-emerald-500/20 border border-amber-500/30 rounded-2xl p-5 shadow-xl flex items-center gap-4">
        <div className="p-3 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
          <UserCheck className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-amber-300 uppercase tracking-wider">HUMAN OVERSIGHT MANDATE</h2>
          <p className="text-sm font-semibold text-slate-100 mt-0.5">
            "Final decisions remain with the canteen manager."
          </p>
          <p className="text-xs text-slate-300 mt-1">
            FoodWise AI acts solely as a decision-support assistant. The AI will never autonomously trigger food preparation, kitchen orders, or meal disposal.
          </p>
        </div>
      </div>

      {/* 4 Core Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-400">
                    <Icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-100 tracking-wider">{p.title}</h3>
                </div>

                <blockquote className="bg-slate-950/80 p-3.5 rounded-xl border-l-2 border-emerald-500 text-xs text-slate-200 font-medium italic leading-relaxed">
                  "{p.quote}"
                </blockquote>

                <ul className="space-y-2 pt-1 text-xs text-slate-300">
                  {p.details.map((d, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
                <span>1M1B Responsible AI Verified</span>
                <span className="text-emerald-400 font-bold">Compliant</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
