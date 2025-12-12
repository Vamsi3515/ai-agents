import json
from app.core.llm_client import call_chat
from app.core.skill_db import skill_database

async def analyze_skill_gap(resume_text: str, job_description: str):
    """
    Dynamically analyze skills using LLM instead of static skill_db.
    """

    # 1) Use LLM to extract required skills from JD
    jd_prompt = f"""Analyze this job description and extract ALL technical and non-technical skills required.

Job Description:
{job_description}

Return ONLY valid JSON (no markdown, no extra text):
{{
    "required_skills": ["skill1", "skill2", "skill3", ...]
}}"""
    
    jd_raw = await call_chat(jd_prompt, temperature=0.3)
    required_skills = _parse_json_safely(jd_raw, "required_skills", [])
    print(f"[DEBUG] Extracted required skills: {required_skills}")

    # If LLM failed, fallback to keyword extraction
    if not required_skills:
        required_skills = _extract_skills_fallback(job_description)
        print(f"[DEBUG] Using fallback skills: {required_skills}")

    # 2) Use LLM to extract skills from resume
    resume_prompt = f"""Extract all technical and non-technical skills from this resume/profile.

Resume:
{resume_text}

Return ONLY valid JSON (no markdown):
{{
    "resume_skills": ["skill1", "skill2", ...]
}}"""
    
    resume_raw = await call_chat(resume_prompt, temperature=0.3)
    resume_skills = _parse_json_safely(resume_raw, "resume_skills", [])
    print(f"[DEBUG] Extracted resume skills: {resume_skills}")

    # 3) Compare
    matched = [s for s in required_skills if s.lower() in [r.lower() for r in resume_skills]]
    missing = [s for s in required_skills if s.lower() not in [r.lower() for r in resume_skills]]

    # 4) Score
    score = round((len(matched) / max(len(required_skills), 1)) * 100, 2)

    # 5) Use LLM to generate personalized learning path
    lp_prompt = f"""You are an expert career mentor. Based on the analysis below, create a personalized learning roadmap.

Job Target: {job_description[:200]}

User's Matched Skills: {matched}
User's Missing Skills: {missing}
Current Score: {score}%

Generate a detailed, actionable learning plan in JSON format (VALID JSON ONLY, no markdown):
{{
    "recommended_learning_path": [
        "Step 1: Learn [skill] through [resource/method]",
        "Step 2: Build a project using [skills]",
        ...
    ],
    "final_summary": "Comprehensive summary of the learning journey and timeline"
}}"""
    
    lp_raw = await call_chat(lp_prompt, temperature=0.5, max_tokens=1000)
    print(f"[DEBUG] Learning path raw response: {lp_raw[:200]}")
    
    lp_dict = _parse_json_safely(lp_raw, None, {
        "recommended_learning_path": ["Complete online courses for missing skills", "Build 2-3 portfolio projects"],
        "final_summary": "Focus on hands-on practice and real-world projects to fill skill gaps."
    })

    return {
        "matched_skills": matched,
        "missing_skills": missing,
        "score": score,
        "recommended_learning_path": lp_dict.get("recommended_learning_path", []),
        "final_summary": lp_dict.get("final_summary", "")
    }

def _parse_json_safely(raw_response: str, key: str = None, default=None):
    """
    Safely extract JSON from LLM response.
    Handles markdown code blocks, extra text, malformed JSON, etc.
    """
    if default is None:
        default = [] if key else {}
    
    try:
        # Remove markdown code blocks if present
        cleaned = raw_response.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("```")[1]
            if cleaned.startswith("json"):
                cleaned = cleaned[4:]
        
        # Try to find JSON object
        start = cleaned.find("{")
        end = cleaned.rfind("}") + 1
        if start != -1 and end > start:
            cleaned = cleaned[start:end]
        
        parsed = json.loads(cleaned)
        
        if key:
            return parsed.get(key, default)
        return parsed
    except Exception as e:
        print(f"[ERROR] Failed to parse JSON: {e}. Raw: {raw_response[:100]}")
        return default

def _extract_skills_fallback(text: str) -> list:
    """Fallback: extract skills by keyword matching against skill_db."""
    text_lower = text.lower()
    extracted = set()
    
    # Collect all skills from skill_database
    all_skills = set()
    for entry in skill_database:
        all_skills.update(entry["skills"])
    
    # Match skills present in text
    for skill in all_skills:
        if skill.lower() in text_lower:
            extracted.add(skill)
    
    return list(extracted)