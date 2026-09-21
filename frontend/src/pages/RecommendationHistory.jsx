import React, { useState, useEffect } from 'react';
import {
  History,
  CheckCircle2,
  Edit3,
  XCircle,
  Clock,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { fetchRecommendations, submitHumanDecision } from '../services/api';

export default function RecommendationHistory() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRec, setSelectedRec] = useState(null);
  const [modifyQty, setModifyQty] = useState(0);

  const loadRecs = async () => {
    try {
      setLoading(true);
      const res = await fetchRecommendations();
      setRecommendations(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecs();
  }, []);

  const handleDecision = async (id, decision, qty = null) => {
    try {
      await submitHumanDecision(id, decision, qty);
      loadRecs();
      setSelectedRec(null);
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center gap-3 text-emerald-400">
          <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Loading Recommendation History...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Recommendations History</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Auditable record of all AI demand predictions, human review decisions, and final preparation quantities.
            </p>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Day / Menu</th>
                <th className="py-3 px-3">Exp. Attendance</th>
                <th className="py-3 px-3">Est. Consumption</th>
                <th className="py-3 px-3">Rec. Prep</th>
                <th className="py-3 px-3">Expected Surplus</th>
                <th className="py-3 px-3">Final Quantity</th>
                <th className="py-3 px-3">Final Decision</th>
                <th className="py-3 px-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recommendations.map((r) => (
                <tr key={r.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 px-3 font-medium text-slate-200">{r.date}</td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-slate-200">{r.day_of_week || 'N/A'}</p>
                    <p className="text-[10px] text-slate-400 truncate max-w-xs">{r.menu || '-'}</p>
                  </td>
                  <td className="py-3 px-3">{r.expected_attendance}</td>
                  <td className="py-3 px-3 text-blue-400">{r.estimated_consumption}</td>
                  <td className="py-3 px-3 font-bold text-emerald-400">{r.recommended_preparation}</td>
                  <td className="py-3 px-3 text-amber-400">+{r.expected_surplus}</td>
                  <td className="py-3 px-3 font-extrabold text-slate-100">
                    {r.final_quantity ? `${r.final_quantity} meals` : '-'}
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                      r.final_decision === 'ACCEPT' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                      r.final_decision === 'MODIFY' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                      r.final_decision === 'REJECT' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                      'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                    }`}>
                      {r.final_decision}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    {r.final_decision === 'PENDING' ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDecision(r.id, 'ACCEPT')}
                          className="bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 p-1 rounded text-[10px] font-bold transition"
                          title="Accept"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => {
                            setSelectedRec(r);
                            setModifyQty(r.recommended_preparation);
                          }}
                          className="bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-slate-950 p-1 rounded text-[10px] font-bold transition"
                          title="Modify"
                        >
                          Modify
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-medium">Logged</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modify Modal */}
      {selectedRec && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-blue-400" />
              Modify Recommendation #{selectedRec.id}
            </h3>
            <p className="text-xs text-slate-400">AI Recommended: {selectedRec.recommended_preparation} meals. Enter final manager decision:</p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Final Preparation Quantity</label>
              <input
                type="number"
                value={modifyQty}
                onChange={(e) => setModifyQty(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm font-bold text-emerald-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setSelectedRec(null)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
              <button
                onClick={() => handleDecision(selectedRec.id, 'MODIFY', modifyQty)}
                className="px-4 py-2 bg-blue-500 text-slate-950 font-bold text-xs rounded-lg"
              >
                Save Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
