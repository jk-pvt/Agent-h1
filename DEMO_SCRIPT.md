# 3-Minute Demonstration Script — FOUNDERMIND AI

**Sample Startup:** CampusWash (AI-powered laundry pickup & delivery for college hostel students at ₹199/month)

- **0:00–0:25 — Problem & Onboarding (`/onboarding`)**  
  Click **Load Sample: CampusWash**, upload `backend/sample_data/campuswash_pitch.txt`, and create the startup profile. Explain how founders waste hours manually auditing decks, pricing, and assumptions.

- **0:25–0:55 — Assumption Intelligence (`/modules/assumptions`)**  
  Click **Run Assumption Analysis**. Show how local Ollama (`mistral` / `qwen2.5`) extracts unverified assumptions (e.g., 80% willingness to pay ₹199/month) and detects the contradiction with the 12-friend survey—without auto-validating anything.

- **0:55–1:25 — Market Intelligence (`/modules/market`)**  
  Show customer pain points, competitor positioning (Local Dhobi vs. UClean), and explicit epistemic labels (`Verified information` vs. `AI-generated interpretation` vs. `Unverified hypothesis`) with research limitations.

- **1:25–1:55 — Decision Simulator & Experiment Engine (`/modules/simulator`, `/modules/experiments`)**  
  Run a deterministic Python pricing scenario (₹199 vs. ₹249/month) and generate a 20-student validation experiment. Point out that the experiment is locked in `Pending Approval`.

- **1:55–2:25 — Human Judgment (`/judgment`)**  
  Challenge an AI assumption, edit the experiment's success criteria (`>= 60% willing to pre-pay ₹199`), and **Approve** it. Show the recorded decision in the Human Judgment Audit Log.

- **2:25–2:45 — Time Saved & PDF Report (`/dashboard`, `/reports`)**  
  Show the Recharts Time-Saved breakdown (including human review & correction time) and download the PDF Intelligence Report.

- **2:45–3:00 — Closing**  
  *FOUNDERMIND AI — AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.*
