from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import (
    portfolio,
    llm_generic,
    skill_gap,
    career_path,
    code_security,
    github_analyzer,
    uml,
    learning_flow,
    resume_extract,
)

app = FastAPI(title="GenAI Suite Backend", version="0.1.0")

# Basic CORS (adjust for your frontend origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(portfolio.router, prefix="/api")
app.include_router(llm_generic.router, prefix="/api")
app.include_router(learning_flow.router, prefix="/api")
app.include_router(github_analyzer.router, prefix="/api")
app.include_router(skill_gap.router, prefix="/api")
app.include_router(skill_gap.router_ui, prefix="/api")
app.include_router(career_path.router, prefix="/api")
app.include_router(code_security.router, prefix="/api")
app.include_router(uml.router, prefix="/api")
app.include_router(resume_extract.router, prefix="/api")

@app.get("/")
def read_root():
    return {"status": "ok", "app": "GenAI Suite Backend"}
