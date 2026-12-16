# INSTALLATION.md — FOUNDERMIND AI

## Prerequisites
- **Python:** 3.11+ (tested on Python 3.14.3)
- **Node.js:** 20+ (tested on Node v25.8.1)
- **Ollama:** Installed locally (`https://ollama.com`)

## 1. Start Local AI Runtime (Equal Access Policy)
```bash
ollama serve
ollama pull mistral
# Optional: ollama pull qwen2.5:3b
```

## 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs available at: `http://localhost:8000/docs`

## 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Application available at: `http://localhost:3000`

## 4. Run Automated Tests
```bash
cd backend
source venv/bin/activate
pytest -v tests/test_e2e_workflow.py
```
