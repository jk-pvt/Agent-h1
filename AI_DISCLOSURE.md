# AI_DISCLOSURE.md — FOUNDERMIND AI

**Competition:** AI Agents for Founders Challenge — HETIC 2026  
**Policy Compliance:** Strict Equal Access AI Policy (100% Free & Open-Weight Local Runtime)

## 1. Runtime AI Models

| Parameter | Primary Runtime Model | Fallback Runtime Model | Optional Free-Tier Cloud Adapter |
|---|---|---|---|
| **Model Name** | `qwen2.5:3b` (configurable) | `mistral:latest` (7B Instruct) | `llama-3.1-8b-instant` |
| **Provider** | Local Ollama (`http://localhost:11434`) | Local Ollama (`http://localhost:11434`) | Groq Free Tier (Optional, disabled by default) |
| **Licence** | Apache 2.0 (Open-Weight) | Apache 2.0 (Open-Weight) | Llama 3.1 Community Licence |
| **Access Method** | Local REST API (`/api/chat`) | Local REST API (`/api/chat`) | HTTPS REST API (user's own free key in `.env`) |
| **Cost at Runtime** | **$0.00 (100% Free)** | **$0.00 (100% Free)** | **$0.00 (Free tier only)** |

## 2. Purpose of Each Model Call
- **Assumption Intelligence:** Extracts testable business assumptions, detects contradictions across uploaded documents, and identifies business-model risks.
- **Market Intelligence:** Synthesizes customer pain points, workarounds, and competitor positioning strictly from founder inputs and uploaded documents, labeling verified facts vs. AI interpretations vs. unverified hypotheses.
- **Experiment Engine:** Converts high-priority unverified assumptions into structured, low-cost validation experiments (leaving success criteria and final approval to the founder).
- **Founder Operations:** Extracts meeting summaries, decisions, confirmed commitments vs. suggested actions, and missing deadlines.
- **Investor Intelligence:** Separates explicit investor feedback from AI-generated hypotheses and prepares follow-up questions.
- **Decision Simulator:** **Does NOT use an LLM for math.** All unit economics and pricing scenarios are computed deterministically in Python (`backend/app/services/decision_math.py`).

## 3. Estimated Token & Call Budget per Full Workflow Run
- **Estimated Model Calls per Full Analysis:** 2–4 structured JSON calls (Assumption Analysis, Market Analysis, Experiment Generation).
- **Estimated Input Tokens per Run:** ~1,200 – 2,500 tokens (startup profile + top TF-IDF retrieved document chunks).
- **Estimated Output Tokens per Run:** ~800 – 1,500 tokens (strict Pydantic-validated JSON).

## 4. Additional Non-LLM Tools Used
- **PyMuPDF (`pymupdf`):** Local PDF text extraction.
- **python-pptx & openpyxl:** Local PowerPoint and Excel extraction.
- **TF-IDF Cosine Retriever (`vector_store.py`):** Deterministic local document chunk retrieval.
- **FPDF2:** Local PDF report generation.

## 5. AI-Assisted Development Disclosure
An AI coding assistant (Google Antigravity) was used during software development to scaffold boilerplate, write tests, and accelerate implementation. All generated code, schemas, financial calculations, and runtime workflows were tested and verified locally.
