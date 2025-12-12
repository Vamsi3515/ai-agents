from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    SkillGapInput,
    SkillGapOutput,
    SkillGapUIInput,
    SkillGapUIOutput,
    StudyPhaseUI,
)
from app.core.skill_gap_agent import analyze_skill_gap
import httpx

router = APIRouter(prefix="/skill-gap", tags=["Skill Gap Analyzer"])  # prefixed routes under /api/skill-gap
router_ui = APIRouter(tags=["Skill Gap Analyzer"])  # unprefixed route for /api/analyze-skill-gap

@router.post("/", response_model=SkillGapOutput)
async def skill_gap(body: SkillGapInput):
    return await analyze_skill_gap(body.resume_text, body.job_description)


@router.post("/analyze-skill-gap", response_model=SkillGapUIOutput)
@router_ui.post("/analyze-skill-gap", response_model=SkillGapUIOutput)
@router_ui.post("/analyze-skill-gap/", response_model=SkillGapUIOutput)
async def analyze_skill_gap_ui(body: SkillGapUIInput):
    """UI-friendly skill gap endpoint to align with frontend expectations.

    Accepts either pasted job description text or a job URL.
    Returns structured fields for UI cards and study path.
    """
    # Resolve job description based on input type
    jd_text = (body.jobDescription or "").strip()
    if body.inputType == "url":
        url = (body.jobDescriptionUrl or "").strip()
        if not url:
            raise HTTPException(status_code=400, detail="jobDescriptionUrl is required when inputType=url")
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                resp = await client.get(url)
                resp.raise_for_status()
                # Naive extraction: use raw text; production could use readability or boilerplate removal
                jd_text = resp.text
        except Exception as e:
            raise HTTPException(status_code=502, detail=f"Failed to fetch job description URL: {str(e)}")

    resume_text = (body.resume or "").strip()
    if not resume_text:
        # Allow empty resume to reduce 422; return informative message in output
        resume_text = ""
    if not jd_text:
        # If still empty, set minimal placeholder to avoid 422 and signal to UI
        jd_text = "Job description not provided"

    # Core analysis via agent
    core = await analyze_skill_gap(resume_text=resume_text, job_description=jd_text)

    matched = core.get("matched_skills", [])
    missing = core.get("missing_skills", [])
    score = int(round(core.get("score", 0)))
    recommended = core.get("recommended_learning_path", [])
    final_summary = core.get("final_summary", "")

    # Simple categorization: all missing treated as hard skills; soft skills empty (could be enhanced)
    missing_hard = missing
    missing_soft = []

    # Heuristics for UI fields not provided by core agent
    overall_gap = max(0, 100 - score)
    experience_match = 50
    required_experience = "Not provided"
    candidate_experience = "Not provided"
    experience_gap = "Experience details not analyzed — provide years or level."
    industry_match = "Not analyzed"
    domain_alignment = "Not analyzed"

    # Map learning path to study phases
    phases: list[StudyPhaseUI] = []
    if missing_hard:
        phases.append(
            StudyPhaseUI(
                phase="Core Fundamentals",
                duration="2-4 weeks",
                topics=missing_hard[:8],
                resources=recommended[:6] if isinstance(recommended, list) else [],
            )
        )
    else:
        phases.append(
            StudyPhaseUI(
                phase="Strength Consolidation",
                duration="1-2 weeks",
                topics=matched[:8],
                resources=recommended[:6] if isinstance(recommended, list) else [],
            )
        )

    # Recommendations: use agent output plus a couple of actionable tips
    recs = []
    if isinstance(recommended, list):
        recs.extend(recommended[:5])
    if final_summary:
        recs.append(final_summary)
    recs.extend([
        "Build a small project demonstrating missing skills",
        "Add quantified outcomes to resume (e.g., performance improvements)",
    ])

    return SkillGapUIOutput(
        overallGap=overall_gap,
        skillMatch=score,
        experienceMatch=experience_match,
        matchingSkills=matched,
        missingHardSkills=missing_hard,
        missingSoftSkills=missing_soft,
        requiredExperience=required_experience,
        candidateExperience=candidate_experience,
        experienceGap=experience_gap,
        industryMatch=industry_match,
        domainAlignment=domain_alignment,
        studyPath=phases,
        recommendations=recs,
    )