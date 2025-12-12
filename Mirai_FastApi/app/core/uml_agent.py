import json
from app.core.llm_client import _call_gemini, _call_groq

from app.core.vectorstore import get_or_create_collection
from app.core.embeddings import embed
from app.core.uml_rag_data import uml_knowledge

# seed UML knowledge into vector DB
def seed_uml_collection():
    col = get_or_create_collection("uml_knowledge")
    if col.count() == 0:
        texts = [x["text"] for x in uml_knowledge]
        ids = [x["id"] for x in uml_knowledge]
        emb = embed(texts)
        col.add(documents=texts, ids=ids, embeddings=emb)
    return col

def retrieve_uml_context(query: str, k=3):
    col = seed_uml_collection()
    q_emb = embed([query])[0]
    res = col.query(query_embeddings=[q_emb], n_results=k)

    docs = res["documents"][0]
    ids = res["ids"][0]

    rag_context = "\n\n".join([f"ID:{ids[i]}\n{docs[i]}" for i in range(len(docs))])
    return rag_context


async def generate_uml(description: str, uml_type: str = "auto"):

    # Retrieve grounding context
    rag_context = retrieve_uml_context(description)

    # Build LLM prompt
    prompt = f"""You are an expert UML architect. Generate a Mermaid diagram for the following description.

User Description:
{description}

Requested UML type: {uml_type}

UML Best Practices:
{rag_context}

Generate a valid Mermaid diagram and return ONLY valid JSON matching this EXACT structure:
{{
  "uml_type": "class",
  "mermaid_diagram": "classDiagram\\n  class User {{\\n    +String name\\n  }}",
  "explanation": "This class diagram shows..."
}}

CRITICAL RULES:
1. Return ONLY the JSON object - no markdown, no code fences, no extra text
2. Use valid Mermaid syntax for the diagram
3. If uml_type=auto, choose the best type: class, sequence, usecase, erd, or flowchart
4. Escape newlines in mermaid_diagram as \\n
5. ALL three fields are required: uml_type, mermaid_diagram, explanation

Return the JSON now:"""

    raw = await _call_groq(prompt, model="llama-3.3-70b-versatile", max_tokens=1200, temperature=0.2)

    # Clean markdown fences if present
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        lines = cleaned.split("\n")
        lines = [l for l in lines if not l.strip().startswith("```")]
        cleaned = "\n".join(lines).strip()

    # Parse JSON with retry
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError:
        # Fallback to minimal valid structure
        parsed = {
            "uml_type": uml_type if uml_type != "auto" else "flowchart",
            "mermaid_diagram": "flowchart TD\n  A[Start] --> B[Process]\n  B --> C[End]",
            "explanation": f"Basic diagram for: {description[:100]}"
        }

    # Ensure all required fields with defaults
    parsed.setdefault("uml_type", uml_type if uml_type != "auto" else "flowchart")
    parsed.setdefault("mermaid_diagram", "flowchart TD\n  A[Start] --> B[End]")
    parsed.setdefault("explanation", "UML diagram generated")

    return parsed