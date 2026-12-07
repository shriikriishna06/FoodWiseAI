import React, { useState } from 'react';
import {
  BrainCircuit,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  XCircle,
  Sliders,
  Lightbulb
} from 'lucide-react';
import { runPredictor, submitHumanDecision } from '../services/api';

export default function Predictor() {
  const [formData, setFormData] = useState({
    expected_attendance: 900,
    day_of_week: "Monday",
    menu: "Rice, Sambar, Chicken Curry, Veg Subzi",
    safety_buffer: 5.0,
    special_event: "No"
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [decisionState, setDecisionState] = useState(null);
  const [modifyQty, setModifyQty] = useState(850);
  const [rejectReason, setRejectReason] = useState("");
  const [showModifyInput, setShowModifyInput] = useState(false);
  const [showRejectInput, setShowRejectInput] = useState(false);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const menus = [
    "Rice, Sambar, Chicken Curry, Veg Subzi",
    "Rice, Rasam, Fish Fry, Potato Poriyal",
    "Chapati, Dal Tadka, Mix Veg, Curd Rice",
    "Roti, Paneer Butter Masala, Jeera Rice",
    "Special Biryani, Raita, Egg Curry, Gravy",
    "Veg Pulao, Paneer Masala, Salad",
    "Variety Rice (Lemon/Tomato), Curd Rice, Kootu",
    "Rice, Kara Kuzhambu, Eggplant Fry, Appalam",
    "Ghee Rice, Chicken Chukka, Veg Kurma, Payasam",
    "Veg Fried Rice, Manchurian, Spring Roll",
    "Light Meal: Lemon Rice, Upma, Chutney",
    "Pongal, Vadai, Sambar, Coffee"
  ];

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
        safety_buffer: Number(formData.safety_buffer),
        special_event: formData.special_event
      };

      const res = await runPredictor(payload);
      setResult(res);
      if (res.recommended_preparation != null) {
        setModifyQty(res.recommended_preparation);
      }
    } catch (err) {
      alert("Prediction error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (decision, finalQty = null, reason = null) => {
    if (!result?.recommendation_id) return;
    try {
      const saved = await submitHumanDecision(result.recommendation_id, decision, finalQty, reason);
      setDecisionState(saved.recommendation);
      setShowModifyInput(false);
      setShowRejectInput(false);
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
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Plan meals</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Estimate how many meals to prepare using expected attendance and past canteen records.
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-xl text-xs font-bold">
          <span>Meal planning</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <h2 className="text-base font-bold text-slate-100 mb-4 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            Plan details
          </h2>

          <form onSubmit={handlePredict} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Expected attendance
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
              <label className="block text-xs font-semibold text-slate-300 mb-1">Day</label>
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
              <label className="block text-xs font-semibold text-slate-300 mb-1">Planned menu</label>
              <select
                value={formData.menu}
                onChange={(e) => setFormData({ ...formData, menu: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              >
                {menus.map((menu) => (
                  <option key={menu} value={menu}>{menu}</option>
                ))}
              </select>
            </div>

            {/* Configurable Safety Buffer */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  Extra meals buffer
                </label>
                <span className="text-xs font-bold text-emerald-400">{formData.safety_buffer}%</span>
              </div>
              <input
                type="range"
                aria-label="Extra meals buffer percentage"
                min="0"
                max="20"
                step="0.5"
                value={formData.safety_buffer}
                onChange={(e) => setFormData({ ...formData, safety_buffer: parseFloat(e.target.value) })}
                className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Special event</label>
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

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Preparing estimate...' : 'Estimate meals'}</span>
            </button>
          </form>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-7 space-y-4">
          {!result && !loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-200">Ready to plan</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Add expected attendance, day, and menu to get a meal preparation estimate.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-xs font-semibold text-emerald-400">Preparing your estimate...</p>
            </div>
          )}

          {result?.status === 'insufficient_data' && (
            <p role="status" className="p-5 text-sm text-amber-300">{result.message} Add a record in Canteen Records.</p>
          )}
          {result?.status === 'success' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5">
              {/* Calculated Outputs */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  MEAL PLAN
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-xl text-center">
                    <p className="text-[11px] font-bold text-emerald-400 tracking-wider uppercase">Prepare</p>
                    <p className="text-3xl font-extrabold text-emerald-300 mt-1">{result.recommended_preparation}</p>
                    <p className="text-[10px] text-emerald-400/80 font-medium mt-0.5">meals to prepare</p>
                  </div>

                  <div className="bg-blue-500/10 border border-blue-500/30 p-4 rounded-xl text-center">
                    <p className="text-[11px] font-bold text-blue-400 tracking-wider uppercase">Expected to be served</p>
                    <p className="text-3xl font-extrabold text-blue-300 mt-1">{result.estimated_consumption}</p>
                    <p className="text-[10px] text-blue-400/80 font-medium mt-0.5">estimated servings</p>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl text-center">
                    <p className="text-[11px] font-bold text-amber-400 tracking-wider uppercase">Extra meals</p>
                    <p className="text-3xl font-extrabold text-amber-300 mt-1">~{result.expected_surplus}</p>
                    <p className="text-[10px] text-amber-400/80 font-medium mt-0.5">buffer meals</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-xs space-y-2">
                <h5 className="font-bold text-slate-200 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-400" />
                  Planning note
                </h5>
                <p className="text-slate-300 leading-relaxed">
                  Suggested preparation for {result.day_of_week} ({result.menu}):{" "}
                  <strong>{result.recommended_preparation} meals</strong>.
                </p>
                <p className="text-slate-300 leading-relaxed">
                  Based on past canteen records and the details entered, approximately{" "}
                  {result.estimated_consumption} meals are expected to be served. This suggestion
                  includes a {result.safety_buffer}% buffer ({result.expected_surplus} extra meals).
                </p>
                <p className="text-slate-400 leading-relaxed">
                  {result.prediction_method === 'random_forest' ? 'Random Forest forecast' : 'Historical rate estimate'}. {result.demo_record_count} of {result.historical_records} records are demo data.
                </p>
                <p className="text-slate-400 leading-relaxed">
                  This is an estimate, not a guarantee. Review it against today's conditions before preparing food.
                </p>
              </div>

              {/* Human-in-the-Loop Review Box */}
              <div className="bg-slate-950 border border-emerald-500/40 p-4 rounded-xl space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Review the estimate before confirming.
                  </span>
                  <span className="text-[11px] text-slate-400">Final preparation decision remains with the manager.</span>
                </div>

                {decisionState ? (
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 text-xs text-slate-200 flex items-center justify-between">
                    <span>Decision Recorded: <strong className="text-emerald-400">{decisionState.final_decision}</strong>{decisionState.final_quantity != null && ` (${decisionState.final_quantity} meals)`}</span>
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
                      <span>Use this plan ({result.recommended_preparation} Meals)</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowModifyInput(true);
                        setShowRejectInput(false);
                      }}
                      className="flex-1 bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-slate-950 border border-blue-500/40 font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Modify plan</span>
                    </button>

                    <button
                      onClick={() => {
                        setShowRejectInput(true);
                        setShowModifyInput(false);
                      }}
                      className="flex-1 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40 font-bold text-xs py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject plan</span>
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
                        min="0"
                        onChange={(e) => setModifyQty(e.target.value)}
                        className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 font-bold w-full"
                      />
                      <button
                        disabled={modifyQty === "" || !Number.isInteger(Number(modifyQty)) || Number(modifyQty) < 0}
                        onClick={() => handleDecision("MODIFY", Number(modifyQty))}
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
