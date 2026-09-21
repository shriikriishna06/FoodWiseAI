import React, { useState } from 'react';
import { Leaf, Shield, User, ChevronRight, CheckCircle2 } from 'lucide-react';

export default function Login({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState("College Canteen Manager");
  const [userName, setUserName] = useState("Alex Morgan");

  const roles = [
    { title: "College Canteen Manager", desc: "Primary user: Daily demand planning, kitchen prep approvals, & waste reduction.", icon: User, primary: true },
    { title: "College Administration", desc: "Secondary user: Sustainability metrics review, monthly waste reporting, & SDG auditing.", icon: Shield },
    { title: "Canteen Staff", desc: "Secondary user: Kitchen batch log entry, meal serving counts, & food collection.", icon: Leaf },
    { title: "Food Procurement Staff", desc: "Secondary user: Raw ingredient purchasing, inventory planning, & supplier orders.", icon: CheckCircle2 }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ name: userName || "Alex Morgan", role: selectedRole, email: "manager@collegecanteen.edu" });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background glow decorations */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 p-0.5 shadow-xl shadow-emerald-500/20 mb-3">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Leaf className="w-7 h-7 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center justify-center gap-2">
            FOODWISE <span className="text-emerald-400 font-extrabold text-sm bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">AI</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">"Smarter Food Planning. Less Waste."</p>

          <div className="mt-3 inline-flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-full px-3 py-1 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            1M1B Virtual Internship • IBM SkillsBuild & AICTE
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl shadow-slate-950/80">
          <h2 className="text-base font-bold text-slate-200 mb-1">Select User Role to Enter System</h2>
          <p className="text-xs text-slate-400 mb-4">Choose your workflow persona to access FoodWise AI decision-support tools.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Manager Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">Select Role</label>
              {roles.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.title;
                return (
                  <div
                    key={r.title}
                    onClick={() => setSelectedRole(r.title)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-slate-100 shadow-sm'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                        <span className="text-xs font-semibold">{r.title}</span>
                      </div>
                      {r.primary && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 pl-6">{r.desc}</p>
                  </div>
                );
              })}
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-3 rounded-xl transition flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <span>Access FoodWise AI Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="mt-6 text-center text-[11px] text-slate-500 space-y-1">
          <p>SDG 12: Responsible Consumption & Production • SDG 13: Climate Action</p>
          <p>Human-in-the-Loop decision support system for college canteen managers.</p>
        </div>
      </div>
    </div>
  );
}
