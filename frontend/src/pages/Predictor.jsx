import React, { useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  XCircle,
  Info,
  Sliders,
  Cpu
} from 'lucide-react';
import { runPredictor, submitHumanDecision } from '../services/api';

export default function Predictor({ setCurrentPage }) {
  const [formData, setFormData] = useState({
    expected_attendance: 900,
    day_of_week: "Monday",
    menu: "Rice, Sambar, Chicken Curry, Vegetable Subzi",
    safety_buffer: 5.0,
    special_event: "No",
    weather: "Clear",
    historical_avg_attendance: "",
    historical_avg_served: "",
    historical_avg_waste: ""
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [decisionState, setDecisionState] = useState(null);
  const [modifyQty, setModifyQty] = useState(850);
  const [rejectReason, setRejectReason] = useState("");
  const [showModifyInput, setShowModifyInput] = useState(false);
  const [showRejectInput, setShowRejectInput] = useState(false);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setDecisionState(null);
    setShowModifyInput(false);
    setShowRejectInput(false);

    try {
      const payload = {
        expected_attendance: parseInt(formData.expected_attendance) || 0,
        day_of_week: formData.day_of_week,
        menu: formData.menu,
        safety_buffer: parseFloat(formData.safety_buffer) || 5.0,
        special_event: formData.special_event,
        weather: formData.weather,
        historical_avg_attendance: formData.historical_avg_attendance ? intVal(formData.historical_avg_attendance) : null,
        historical_avg_served: formData.historical_avg_served ? intVal(formData.historical_avg_served) : null,
        historical_avg_waste: formData.historical_avg_waste ? floatVal(formData.historical_avg_waste) : null
      };

      const res = await runPredictor(payload);
      setResult(res);
      if (res.recommended_preparation) {
        setModifyQty(res.recommended_preparation);
      }
    } catch (err) {
      alert("Prediction error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const intVal = (val) => parseInt(val) || 0;
  const floatVal = (val) => parseFloat(val) || 0;

  const handleDecision = async (decision, finalQty = null, reason = null) => {
    if (!result?.recommendation_id) return;
    try {
      await submitHumanDecision(result.recommendation_id, decision, finalQty, reason);
      setDecisionState(decision);
      setShowModifyInput(false);
      setShowRejectInput(false);
    } catch (err) {
      alert("Error submitting decision: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">AI Food Demand Predictor</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Deterministic calculations + IBM Granite model interpretation for college canteens.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-xl text-xs font-bold">
          <Cpu className="w-4 h-4" />
          <span>IBM Granite AI Layer</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            Operational Demand Inputs
          </h2>

          <form onSubmit={handlePredict} className="space-y-4">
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
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-100 focus:outline-none focus:border-emerald-500"
                placeholder="e.g. 900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Day of Week *</label>
              <select
                value={formData.day_of_week}
                onChange={(e) => setFormData({ ...formData, day_of_week: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                {days.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Planned Menu *</label>
              <input
                type="text"
                required
                value={formData.menu}
                onChange={(e) => setFormData({ ...formData, menu: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                placeholder="e.g. Rice, Sambar, Chicken, Veg Curry"
              />
            </div>

            {/* Configurable Safety Buffer */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  Safety Buffer (%)
                </label>
                <span className="text-xs font-bold text-emerald-400">{formData.safety_buffer}%</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="12.0"
                step="0.5"
                value={formData.safety_buffer}
                onChange={(e) => setFormData({ ...formData, safety_buffer: parseFloat(e.target.value) })}
                className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Special Event?</label>
                <select
                  value={formData.special_event}
                  onChange={(e) => setFormData({ ...formData, special_event: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="No">No Event</option>
                  <option value="Campus Tech Fest">Campus Tech Fest</option>
                  <option value="Sports Meet">Sports Meet</option>
                  <option value="Midterm Exams">Midterm Exams</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Weather (Optional)</label>
                <select
                  value={formData.weather}
                  onChange={(e) => setFormData({ ...formData, weather: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Clear">Clear / Normal</option>
                  <option value="Rainy">Rainy</option>
                  <option value="Hot">Very Hot</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Executing AI Analysis...' : 'Generate Demand Recommendation'}</span>
            </button>
          </form>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-7 space-y-4">
          {!result && !loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-200">Ready to Estimate Food Demand</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Enter expected attendance and planned menu on the left form to calculate deterministic baseline metrics and generate AI analysis.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-semibold text-emerald-400">Computing deterministic estimate & invoking AI model...</p>
            </div>
          )}

          {result && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
              {/* Calculated Outputs */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  [ CALCULATED ] DETERMINISTIC NUMERICAL ESTIMATES
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl text-center">
                    <p className="text-[11px] font-bold text-emerald-400 tracking-wider uppercase">RECOMMENDED PREPARATION</p>
                    <p className="text-3xl font-extrabold text-emerald-300 mt-1">{result.recommended_preparation}</p>
                    <p className="text-[10px] text-emerald-400/80 font-medium mt-0.5">meals to prepare</p>
                  </div>

                  <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-xl text-center">
                    <p className="text-[11px] font-bold text-blue-400 tracking-wider uppercase">ESTIMATED CONSUMPTION</p>
                    <p className="text-3xl font-extrabold text-blue-300 mt-1">{result.estimated_consumption}</p>
                    <p className="text-[10px] text-blue-400/80 font-medium mt-0.5">meals expected eaten</p>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl text-center">
                    <p className="text-[11px] font-bold text-amber-400 tracking-wider uppercase">EXPECTED SURPLUS</p>
                    <p className="text-3xl font-extrabold text-amber-300 mt-1">~{result.expected_surplus}</p>
                    <p className="text-[10px] text-amber-400/80 font-medium mt-0.5">buffer meals</p>
                  </div>
                </div>
              </div>

              {/* IBM Granite Analysis Layer */}
              <div className="bg-slate-950 border border-blue-500/30 p-4 rounded-xl text-xs space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-blue-400 uppercase text-[11px] flex items-center gap-1.5">
                    <Cpu className="w-4 h-4 text-blue-400" />
                    [ AI ANALYSIS ] NATURAL-LANGUAGE INTERPRETATION
                  </span>
                  <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-bold">
                    {result.granite_model ? `${result.ai_provider === 'gemini' ? 'Google Gemini' : 'IBM Granite'} (${result.granite_model})` : 'Deterministic Engine Fallback'}
                  </span>
                </div>

                <div className="text-slate-200 leading-relaxed font-sans pt-1 whitespace-pre-line">
                  {result.granite_analysis || result.explanation}
                </div>
              </div>

              {/* Assumptions & Uncertainty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-1">
                  <h5 className="font-bold text-slate-200 text-[11px] uppercase">ASSUMPTIONS</h5>
                  <div className="text-slate-400 whitespace-pre-line leading-relaxed text-[11px]">
                    {Array.isArray(result.granite_assumptions) ? result.granite_assumptions.join("\n") : result.assumptions}
                  </div>
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-xl space-y-1 text-amber-200">
                  <h5 className="font-bold text-amber-300 text-[11px] uppercase flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    UNCERTAINTY DISCLAIMER
                  </h5>
                  <p className="text-[11px] leading-relaxed text-amber-200/90">
                    {result.granite_uncertainty || result.uncertainty}
                  </p>
                </div>
              </div>

              {/* Suggested Action */}
              <div className="bg-emerald-500/10 border border-emerald-500/25 p-3.5 rounded-xl text-xs space-y-1 text-emerald-200">
                <h5 className="font-bold text-emerald-400 text-[11px] uppercase">SUGGESTED OPERATIONAL ACTION</h5>
                <p className="text-[11px] leading-relaxed">
                  {result.granite_suggested_action || result.suggested_action}
                </p>
              </div>

              {/* Human-in-the-Loop Review Box */}
              <div className="bg-slate-950 border border-emerald-500/40 p-4 rounded-xl space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    AI recommendation – human review required.
                  </span>
                  <span className="text-[11px] text-slate-400">Final preparation decision remains with the manager.</span>
                </div>

                {decisionState ? (
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs text-slate-200 flex items-center justify-between">
                    <span>Decision Recorded: <strong className="text-emerald-400">{decisionState}</strong></span>
                    <button
                      onClick={() => setDecisionState(null)}
                      className="text-slate-400 hover:text-slate-200 underline text-[11px]"
                    >
                      Change Decision
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={() => handleDecision("ACCEPT")}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>[ ACCEPT ] ({result.recommended_preparation} Meals)</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowModifyInput(true);
                        setShowRejectInput(false);
                      }}
                      className="flex-1 bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-slate-950 border border-blue-500/40 font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>[ MODIFY ]</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowRejectInput(true);
                        setShowModifyInput(false);
                      }}
                      className="flex-1 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40 font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>[ REJECT ]</span>
                    </button>
                  </div>
                )}

                {/* Inline Modify Input */}
                {showModifyInput && (
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2 text-xs">
                    <label className="block text-slate-300 font-semibold">Enter Custom Meal Preparation Quantity:</label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={modifyQty}
                        onChange={(e) => setModifyQty(parseInt(e.target.value) || 0)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-bold w-full"
                      />
                      <button
                        onClick={() => handleDecision("MODIFY", modifyQty)}
                        className="bg-blue-500 text-slate-950 font-bold px-4 py-1.5 rounded-lg shrink-0"
                      >
                        Confirm Modify
                      </button>
                    </div>
                  </div>
                )}

                {/* Inline Reject Input */}
                {showRejectInput && (
                  <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg space-y-2 text-xs">
                    <label className="block text-slate-300 font-semibold">Enter Optional Rejection Reason:</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Reason for rejection (e.g. holiday schedule)"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 w-full"
                      />
                      <button
                        onClick={() => handleDecision("REJECT", null, rejectReason)}
                        className="bg-rose-500 text-white font-bold px-4 py-1.5 rounded-lg shrink-0"
                      >
                        Confirm Reject
                      </button>
                    </div>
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
