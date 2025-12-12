import json
import math
import time
from typing import List, Dict, Any
from app.core.llm_client import call_chat
from app.core.embeddings import embed
from app.core.vectorstore import get_or_create_collection
from app.core.career_rag_data import career_knowledge  # small curated seed list

# Optional in-memory retrieval log (useful for demo + eval)
RETRIEVAL_LOG: List[Dict[str, Any]] = []

def seed_career_collection(collection_name: str = "career_knowledge"):
    """
    Ensure the small curated career knowledge is seeded into the vector store.
    This is intentionally small and deterministic (5-12 docs) for reproducibility.
    """
    col = get_or_create_collection(collection_name)
    try:
        if col.count() == 0:
            texts = [x["text"] for x in career_knowledge]
            ids = [x["id"] for x in career_knowledge]
            embeddings = embed(texts)
            col.add(documents=texts, ids=ids, embeddings=embeddings)
    except Exception as e:
        # Some Chromadb drivers may raise on count() if not persisted; ignore for demo
        try:
            texts = [x["text"] for x in career_knowledge]
            ids = [x["id"] for x in career_knowledge]
            embeddings = embed(texts)
            col.add(documents=texts, ids=ids, embeddings=embeddings)
        except Exception:
            pass
    return col

def retrieve_rag_docs(collection, query: str, k: int = 3):
    """
    Query the collection and return retrieved docs + metadata for evidence.
    """
    q_emb = embed([query])[0]
    res = collection.query(query_embeddings=[q_emb], n_results=k)
    # res["documents"] is list of list of docs
    docs = res["documents"][0] if "documents" in res and len(res["documents"])>0 else []
    metadatas = res.get("metadatas", [ [{}]*len(docs) ])[0] if res.get("metadatas") else [{}]*len(docs)
    ids = res.get("ids", [[]])[0] if res.get("ids") else []
    retrievals = []
    for i, d in enumerate(docs):
        retrievals.append({
            "id": ids[i] if i < len(ids) else f"doc_{i}",
            "text": d,
            "metadata": metadatas[i] if i < len(metadatas) else {}
        })
    # log for eval / demo
    RETRIEVAL_LOG.append({"query": query, "time": time.time(), "results": retrievals})
    return retrievals

