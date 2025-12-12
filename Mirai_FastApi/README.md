GenAI Suite Backend
====================

A FastAPI backend that provides a suite of GenAI helpers: generic LLM calls, RAG utilities, GitHub repo analysis (stub), security audit (heuristics), resume parsing (simple), skill gap analysis, and code diagram generation (Mermaid stub).

Project Structure
-----------------

```
genai_suite_backend/
├─ app/
│  ├─ main.py
│  ├─ routers/
│  │   ├─ llm_generic.py
│  │   ├─ learning_flow.py
│  │   ├─ github_analyzer.py
│  │   ├─ security_audit.py
│  │   ├─ resume_extract.py
│  │   ├─ skill_gap.py
│  │   └─ code_diagrams.py
│  ├─ core/
│  │   ├─ llm_client.py
│  │   ├─ embeddings.py
│  │   ├─ vectorstore.py
│  │   ├─ rag.py
│  │   └─ utils.py
│  ├─ models/
│  │   └─ schemas.py
│  └─ config.py
├─ notebooks/
├─ demo/
│  └─ call_llm.py
├─ requirements.txt
└─ README.md
```

Setup
-----

1) Create and activate a virtual environment

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2) Install dependencies

```powershell
pip install -r requirements.txt
```

3) Optional: set provider API keys in a `.env` file

```
OPENAI_API_KEY=your_key
GOOGLE_API_KEY=your_key
HUGGINGFACE_API_KEY=your_key
```

Run the API
-----------

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Quick Test
----------

In a separate terminal:

```powershell
python demo/call_llm.py
```

Notes
-----
- If no API keys are set, LLM routes return a safe fallback echo.
- ChromaDB persists under `data/chroma` by default; adjust in `app/config.py`.
- Embeddings fall back to a tiny deterministic embedder if `sentence-transformers` can’t load.
- The GitHub, Security Audit, Resume, Skill Gap, and Code Diagram routes are minimal stubs for quick iteration.
