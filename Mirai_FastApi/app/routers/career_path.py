from fastapi import APIRouter
from app.models.schemas import CareerPathInput, CareerPathOutput
from app.core.career_agent import generate_career_path_hybrid

router = APIRouter(prefix="/career", tags=["Career Path"])

@router.post("/path", response_model=CareerPathOutput)
async def career_path(body: CareerPathInput):
    result = await generate_career_path_hybrid(
        current_role=body.current_role,
        target_role=body.target_role,
        years_of_experience=body.years_of_experience,
        constraints=body.constraints,
        prefer_learning_mode=body.prefer_learning_mode
    )
    return result