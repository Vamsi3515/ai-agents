from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import ResumeTextResponse
from pypdf import PdfReader
import mammoth
import io

router = APIRouter(tags=["Resume Extractor"])


@router.post("/extract-resume-text", response_model=ResumeTextResponse)
async def extract_resume_text(file: UploadFile = File(...)):
    """Extract plain text from an uploaded resume file (PDF, DOCX, TXT).

    Frontend expects a JSON response: { "text": "..." }
    """
    try:
        content = await file.read()
        if not content:
            raise HTTPException(status_code=400, detail="Empty file uploaded")

        filename = (file.filename or "").lower()
        text = ""

        if filename.endswith(".pdf"):
            reader = PdfReader(io.BytesIO(content))
            pages = [(page.extract_text() or "") for page in reader.pages]
            text = "\n".join(pages).strip()
        elif filename.endswith(".docx"):
            result = mammoth.extract_raw_text(io.BytesIO(content))
            text = (result.value or "").strip()
        elif filename.endswith(".txt"):
            text = content.decode("utf-8", errors="ignore").strip()
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type. Use PDF, DOCX, or TXT.")

        if not text:
            raise HTTPException(status_code=422, detail="No text extracted from file")

        return {"text": text}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to extract resume text: {str(e)}")
