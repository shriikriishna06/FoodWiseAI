const API_BASE = "http://localhost:8000/api";

export async function fetchDashboardStats() {
  try {
    const res = await fetch(`${API_BASE}/dashboard/stats`);
    if (!res.ok) throw new Error("Failed to fetch dashboard stats");
    return await res.json();
  } catch (err) {
    console.error("API error:", err);
    throw err;
  }
}

export async function fetchAIStatus() {
  try {
    const res = await fetch(`${API_BASE}/ai/status`);
    if (!res.ok) throw new Error("Failed to fetch AI status");
    return await res.json();
  } catch (err) {
    console.error("API error:", err);
    throw err;
  }
}

export async function fetchGeminiStatus() {
  try {
    const res = await fetch(`${API_BASE}/gemini/status`);
    if (!res.ok) throw new Error("Failed to fetch Gemini status");
    return await res.json();
  } catch (err) {
    console.error("API error:", err);
    throw err;
  }
}

export async function resetDemoData() {
  const res = await fetch(`${API_BASE}/demo/reset`, { method: "POST" });
  if (!res.ok) throw new Error("Failed to reset demo data");
  return await res.json();
}

export async function runPredictor(payload) {
  const res = await fetch(`${API_BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.detail || "Prediction request failed");
  }
  return await res.json();
}

export async function runTomorrowPlanner(payload) {
  const res = await fetch(`${API_BASE}/planner`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Planner request failed");
  return await res.json();
}

export async function fetchHistoricalRecords() {
  const res = await fetch(`${API_BASE}/records`);
  if (!res.ok) throw new Error("Failed to fetch historical records");
  return await res.json();
}

export async function createHistoricalRecord(payload) {
  const res = await fetch(`${API_BASE}/records`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.detail || "Failed to create record");
  }
  return await res.json();
}

export async function importCSVRecords(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/records/import-csv`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.detail || "CSV import failed");
  }
  return await res.json();
}

export async function fetchWasteAnalysis() {
  const res = await fetch(`${API_BASE}/waste-analysis`);
  if (!res.ok) throw new Error("Failed to fetch waste analysis");
  return await res.json();
}

export async function askWasteAnalysisQuery(query) {
  const res = await fetch(`${API_BASE}/waste-analysis/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error("Query processing failed");
  return await res.json();
}

export async function sendChatMessage(message, history = []) {
  const res = await fetch(`${API_BASE}/assistant/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  if (!res.ok) throw new Error("Chat request failed");
  return await res.json();
}

export async function fetchWeeklyReport() {
  const res = await fetch(`${API_BASE}/reports/weekly`);
  if (!res.ok) throw new Error("Failed to generate weekly report");
  return await res.json();
}

export async function fetchRecommendations() {
  const res = await fetch(`${API_BASE}/recommendations`);
  if (!res.ok) throw new Error("Failed to fetch recommendations");
  return await res.json();
}

export async function submitHumanDecision(id, decision, final_quantity = null, rejection_reason = null) {
  const res = await fetch(`${API_BASE}/recommendations/${id}/decision`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision, final_quantity, rejection_reason }),
  });
  if (!res.ok) throw new Error("Failed to submit decision");
  return await res.json();
}