async def generate_career_path_hybrid(
    current_role: str,
    target_role: str,
    years_of_experience: float = 0.0,
    constraints: str = "",
    prefer_learning_mode: str = "self-study",
    persona: str = "standard",   # optional: "student", "working-professional", etc.
    collection_name: str = "career_knowledge"
):
    """
    Hybrid RAG + Dynamic LLM career path generator.
    Returns a dict ready for Pydantic/endpoint output.
    """
    # 1) Seed collection (small curated docs)
    col = seed_career_collection(collection_name)

    # 2) Build query and retrieve RAG evidence (use both current+target to ground)
    combined_query = f"Target role: {target_role}\nCurrent role: {current_role}\nExperience: {years_of_experience}\nConstraints: {constraints}\nMode: {prefer_learning_mode}\nPersona: {persona}"
    retrievals = retrieve_rag_docs(col, combined_query, k=3)
    rag_context = "\n\n---\n\n".join([f"ID:{r['id']}\n{r['text']}" for r in retrievals])

    # 3) Heuristic baseline months (keeps result realistic even if LLM misbehaves)
    # More experience -> less baseline months; clamp between 3 and 24
    baseline_months = max(3, min(24, int(12 + (6 - years_of_experience) * 1.5)))
    # if current_role similar to target_role, favor shorter baseline (soft heuristic)
    if current_role.strip().lower() in target_role.strip().lower() or target_role.strip().lower() in current_role.strip().lower():
        baseline_months = max(3, int(baseline_months / 2))

    # 4) Multi-step prompt: (A) extract required skills, (B) extract resume skills (if you passed resume -- here we assume current_role string)
    # Use explicit JSON instructions. We include RAG evidence to ground responses.
    step1_prompt = f"""
You are a careful, evidence-driven career analyst. Use the RAG guidance below as grounding when relevant, but do not copy it verbatim.
RAG Evidence:
{rag_context}

Task 1: From the perspective of an employer hiring for this target role, extract the key required skills, domains, and expectations.
Return strict JSON ONLY:
{{
  "required_skills": ["skill1", "skill2", ...],
  "required_domains": ["domain1", "domain2", ...],
  "seniority_expectations": "short description"
}}
Target role: {target_role}
"""
    req_raw = await call_chat(step1_prompt, max_tokens=650, temperature=0.1)
    try:
        req_json = json.loads(req_raw)
    except Exception:
        # Try a JSON fixer step
        fixer = f"Reformat the following into strict JSON only:\n\n{req_raw}"
        fixed = await call_chat(fixer, max_tokens=400, temperature=0.1)
        try:
            req_json = json.loads(fixed)
        except Exception:
            req_json = {"required_skills": [], "required_domains": [], "seniority_expectations": ""}

    required_skills = req_json.get("required_skills", [])
    required_domains = req_json.get("required_domains", [])
    seniority_expectations = req_json.get("seniority_expectations", "")

    # 5) Extract current skills - we treat current_role text as a mini-resume; optionally you can pass full resume
    step2_prompt = f"""
Task 2: Extract the user's existing skills, tools, and strengths from this short profile. Return JSON only:
{{ "current_skills": ["skill1","skill2", ...], "observations": "short notes" }}

Profile:
{current_role}
"""
    curr_raw = await call_chat(step2_prompt, max_tokens=400, temperature=0.1)
    try:
        curr_json = json.loads(curr_raw)
    except Exception:
        fixer = f"Reformat the following into strict JSON only:\n\n{curr_raw}"
        fixed = await call_chat(fixer, max_tokens=300, temperature=0.1)
        try:
            curr_json = json.loads(fixed)
        except Exception:
            curr_json = {"current_skills": [], "observations": curr_raw}

    current_skills = curr_json.get("current_skills", [])

    # 6) Compute matched & missing (case-insensitive)
    lower_curr = [s.lower() for s in current_skills]
    matched = [s for s in required_skills if s.lower() in lower_curr]
    missing = [s for s in required_skills if s.lower() not in lower_curr]

    # 7) Build final JSON prompt for milestones using RAG evidence + computed gap
    milestone_prompt = f"""
You are an experienced career coach. Use the RAG evidence and the computed skill gap below to design a realistic month-by-month career transformation plan.
RAG Evidence (use as grounding):
{rag_context}

Computed gap:
Required skills: {required_skills}
Current skills: {current_skills}
Matched: {matched}
Missing: {missing}
Baseline months (heuristic): {baseline_months}
Constraints: {constraints}
Preferred learning mode: {prefer_learning_mode}
Persona: {persona}

Produce STRICT JSON that follows this schema:
{{
  "overall_time_months": int,
  "confidence_score": float,
  "short_summary": "short summary string",
  "recommended_resources": ["resource name or \"Author - Title\" or 'Course: name'"],
  "milestones": [
    {{
      "month": int,
      "title": "string",
      "tasks": ["task1", "task2"],
      "outcome_metrics": {{"metric":"value"}},
      "resources": ["resource1"]
    }}
  ],
  "evidence_ids": ["id1","id2"]  # list of RAG doc ids used
}}

Constraints:
- 3 <= overall_time_months <= 24
- Provide between 3 and 12 milestones
- confidence_score in [50.0, 99.0] (do not return 100)
- Avoid hallucinated exact URLs; prefer resource names
- Use the RAG evidence to ground recommendations where possible
- Keep milestones practical and measurable
Now output only valid JSON.
"""
    cp_raw = await call_chat(milestone_prompt, max_tokens=1100, temperature=0.15)

    # 8) Try parse; if fails, try fixer; if still fails, fallback to safe heuristic + include retrievals as evidence
    try:
        parsed = json.loads(cp_raw)
    except Exception:
        fixer_prompt = f"Fix this into strict JSON only. Input:\n\n{cp_raw}"
        fixed = await call_chat(fixer_prompt, max_tokens=600, temperature=0.1)
        try:
            parsed = json.loads(fixed)
        except Exception:
            # Build a robust fallback plan
            parsed = {
                "overall_time_months": baseline_months,
                "confidence_score": 72.0,
                "short_summary": f"An approximately {baseline_months}-month plan to transition from {current_role} to {target_role}.",
                "recommended_resources": ["Coursera - relevant course", "Practice project ideas"],
                "milestones": [
                    {
                        "month": 1,
                        "title": "Foundations",
                        "tasks": ["Core concept learning", "Small project"],
                        "outcome_metrics": {"project": "deployed"},
                        "resources": ["Official docs"]
                    }
                ],
                "evidence_ids": [r["id"] for r in retrievals]
            }

    # 9) Post-process & sanitize parsed structure
    # Ensure keys exist and types are correct
    parsed.setdefault("overall_time_months", baseline_months)
    parsed.setdefault("confidence_score", 72.0)
    parsed.setdefault("short_summary", f"A {parsed.get('overall_time_months', baseline_months)}-month plan to move from {current_role} to {target_role}.")
    parsed.setdefault("recommended_resources", [])
    parsed.setdefault("milestones", [])
    parsed.setdefault("evidence_ids", [r["id"] for r in retrievals])

    # Sanity: cap/normalize confidence
    try:
        c = float(parsed.get("confidence_score", 72.0))
        parsed["confidence_score"] = max(50.0, min(99.0, c))
    except:
        parsed["confidence_score"] = 72.0

    # Sanity: ensure 3 <= milestones <= 12 (if not, adapt heuristically)
    ms = parsed.get("milestones", [])
    if len(ms) < 3:
        # simple expansion: distribute baseline_months into 3 milestones
        parsed["milestones"] = [
            {"month": 1, "title": "Foundations", "tasks": ["Learn core concepts", "Set up project"], "outcome_metrics": {"demo":"yes"}, "resources": ["Official docs"]},
            {"month": int(baseline_months/2), "title": "Intermediate Project", "tasks": ["Build feature X", "Write tests"], "outcome_metrics": {"feature":"done"}, "resources": ["Tutorials"]},
            {"month": baseline_months, "title": "Capstone & Systems", "tasks": ["System design", "Deploy"], "outcome_metrics": {"deploy":"production"}, "resources": ["System Design resources"]}
        ]
    elif len(ms) > 12:
        # trim to first 12
        parsed["milestones"] = ms[:12]

    # Ensure months are ints and sorted
    try:
        parsed["milestones"] = sorted(parsed["milestones"], key=lambda m: int(m.get("month", 0)))
    except:
        pass

    # Ensure overall_time_months >= max milestone month
    try:
        max_month = max([int(m.get("month", 0)) for m in parsed["milestones"]]) if parsed["milestones"] else parsed["overall_time_months"]
        parsed["overall_time_months"] = max(parsed.get("overall_time_months", baseline_months), max_month)
    except:
        parsed["overall_time_months"] = parsed.get("overall_time_months", baseline_months)

    # 10) Add a short confidence explanation using a small template
    parsed.setdefault("confidence_explanation", f"Confidence {parsed['confidence_score']} based on matching {len(matched)}/{len(required_skills)} skills and grounding in {len(retrievals)} RAG docs.")

    # 11) Attach evidence snippets for demo (short excerpts)
    parsed["evidence_snippets"] = [{ "id": r["id"], "snippet": (r["text"][:400] + "..." if len(r["text"])>400 else r["text"]) } for r in retrievals]

    # 12) Return final parsed dict
    return parsed