# FoodWise AI — 5-to-7 Minute Live Demo Script 🍲🤖

> **1M1B AI for Sustainability Virtual Internship Project**  
> **In Collaboration with IBM SkillsBuild & AICTE**  
> **Primary SDG**: SDG 12 – Responsible Consumption and Production  
> **Secondary SDG**: SDG 13 – Climate Action  

---

## ⏱️ Demo Overview & Timeline (Total: 6 Minutes)

| Time | Section | Key Topic & Action |
| --- | --- | --- |
| **0:00 - 0:45** | 1. Introduction & Problem Statement | Explain college canteen food waste problem & SDG 12 alignment. |
| **0:45 - 1:30** | 2. System Architecture & IBM Technologies | Highlight IBM Granite (`ibm/granite-3-8b-instruct`) and IBM BOB workflow. |
| **1:30 - 2:45** | 3. Live Dashboard & Plan Tomorrow | Walk through metrics, charts, and run Tomorrow's Demand Prediction. |
| **2:45 - 3:45** | 4. Human Review & Decision Audit Trail | Demonstrate Human-in-the-Loop (`ACCEPT`, `MODIFY`, `REJECT`) actions. |
| **3:45 - 4:45** | 5. AI Assistant & Waste Analysis | Ask conversational queries grounded in database stats + RAG documents. |
| **4:45 - 5:30** | 6. Executive Weekly AI Report | Show automated Granite-generated weekly summary export. |
| **5:30 - 6:00** | 7. Responsible AI, Limitations & Conclusion | Summarize ethical safeguards, privacy, and future roadmap. |

---

## 📜 Step-by-Step Script & Talking Points

### Step 1: Introduction & Problem Statement (0:00 - 0:45)
* **Presenter**: "Good morning / afternoon everyone. Welcome to our presentation of **FoodWise AI**, an AI-powered sustainability decision-support system built for the 1M1B AI for Sustainability Virtual Internship in collaboration with IBM SkillsBuild and AICTE."
* **Presenter**: "College canteens face a major daily challenge: preparing food based on rough attendance guesses. Over-preparation leads to huge food waste, financial losses, and indirect carbon emissions in landfills."
* **Presenter**: "FoodWise AI addresses **UN SDG 12 (Responsible Consumption and Production)** Target 12.3 and **SDG 13 (Climate Action)** by helping canteen managers estimate demand accurately while keeping the final preparation decision strictly in human hands."

---

### Step 2: System Architecture & IBM Technologies (0:45 - 1:30)
* **Presenter**: "Our system is developed using **IBM BOB** as the primary development and AI workflow environment."
* **Presenter**: "For natural language intelligence, we integrate **IBM Granite (`ibm/granite-3-8b-instruct`)** running on **IBM watsonx.ai**."
* **Presenter**: "Importantly, FoodWise AI separates **deterministic mathematical calculations** from **IBM Granite natural-language explanations**. If network connectivity to IBM Cloud is unavailable, our backend seamlessly falls back to data-backed mathematical calculations with explicit status notices."

---

### Step 3: Live Dashboard & Plan Tomorrow (1:30 - 2:45)
* **[Action]**: Click on the **Dashboard** tab. Point out the **IBM Granite Status Badge**.
* **Presenter**: "Here on our central Dashboard, you can see real-time canteen operational metrics: Expected Attendance, Recommended Preparation, Estimated Consumption, and Expected Surplus."
* **Presenter**: "The status badge clearly indicates whether IBM Granite is connected via real API generation test or operating in deterministic fallback mode."
* **[Action]**: Click on **Plan Tomorrow** in the sidebar. Enter:
  * **Expected Attendance**: `900`
  * **Day of Week**: `Monday`
  * **Menu**: `Rice, Sambar, Chicken Curry`
  * **Safety Buffer**: `5%`
  * Click **"Generate Demand Recommendation"**.
* **Presenter**: "Notice the immediate output: The deterministic engine calculates 816 estimated meals and recommends 857 prepared meals. Below it, IBM Granite provides a natural-language breakdown explaining the evidence, assumptions, uncertainty factors, and suggested batch cooking steps."

---

### Step 4: Human Review & Decision Audit Trail (2:45 - 3:45)
* **[Action]**: Point out the **HUMAN REVIEW ACTIONS** card on the Dashboard or Recommendation Result.
* **Presenter**: "In alignment with our Responsible AI framework, the AI does **not** automatically make decisions or send kitchen orders. The canteen manager must explicitly choose to **ACCEPT**, **MODIFY**, or **REJECT** the recommendation."
* **[Action]**: Click **ACCEPT** (or **MODIFY** with custom quantity 850).
* **Presenter**: "This choice is immediately recorded in our **Recommendation History** database, providing a transparent audit log of AI suggestions versus final human decisions."

---

### Step 5: AI Assistant & Waste Analysis (3:45 - 4:45)
* **[Action]**: Click on **FoodWise AI Assistant** in the sidebar.
* **[Action]**: Click the sample prompt: *"Why was food waste high this week?"* or type it.
* **Presenter**: "The FoodWise AI Assistant is powered by IBM Granite and augmented with RAG (Retrieval-Augmented Generation) sustainability documents. It analyzes actual database records and explains that Thursdays recorded the highest waste over history."
* **[Action]**: Click on **Waste Analysis** page. Show the interactive charts: Waste Trend over time, Prepared vs Served, and Attendance vs Consumption.

---

### Step 6: Executive Weekly AI Report (4:45 - 5:30)
* **[Action]**: Click on **Weekly Report** page.
* **Presenter**: "Canteen administrators and college auditors need executive summaries. With one click, IBM Granite synthesizes the weekly database records into a structured report covering Weekly Summary, Key Observations, Limitations, and Recommendations."
* **[Action]**: Click **"Print / Save Report"** to show presentation readiness.

---

### Step 7: Responsible AI & Conclusion (5:30 - 6:00)
* **[Action]**: Click on **Responsible AI** page.
* **Presenter**: "FoodWise AI adheres strictly to 4 core Responsible AI pillars: **Fairness** (no demographic profiling), **Transparency** (explicit calculation math & assumptions), **Ethics** (no unverified guarantee claims), and **Privacy** (zero PII collected)."
* **Presenter**: "In summary, FoodWise AI empowers canteen managers with data-backed, explainable decision support to eliminate unnecessary food waste. Thank you!"

---

## 🎯 Tips for Presenters
1. Keep the browser open in full screen mode on high resolution (1080p).
2. Ensure backend server (`uvicorn app.main:app`) and frontend (`npm run dev`) are running before starting.
3. If internet is offline or IBM API key is unconfigured, explain the **Deterministic Fallback Engine** capability as a robust fault-tolerant design feature.
