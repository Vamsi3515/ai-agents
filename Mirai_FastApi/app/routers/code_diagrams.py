from fastapi import APIRouter
from app.models.schemas import CodeDiagramRequest, CodeDiagramResponse

router = APIRouter()


@router.post("/generate", response_model=CodeDiagramResponse)
async def generate_diagram(req: CodeDiagramRequest):
    # Simple Mermaid flowchart stub
    mermaid = (
        "flowchart TD\n"
        "  A[Start] --> B[Parse Code]\n"
        "  B --> C{Detect Components}\n"
        "  C -->|Classes| D[Class Diagram]\n"
        "  C -->|Functions| E[Call Graph]\n"
        "  D --> F[End]\n"
        "  E --> F[End]\n"
    )
    return CodeDiagramResponse(format="mermaid", content=mermaid)
