from fastapi import APIRouter
from app.models.schemas import (
    SecurityAuditInput,
    SecurityAuditUIResponse,
    SecurityAuditSummary,
    SecurityVulnerability,
)
from app.core.security_agent import analyze_code_security

router = APIRouter(prefix="", tags=["Security Auditor"])


@router.post("/audit-security", response_model=SecurityAuditUIResponse)
async def audit_code(req: SecurityAuditInput):
    """Analyze code or repository for security vulnerabilities using hybrid static + AI analysis."""
    # Choose code source
    code_text = req.code or ""
    if not code_text and req.repoUrl:
        code_text = f"Repository URL: {req.repoUrl}\nNo code snippet provided; assess security posture."

    # Run hybrid analysis (static rules + LLM-enhanced)
    result = await analyze_code_security(code_text)

    # Map severities to summary counts
    severity_buckets = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    vulns = result.get("vulnerabilities", [])
    cards = []

    for v in vulns:
        sev = (v.get("severity") or "medium").lower()
        if sev not in severity_buckets:
            sev = "medium"
        severity_buckets[sev] += 1

        cards.append(
            SecurityVulnerability(
                title=v.get("issue", "Vulnerability"),
                severity=sev,
                description=v.get("explanation", ""),
                fixes=[v.get("fix_suggestion")] if v.get("fix_suggestion") else [],
                cwe=None,
            )
        )

    # Build recommendations from fixes or fallbacks
    recommendations = []
    for c in cards:
        recommendations.extend(c.fixes)
    if not recommendations:
        recommendations = [
            "Enable linting and dependency vulnerability checks (e.g., npm audit, pip-audit, Snyk).",
            "Add CI/CD checks for static analysis (Bandit, ESLint, SonarQube).",
            "Review secrets management; remove hardcoded credentials; use environment variables or vault systems.",
            "Implement security testing in your pipeline (SAST, dependency scanning, container scanning).",
        ]

    summary = SecurityAuditSummary(**severity_buckets)
    return SecurityAuditUIResponse(
        summary=summary,
        vulnerabilities=cards,
        recommendations=recommendations,
    )