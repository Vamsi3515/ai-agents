import json
from app.core.llm_client import call_chat, _call_gemini
from app.models.schemas import PortfolioInput

async def generate_portfolio(data: PortfolioInput):
    # Build portfolio data payload
    user_data = {
        "name": data.name,
        "title": data.title,
        "summary": data.summary,
        "skills": data.skills,
        "projects": data.projects,
        "experience": data.experience,
        "education": data.education,
        "contactEmail": data.contactEmail,
    }

    # Build HTML generation prompt (strictly HTML, no JSON/markdown)
    print(f"[Portfolio Agent] Received data: {user_data}")
    agent_prompt = f"""
You are a senior frontend engineer. Generate a COMPLETE, single-file portfolio website in pure HTML.

Hard requirements:
- Return ONE valid HTML document starting with <!DOCTYPE html>. No markdown. No JSON. No code fences.
- Inline ALL CSS inside <style>. Inline ALL JS inside <script>. No external assets or fonts.
- Use only the user data provided. Do not invent content. Preserve their text.

Layout (all if data exists):
1) Hero with name, title, contact button (mailto email)
2) About (use summary)
3) Skills as chips/badges (split comma list)
4) Projects as cards
5) Experience as timeline or stacked cards
6) Education section
7) Contact section with mailto link

Style:
- Modern, clean, responsive. Good spacing, readable typography, cohesive color palette. Gentle hover states.
- No external resources. No lorem ipsum. Keep JS minimal (smooth scroll only if needed).

User Data:
{json.dumps(user_data, indent=2)}

Output ONLY the complete HTML document. Nothing else. Never respond with JSON or markdown.
"""

    # Use Gemini for portfolio generation
    html_response = await _call_gemini(agent_prompt, model="gemini-2.5-flash", max_tokens=8192, temperature=0.7)
    
    print(f"[Portfolio Agent] LLM response length: {len(html_response)}")
    print(f"[Portfolio Agent] LLM response preview: {html_response[:200]}...")

    # Clean up the response
    cleaned_html = html_response.strip()
    # Remove code fences if present
    if cleaned_html.startswith("```html"):
        cleaned_html = cleaned_html[7:]
    if cleaned_html.startswith("```"):
        cleaned_html = cleaned_html[3:]
    if cleaned_html.endswith("```"):
        cleaned_html = cleaned_html[:-3]
    cleaned_html = cleaned_html.strip()

    print(f"[Portfolio Agent] Returning HTML, length: {len(cleaned_html)}")
    print(f"[Portfolio Agent] HTML starts with: {cleaned_html[:100]}")

    return {"html": cleaned_html}