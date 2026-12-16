# ARCHITECTURE.md — FOUNDERMIND AI

## System Overview
FOUNDERMIND AI is a modular, local-first full-stack decision support system built around a single 12-step Central AI Orchestrator connected to 6 specialized intelligence modules and a shared SQLite knowledge base.

```mermaid
flowchart TD
    U["Founder (Next.js UI)"] --> API["FastAPI REST Layer"]
    API --> ORCH["Central 12-Step AI Orchestrator"]
    ORCH --> DOC["Document Processor (PyMuPDF / PPTX / XLSX)"]
    ORCH --> RAG["Local TF-IDF Evidence Retriever"]
    ORCH --> LLM["Equal-Access Model Adapter (Ollama / Free Tier)"]
    ORCH --> M1["1. Assumption Intelligence"]
    ORCH --> M2["2. Market Intelligence"]
    API --> M3["3. Decision Simulator (Deterministic Python)"]
    ORCH --> M4["4. Experiment Engine"]
    ORCH --> M5["5. Founder Operations"]
    ORCH --> M6["6. Investor Intelligence"]
    M1 & M2 & M3 & M4 & M5 & M6 --> HG["Human Judgment Centre (Approval Gates)"]
    HG --> DB["SQLite Knowledge Base (17 Entities)"]
    DB --> TS["Time-Saved Analytics & PDF Reports"]
```

## 12-Step Controlled Orchestration
1. Receive founder request
2. Identify business task
3. Retrieve relevant startup knowledge via `vector_store.py`
4. Select specialist module
5. Execute structured prompt with injection delimiters
6. Attach supporting evidence excerpts
7. Validate output against strict Pydantic schemas
8. Identify uncertainty & missing information
9. Persist findings as `Pending`
10. Present to founder in Human Judgment Centre
11. Record founder decision & rationale
12. Update startup knowledge base & Time-Saved ledger
