import React, { useState } from 'react';
import {
  CalendarDays,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  XCircle,
  Clock,
  UtensilsCrossed
} from 'lucide-react';
import { runTomorrowPlanner, submitHumanDecision } from '../services/api';

export default function TomorrowPlanner() {
  const [formData, setFormData] = useState({
    expected_attendance: 1000,
    day_of_week: "Tuesday",
    menu: "Chapati, Dal Tadka, Mix Veg, Curd Rice",
    special_event: "No",
    weather: "Clear",
    safety_buffer: 5.0
  });

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [decisionState, setDecisionState] = useState(null);
  const [modifyQty, setModifyQty] = useState(945);

  const handlePlan = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPlan(null);
    setDecisionState(null);

    try {
      const res = await runTomorrowPlanner({
        expected_attendance: parseInt(formData.expected_attendance) || 0,
        day_of_week: formData.day_of_week,
        menu: formData.menu,
        special_event: formData.special_event,
        weather: formData.weather,
        safety_buffer: parseFloat(formData.safety_buffer) || 5.0
      });
      setPlan(res);
      if (res.recommended_preparation) setModifyQty(res.recommended_preparation);
    } catch (err) {
      alert("Planner error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (decision, finalQty = null) => {
    if (!plan?.recommendation_id) return;
    try {
      await submitHumanDecision(plan.recommendation_id, decision, finalQty);
      setDecisionState(decision);
    } catch (err) {
      alert("Error submitting decision: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Plan Tomorrow</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Advance meal planning module to optimize kitchen inventory and reduce waste risks for tomorrow's service.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-400" />
            Tomorrow's Operational Schedule
          </h2>

          <form onSubmit={handlePlan} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Expected Student Attendance *
              </label>
              <input
                type="number"
                required
                min="0"
                value={formData.expected_attendance}
                onChange={(e) => setFormData({ ...formData, expected_attendance: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:border-teal-500"
                placeholder="e.g. 1000"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Day of Week *</label>
              <select
                value={formData.day_of_week}
                onChange={(e) => setFormData({ ...formData, day_of_week: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
              >
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Menu Planned *</label>
              <input
                type="text"
                required
                value={formData.menu}
                onChange={(e) => setFormData({ ...formData, menu: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
                placeholder="e.g. Chapati, Dal Tadka, Subzi"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Special Event</label>
                <select
                  value={formData.special_event}
                  onChange={(e) => setFormData({ ...formData, special_event: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
                >
                  <option value="No">No Event</option>
                  <option value="Campus Tech Fest">Tech Fest</option>
                  <option value="Sports Meet">Sports Meet</option>
                  <option value="Midterm Exams">Midterm Exams</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Safety Buffer</label>
                <select
                  value={formData.safety_buffer}
                  onChange={(e) => setFormData({ ...formData, safety_buffer: parseFloat(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
                >
                  <option value={3.0}>3% (Strict Baseline)</option>
                  <option value={5.0}>5% (Standard Default)</option>
                  <option value={7.0}>7% (High Buffer)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Generating Tomorrow Plan...' : 'Generate Plan for Tomorrow'}</span>
            </button>
          </form>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-4">
          {!plan && !loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[380px]">
              <CalendarDays className="w-10 h-10 text-teal-400 mb-2 opacity-80" />
              <h3 className="text-base font-bold text-slate-200">Tomorrow's Plan Draft</h3>
              <p className="text-xs text-slate-400 max-w-xs mt-1">
                Fill in expected headcount and menu details to receive tomorrow's preparation recommendations and risk level.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[380px]">
              <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-semibold text-teal-400">Analyzing historical trend data for tomorrow...</p>
            </div>
          )}

          {plan && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
              {/* Main Summary Header Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">EXPECTED ATTENDANCE</span>
                  <p className="text-xl font-bold text-slate-100 mt-0.5">{plan.expected_attendance}</p>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-blue-400 uppercase font-bold">ESTIMATED CONSUMPTION</span>
                  <p className="text-xl font-bold text-blue-300 mt-0.5">{plan.estimated_consumption}</p>
                </div>

                <div className="bg-emerald-500/10 border border-emerald-500/30 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-emerald-400 uppercase font-bold">RECOMMENDED PREP</span>
                  <p className="text-2xl font-extrabold text-emerald-300 mt-0.5">{plan.recommended_preparation}</p>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-amber-400 uppercase font-bold">EXPECTED SURPLUS</span>
                  <p className="text-xl font-bold text-amber-300 mt-0.5">~{plan.expected_surplus}</p>
                </div>
              </div>

              {/* Waste Risk Badge */}
              <div className="flex items-center justify-between bg-slate-950/80 p-3 rounded-xl border border-slate-800">
                <span className="text-xs text-slate-300 font-medium">Estimated Waste Risk Level:</span>
                <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                  plan.waste_risk === 'High' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                  plan.waste_risk === 'Moderate' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                  'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}>
                  {plan.waste_risk} Waste Risk
                </span>
              </div>

              {/* Reasoning */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 text-xs space-y-1">
                <h4 className="font-bold text-slate-200 text-xs uppercase tracking-wider">Calculation Reasoning</h4>
                <div className="text-slate-300 whitespace-pre-line leading-relaxed font-mono text-[11px]">
                  {plan.explanation}
                </div>
              </div>

              {/* Action Suggestion */}
              <div className="bg-teal-500/10 border border-teal-500/20 p-4 rounded-xl text-xs space-y-1 text-teal-200">
                <h4 className="font-bold text-teal-400 text-xs uppercase">Suggested Action</h4>
                <p className="leading-relaxed">
                  "{plan.suggested_action}"
                </p>
              </div>

              {/* Uncertainty Notice */}
              <div className="text-[11px] text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Uncertainty Disclaimer: Actual demand may differ because student attendance and meal consumption can vary. Do not present the result as guaranteed.</span>
              </div>

              {/* Human Review Box */}
              <div className="bg-slate-950 border border-teal-500/30 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Human Review Required
                  </span>
                  <span className="text-[10px] text-slate-400">Final preparation decision remains with the manager.</span>
                </div>

                {decisionState ? (
                  <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-xs text-slate-200 flex items-center justify-between">
                    <span>Selected Choice: <strong className="text-teal-400">{decisionState}</strong></span>
                    <button onClick={() => setDecisionState(null)} className="text-slate-400 hover:text-slate-200 text-[11px] underline">Change</button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDecision("ACCEPT")}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2 rounded-lg transition"
                    >
                      ACCEPT ({plan.recommended_preparation} Meals)
                    </button>
                    <button
                      onClick={() => handleDecision("MODIFY", plan.recommended_preparation)}
                      className="flex-1 bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-slate-950 border border-blue-500/30 font-bold text-xs py-2 rounded-lg transition"
                    >
                      MODIFY
                    </button>
                    <button
                      onClick={() => handleDecision("REJECT")}
                      className="flex-1 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 font-bold text-xs py-2 rounded-lg transition"
                    >
                      REJECT
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
