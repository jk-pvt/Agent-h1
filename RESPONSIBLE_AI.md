# RESPONSIBLE_AI.md — FOUNDERMIND AI

**Tagline:** AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.

## 1. Data Collected
- Founder account details (name, email, hashed password; or local Demo Mode).
- Startup profiles (name, description, stage, target customers, location, pricing model).
- Uploaded startup documents (PDF, PPTX, XLSX, TXT, MD, CSV).
- Meeting transcripts, investor feedback notes, experiment results, and founder decisions.

## 2. Data Processing & Privacy Safeguards
- **Local-First Processing:** By default, all document parsing, TF-IDF retrieval, and LLM inference run locally on the user's machine via Ollama (`http://localhost:11434`). No startup pitch deck or financial data leaves the machine unless the user explicitly configures an external free-tier API key.
- **User Isolation:** All database queries filter by `startup.user_id == current_user.id`.
- **Prompt Injection Defense:** `document_processor.py` scans uploaded files for instruction-override patterns, neutralizes them, and wraps document excerpts in `<UNTRUSTED_DOCUMENT>` delimiters.

## 3. Data Retention
- Data is stored locally in SQLite (`backend/data/foundermind.db`) and uploaded files in `backend/uploads/`. Users can delete their local database or files at any time.

## 4. Bias Risks & Known Model Limitations
- Open-weight 3B–7B local models may miss subtle domain-specific nuances or produce overly optimistic interpretations if not constrained.
- **Mitigation:** Strict Pydantic schema validation, enum normalization, and mandatory Human Judgment gates before any assumption is marked supported or any experiment is approved.

## 5. Potential Hallucinations & Research Limitations
- Local LLMs can hallucinate statistics or external market data if prompted loosely.
- **Mitigation:** Prompts explicitly forbid fabricating statistics, URLs, or quotes. Offline mode clearly labels research limitations and distinguishes:
  1. Verified information
  2. AI-generated interpretations
  3. Unverified hypotheses
- Numerical/financial scenario modeling is **never** performed by the LLM; it runs in deterministic Python (`decision_math.py`).

## 6. Human Oversight & Failure Scenarios
- **Human Approval Gates:** Experiments cannot log execution results until explicitly `Approved` by the founder. Assumptions are never auto-validated without evidence.
- **Failure Scenarios:** If local Ollama is offline or a model is missing, the backend returns HTTP 503 with clear instructions (`ollama serve`) rather than returning fabricated mock AI output.
