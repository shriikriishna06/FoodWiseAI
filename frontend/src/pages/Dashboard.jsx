import React, { useState, useEffect } from 'react';
import {
  Users,
  UtensilsCrossed,
  TrendingDown,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  Edit3,
  XCircle,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import MetricCard from '../components/MetricCard';
import { fetchDashboardStats, submitHumanDecision } from '../services/api';

export default function Dashboard({ setCurrentPage }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [decisionState, setDecisionState] = useState(null);
  const [modifyModalOpen, setModifyModalOpen] = useState(false);
  const [modifyQty, setModifyQty] = useState(850);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectModalOpen, setRejectModalOpen] = useState(false);

  const loadStats = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      const res = await fetchDashboardStats();
      setData(res);
      if (res.latest_recommendation) {
        setDecisionState(res.latest_recommendation.final_decision);
      }
    } catch (err) {
      console.error(err);
      setErrorMessage(err.message || 'Unable to load canteen overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleDecision = async (decision, finalQty = null, reason = null) => {
    if (!data?.latest_recommendation?.id) return;
    try {
      await submitHumanDecision(data.latest_recommendation.id, decision, finalQty, reason);
      setDecisionState(decision);
      setModifyModalOpen(false);
      setRejectModalOpen(false);
      loadStats();
    } catch (err) {
      alert("Error submitting decision: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-emerald-400">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Loading canteen overview...</span>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div role="alert" className="bg-slate-900 border border-rose-500/30 rounded-2xl p-6 text-center">
        <p className="text-sm text-rose-300">{errorMessage}</p>
        <button
          onClick={loadStats}
          className="mt-4 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold px-4 py-2 rounded-lg"
        >
          Try again
        </button>
      </div>
    );
  }

  const cards = data?.cards || {};
  const latestRec = data?.latest_recommendation;
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Canteen overview</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">A quick view of meal planning and recorded food waste.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage('predictor')}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-lg shadow-emerald-500/15"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Plan meals</span>
          </button>
        </div>
      </div>

      {/* Current planning metrics */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs px-1">
          <span className="font-bold text-slate-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Meal forecast
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Expected Attendance"
            value={cards.expected_attendance ?? "—"}
            unit={cards.expected_attendance == null ? "" : "students"}
            subtitle={latestRec ? "Expected for the selected day" : "Create a plan to see a forecast"}
            icon={Users}
            color="blue"
          />
          <MetricCard
            title="Recommended Preparation"
            value={cards.recommended_preparation ?? "—"}
            unit={cards.recommended_preparation == null ? "" : "meals"}
            subtitle={latestRec ? "Suggested amount to cook" : "Create a plan to see a suggestion"}
            icon={UtensilsCrossed}
            color="emerald"
          />
          <MetricCard
            title="Estimated Consumption"
            value={cards.estimated_consumption ?? "—"}
            unit={cards.estimated_consumption == null ? "" : "meals"}
            subtitle={latestRec ? "Estimated from past records" : "No estimate yet"}
            icon={TrendingDown}
            color="purple"
          />
          <MetricCard
            title="Expected Surplus"
            value={cards.expected_surplus ?? "—"}
            unit={cards.expected_surplus == null ? "" : "meals"}
            subtitle={latestRec ? "Preparation buffer above expected servings" : "No estimate yet"}
            icon={AlertCircle}
            color="amber"
          />
        </div>
      </div>

      {/* Latest meal plan and manager review */}
      {latestRec ? (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-slate-100">Latest meal plan</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Status:</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
              decisionState === 'ACCEPT' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' :
              decisionState === 'MODIFY' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
              decisionState === 'REJECT' ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' :
              'bg-amber-500/20 text-amber-300 border-amber-500/30 animate-pulse'
            }`}>
              {decisionState || 'PENDING REVIEW'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Day and menu</p>
            <p className="text-sm font-semibold text-slate-200 mt-0.5">{latestRec.day_of_week} • {latestRec.menu}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-emerald-400 uppercase">Suggested preparation</p>
            <p className="text-lg font-bold text-emerald-400">{latestRec.recommended_preparation} meals</p>
          </div>
          <div>
            <p className="text-[11px] font-bold text-amber-400 uppercase">Suggested buffer</p>
            <p className="text-sm font-semibold text-amber-400">{latestRec.expected_surplus} meals</p>
          </div>
        </div>

        {['ACCEPT', 'MODIFY'].includes(latestRec.final_decision) && (
          <p className="text-sm font-semibold text-emerald-300">Final preparation quantity: {latestRec.final_quantity} meals</p>
        )}

        {/* Human Review Decision Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            Review the meal plan and choose an action:
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDecision("ACCEPT")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                decisionState === 'ACCEPT'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 border border-emerald-500/40 hover:text-slate-950'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Use plan ({latestRec.recommended_preparation} meals)</span>
            </button>

            <button
              onClick={() => {
                setModifyQty(latestRec.final_decision === 'MODIFY' ? latestRec.final_quantity : latestRec.recommended_preparation);
                setModifyModalOpen(true);
              }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                decisionState === 'MODIFY'
                  ? 'bg-blue-500 text-slate-950 shadow-md shadow-blue-500/20'
                  : 'bg-blue-500/20 hover:bg-blue-500 text-blue-300 border border-blue-500/40 hover:text-slate-950'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span>Modify</span>
            </button>

            <button
              onClick={() => setRejectModalOpen(true)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
                decisionState === 'REJECT'
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                  : 'bg-rose-500/20 hover:bg-rose-500 text-rose-300 border border-rose-500/40 hover:text-white'
              }`}
            >
              <XCircle className="w-4 h-4" />
              <span>Reject</span>
            </button>
          </div>
        </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-100">No meal plan yet</h3>
            <p className="text-xs text-slate-400 mt-1">Create a plan to see a forecast here.</p>
          </div>
          <button
            onClick={() => setCurrentPage('predictor')}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition"
          >
            Plan meals
          </button>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Food Waste Trend */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100">Food Waste Trend over Time</h3>
              <p className="text-xs text-slate-400">Daily wasted meals recorded across canteen operational days</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.charts?.waste_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(str) => str.slice(5)} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }} />
                <Line type="monotone" dataKey="wasted" name="Meals Wasted" stroke="#f59e0b" strokeWidth={2} dot={{ r: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Meals Prepared vs Meals Served */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100">Meals Prepared vs Meals Served</h3>
              <p className="text-xs text-slate-400">Comparison of kitchen output vs actual student consumption</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.charts?.prepared_vs_served || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickFormatter={(str) => str.slice(5)} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px', color: '#cbd5e1' }} />
                <Bar dataKey="prepared" name="Prepared" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="served" name="Served" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Modify Modal */}
      {modifyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-blue-400" />
              Modify Preparation Quantity
            </h3>
            <p className="text-xs text-slate-400">Enter the customized meal quantity determined by the canteen manager:</p>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Final Preparation Quantity (Meals)</label>
              <input
                type="number"
                value={modifyQty}
                min="0"
                onChange={(e) => setModifyQty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-emerald-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setModifyModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                disabled={modifyQty === "" || !Number.isInteger(Number(modifyQty)) || Number(modifyQty) < 0}
                onClick={() => handleDecision("MODIFY", Number(modifyQty))}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-500 hover:bg-blue-600 text-slate-950"
              >
                Save Modified Decision
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-400" />
              Reject this meal plan
            </h3>
            <p className="text-xs text-slate-400">Optionally provide a reason for rejecting this recommendation:</p>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Rejection Reason / Operational Constraint</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                placeholder="e.g., Severe rain storm expected, campus closed early."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDecision("REJECT", null, rejectReason)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
