import json
import re
from typing import Any, Dict, List
from app.core.embeddings import embed
from app.core.vectorstore import get_or_create_collection
from app.core.llm_client import call_chat
from app.core.security_rag_data import security_knowledge
import time

SECURITY_LOG: List[Dict[str, Any]] = []


# -------------------------------------------------------------------
# 1. Seed RAG
# -------------------------------------------------------------------
def seed_security_collection(name="security_knowledge"):
    col = get_or_create_collection(name)
    try:
        if col.count() == 0:
            texts = [x["text"] for x in security_knowledge]
            ids = [x["id"] for x in security_knowledge]
            emb = embed(texts)
            col.add(documents=texts, ids=ids, embeddings=emb)
    except:
        texts = [x["text"] for x in security_knowledge]
        ids = [x["id"] for x in security_knowledge]
        emb = embed(texts)
        col.add(documents=texts, ids=ids, embeddings=emb)
    return col


# -------------------------------------------------------------------
# 2. RAG Retrieval
# -------------------------------------------------------------------
def retrieve_security_docs(collection, code: str, k=3):
    q_emb = embed([code])[0]
    res = collection.query(query_embeddings=[q_emb], n_results=k)
    
    docs = res["documents"][0] if "documents" in res else []
    ids = res["ids"][0] if "ids" in res else []

    retrievals = []
    for i, d in enumerate(docs):
        retrievals.append({"id": ids[i], "text": d})

    SECURITY_LOG.append({"input": code[:200], "results": retrievals, "time": time.time()})
    return retrievals


# -------------------------------------------------------------------
# 3. Static Rule-Based Vulnerability Detection
# -------------------------------------------------------------------
def run_static_analysis(code: str):
    vulnerabilities = []

    lines = code.split("\n")

    # ---- SQL Injection ----
    sql_pattern = r"SELECT|INSERT|UPDATE|DELETE"
    if re.search(sql_pattern, code, re.IGNORECASE) and "${" in code:
        vulnerabilities.append({
            "issue": "SQL Injection",
            "severity": "critical",
            "explanation": "Dynamic SQL query detected. User input is directly concatenated.",
            "line_numbers": [i+1 for i, line in enumerate(lines) if "${" in line],
            "fix_suggestion": "Use prepared statements or parameterized queries."
        })

    # ---- Hardcoded secret ----
    if re.search(r"(API_KEY|token|password|secret)", code, re.IGNORECASE):
        vulnerabilities.append({
            "issue": "Hardcoded Secret",
            "severity": "high",
            "explanation": "Detected secret / password in the source code.",
            "line_numbers": [i+1 for i, line in enumerate(lines) if "password" in line.lower()],
            "fix_suggestion": "Use environment variables or secret managers."
        })

    # ---- Dangerous eval() ----
    if "eval(" in code:
        vulnerabilities.append({
            "issue": "Arbitrary Code Execution (eval)",
            "severity": "critical",
            "explanation": "Use of eval() allows arbitrary code execution.",
            "line_numbers": [i+1 for i, line in enumerate(lines) if "eval(" in line],
            "fix_suggestion": "Avoid eval(). Use JSON.parse or safe parsing libraries."
        })

    # ---- Node.js child_process.exec ----
    if "child_process.exec" in code:
        vulnerabilities.append({
            "issue": "Command Injection (exec)",
            "severity": "critical",
            "explanation": "child_process.exec can allow remote command execution.",
            "line_numbers": [i+1 for i, line in enumerate(lines) if "child_process.exec" in line],
            "fix_suggestion": "Use execFile or safe, restricted command execution."
        })

    # ---- Python os.system() ----
    if "os.system(" in code:
        vulnerabilities.append({
            "issue": "Command Injection (os.system)",
            "severity": "high",
            "explanation": "os.system() executes shell commands unsafely.",
            "line_numbers": [i+1 for i, line in enumerate(lines) if "os.system(" in line],
            "fix_suggestion": "Use subprocess.run with argument lists."
        })

    return vulnerabilities


# -------------------------------------------------------------------
# 4. Hybrid AI Security Analysis
# -------------------------------------------------------------------
async def analyze_code_security(code: str, language: str = "auto"):

    # --- STATIC ANALYSIS FIRST (guaranteed vulnerabilities detection) ---
    static_vulns = run_static_analysis(code)

    # --- Seed + retrieve RAG ---
    col = seed_security_collection()
    rag_docs = retrieve_security_docs(col, code, k=3)
    rag_context = "\n\n".join([f"ID:{r['id']}\n{r['text']}" for r in rag_docs])

    # --- LLM-enhanced vulnerability analysis ---
    ai_prompt = f"""
You are a Senior Application Security Engineer.

Analyze the following code for vulnerabilities:

Language: {language}
Code:

Static analysis has already detected:
{json.dumps(static_vulns, indent=2)}

RAG Security Evidence:
{rag_context}

Your job:
- Confirm static vulnerabilities
- Add any additional findings
- Improve explanations & fix suggestions
- Assign severity levels properly

Return STRICT JSON ONLY:
{{
  "vulnerabilities": [
    {{
      "issue": "string",
      "severity": "low | medium | high | critical",
      "explanation": "string",
      "line_numbers": [1,2],
      "fix_suggestion": "string"
    }}
  ],
  "risk_score": float,
  "summary": "string",
  "evidence_ids": ["id1","id2"]
}}
"""

    raw = await call_chat(ai_prompt, temperature=0.1, max_tokens=900)

    # Fix JSON if needed
    try:
        parsed = json.loads(raw)
    except:
        fix_prompt = f"Fix into strict JSON ONLY:\n{raw}"
        fixed = await call_chat(fix_prompt, temperature=0.1, max_tokens=600)
        try:
            parsed = json.loads(fixed)
        except:
            parsed = {"vulnerabilities": static_vulns}


    # --- Merge static + AI vulnerabilities ---
    ai_vulns = parsed.get("vulnerabilities", [])
    all_vulns = static_vulns.copy()

    # Add AI findings without duplicates
    for v in ai_vulns:
        if v not in all_vulns:
            all_vulns.append(v)

    # Calculate risk score
    severity_map = {"low": 10, "medium": 25, "high": 40, "critical": 70}
    risk_score = sum(severity_map.get(v.get("severity","low").lower(), 10) for v in all_vulns)
    risk_score = min(100.0, float(risk_score))

    return {
        "vulnerabilities": all_vulns,
        "risk_score": risk_score,
        "summary": parsed.get("summary", "Security analysis completed."),
        "evidence_ids": [r["id"] for r in rag_docs],
        "evidence_snippets": [
            {"id": r["id"], "snippet": r["text"][:300]} for r in rag_docs
        ]
    }