import React, { useState, useEffect } from 'react';
import {
  Database,
  PlusCircle,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  Search,
  Filter
} from 'lucide-react';
import { fetchHistoricalRecords, createHistoricalRecord, importCSVRecords } from '../services/api';

export default function HistoricalData() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dayFilter, setDayFilter] = useState("ALL");

  // Form state
  const [formData, setFormData] = useState({
    date: new Date().toLocaleDateString('sv-SE'),
    attendance: '',
    meals_prepared: '',
    meals_served: '',
    menu: "",
    special_event: "No"
  });

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [csvFile, setCsvFile] = useState(null);
  const [csvStatus, setCsvStatus] = useState(null);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const res = await fetchHistoricalRecords();
      setRecords(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleAddRecord = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    const att = parseInt(formData.attendance);
    const prep = parseInt(formData.meals_prepared);
    const srv = parseInt(formData.meals_served);

    // Validation checks
    if (att < 0) {
      setFormError("Validation Error: Attendance cannot be negative.");
      return;
    }
    if (prep < 0) {
      setFormError("Validation Error: Meals Prepared cannot be negative.");
      return;
    }
    if (srv < 0) {
      setFormError("Validation Error: Meals Served cannot be negative.");
      return;
    }
    if (srv > prep) {
      setFormError(`Validation Error: Meals Served (${srv}) cannot exceed Meals Prepared (${prep}).`);
      return;
    }

    try {
      await createHistoricalRecord({
        date: formData.date,
        attendance: att,
        meals_prepared: prep,
        meals_served: srv,
        menu: formData.menu,
        special_event: formData.special_event
      });
      setFormSuccess("Record successfully saved and validated!");
      loadRecords();
      setTimeout(() => setFormSuccess(""), 4000);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleCSVUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) return;
    setCsvStatus({ type: 'info', message: 'Validating and uploading CSV records...' });
    try {
      const res = await importCSVRecords(csvFile);
      setCsvStatus({
        type: res.errors?.length ? 'error' : 'success',
        errors: res.errors,
        message: res.message + (res.errors?.length > 0 ? ` (${res.errors.length} skipped rows)` : '')
      });
      loadRecords();
    } catch (err) {
      setCsvStatus({ type: 'error', message: err.message });
    }
  };

  const handleCSVExport = () => {
    window.open("http://localhost:8000/api/records/export-csv", "_blank");
  };

  // Filter records
  const filteredRecords = records.filter(r => {
    const matchesSearch = r.menu.toLowerCase().includes(searchTerm.toLowerCase()) || r.date.includes(searchTerm);
    const matchesDay = dayFilter === "ALL" || r.day_of_week === dayFilter;
    return matchesSearch && matchesDay;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Historical Canteen Records</h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Manual record entry, automatic waste calculation, and validated CSV import/export capabilities.
              </p>
            </div>
          </div>

          <button
            onClick={handleCSVExport}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl transition shrink-0"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form & CSV Upload Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Manual Entry Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-emerald-400" />
              Add Canteen Record
            </h2>

            {formError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAddRecord} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Day of week</label>
                  <output className="block py-1.5 text-slate-300">
                    {formData.date && new Date(formData.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' })}
                  </output>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Expected Attendance *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.attendance}
                  onChange={(e) => setFormData({ ...formData, attendance: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Meals Prepared *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.meals_prepared}
                    onChange={(e) => setFormData({ ...formData, meals_prepared: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Meals Served *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.meals_served}
                    onChange={(e) => setFormData({ ...formData, meals_served: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between text-[11px] text-slate-400">
                <span>Calculated Waste: <strong className="text-amber-400">{Math.max(0, parseInt(formData.meals_prepared || 0) - parseInt(formData.meals_served || 0))} meals</strong></span>
                <span>Waste %: <strong className="text-emerald-400">{formData.meals_prepared > 0 ? ((Math.max(0, formData.meals_prepared - formData.meals_served)/formData.meals_prepared)*100).toFixed(1) : 0}%</strong></span>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Menu *</label>
                <input
                  type="text"
                  required
                  value={formData.menu}
                  onChange={(e) => setFormData({ ...formData, menu: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Special Event</label>
                <input
                  type="text"
                  value={formData.special_event}
                  onChange={(e) => setFormData({ ...formData, special_event: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  placeholder="e.g. No or Sports Meet"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs py-2.5 rounded-xl transition"
              >
                Validate & Save Record
              </button>
            </form>
          </div>

          {/* CSV Import */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3 text-xs">
            <h3 className="font-bold text-slate-100 flex items-center gap-2">
              <Upload className="w-4 h-4 text-blue-400" />
              Batch CSV Import
            </h3>
            <p className="text-slate-400 text-[11px]">
              Record one row per service. Use YYYY-MM-DD dates and count prepared and served meals in the same units.{' '}
              <a href={import.meta.env.BASE_URL + 'canteen-records-template.csv'} download className="underline text-blue-300">Download blank CSV template</a>
            </p>

            {csvStatus && (
              <div className={`p-2.5 rounded-lg border text-[11px] ${
                csvStatus.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                {csvStatus.message}
                {csvStatus.errors?.length > 0 && (
                  <details className="mt-1"><summary>View skipped rows</summary>
                    <ul>{csvStatus.errors.map(error => <li key={error}>{error}</li>)}</ul>
                  </details>
                )}
              </div>
            )}

            <form onSubmit={handleCSVUpload} className="space-y-2">
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setCsvFile(e.target.files[0])}
                className="w-full text-slate-400 text-[11px] file:bg-slate-800 file:border-0 file:rounded-lg file:px-3 file:py-1.5 file:text-slate-200 file:mr-2 cursor-pointer"
              />
              <button
                type="submit"
                disabled={!csvFile}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold py-2 rounded-lg transition disabled:opacity-50"
              >
                Validate & Import CSV File
              </button>
            </form>
          </div>
        </div>

        {/* Records Table Column */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-100">Database Records ({records.length})</h2>
              <p className="text-xs text-slate-400">All historical canteen records stored in SQLite database</p>
            </div>

            {/* Filter controls */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search menu or date..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 w-44 focus:outline-none"
                />
              </div>

              <select
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300"
              >
                <option value="ALL">All Days</option>
                {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[550px] overflow-y-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Day</th>
                  <th className="py-3 px-3">Attend.</th>
                  <th className="py-3 px-3">Prepared</th>
                  <th className="py-3 px-3">Served</th>
                  <th className="py-3 px-3">Wasted</th>
                  <th className="py-3 px-3">Waste %</th>
                  <th className="py-3 px-3">Menu</th>
                  <th className="py-3 px-3">Type</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-2.5 px-3 font-medium text-slate-200">{r.date}</td>
                    <td className="py-2.5 px-3 text-slate-400">{r.day_of_week}</td>
                    <td className="py-2.5 px-3">{r.attendance}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-200">{r.meals_prepared}</td>
                    <td className="py-2.5 px-3 text-blue-400">{r.meals_served}</td>
                    <td className="py-2.5 px-3 font-semibold text-amber-400">{r.meals_wasted}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        r.waste_percentage > 6.0 ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {r.waste_percentage}%
                      </span>
                    </td>
                    <td className="py-2.5 px-3 max-w-xs truncate text-slate-300">{r.menu}</td>
                    <td className="py-2.5 px-3">
                      {r.is_demo ? (
                        <span className="bg-amber-500/10 text-amber-400 text-[10px] px-1.5 py-0.5 rounded border border-amber-500/20 font-mono">
                          Demo
                        </span>
                      ) : (
                        <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">
                          Entered
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
