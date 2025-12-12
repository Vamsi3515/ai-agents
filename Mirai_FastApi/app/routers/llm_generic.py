from fastapi import APIRouter
from app.models.schemas import GenericIn, GenericOut
from app.core.llm_client import call_chat

router = APIRouter()

@router.post("/generate", response_model=GenericOut)
async def generate(body: GenericIn):
    output = await call_chat(body.inputs, max_tokens=body.parameters.max_new_tokens, temp=body.parameters.temperature)
    return {"generated_text": output}