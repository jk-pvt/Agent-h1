# FOUNDERMIND AI

**AI-Powered Founder Intelligence & Decision Support System**  
**Tagline:** *AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.*  
**Competition:** AI Agents for Founders Challenge — HETIC 2026

## What It Does
FOUNDERMIND AI helps early-stage founders turn scattered pitch decks, assumptions, meeting notes, and investor feedback into structured, evidence-backed decisions—while **preserving human decision-making authority** at every step.

### Six Interconnected Modules
1. **Assumption Intelligence:** Extracts business assumptions, detects contradictions across uploaded documents, and flags unsupported claims.
2. **Market Intelligence:** Separates verified facts from AI interpretations and unverified hypotheses with explicit source attribution.
3. **Decision Simulator:** Runs deterministic Python unit-economics and pricing sensitivity scenarios (never LLM-invented math).
4. **Experiment Engine:** Converts uncertain assumptions into low-cost validation experiments gated by founder approval.
5. **Founder Operations:** Extracts meeting decisions and separates confirmed commitments from casual discussions and missing deadlines.
6. **Investor Intelligence:** Separates explicit investor feedback from AI hypotheses and generates follow-up prep questions.

### Key System Guarantees
- **Mandatory Human Judgment Gates:** Approve, Reject, Challenge, Edit, or Request Additional Evidence with full DB audit history.
- **Honest Time-Saved Analytics:** `Time Saved = Manual Time - (AI Processing + Human Review + Correction)`.
- **Equal Access AI Policy:** 100% free local open-weight inference via Ollama (`mistral` / `qwen2.5:3b`) with zero paid API credits at runtime.

## Quick Start
See [INSTALLATION.md](./INSTALLATION.md) for full setup, or run:
- Backend: `cd backend && source venv/bin/activate && uvicorn app.main:app --reload --port 8000`
- Frontend: `cd frontend && npm run dev`
- Open `http://localhost:3000`

## Documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [AI_DISCLOSURE.md](./AI_DISCLOSURE.md)
- [HUMAN_JUDGMENT.md](./HUMAN_JUDGMENT.md)
- [RESPONSIBLE_AI.md](./RESPONSIBLE_AI.md)
- [TIME_SAVED_REPORT.md](./TIME_SAVED_REPORT.md)
- [DEMO_SCRIPT.md](./DEMO_SCRIPT.md)
