from fastapi import APIRouter
from app.models.schemas import PortfolioInput, PortfolioOutput
from app.core.portfolio_agent import generate_portfolio

router = APIRouter(prefix="/portfolio", tags=["Portfolio Generator"])

@router.post("/", response_model=PortfolioOutput)
async def generate_portfolio_endpoint(data: PortfolioInput):
    result = await generate_portfolio(data)
    return result