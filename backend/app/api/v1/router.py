from fastapi import APIRouter
from app.api.v1.datasets import router as datasets_router
from app.api.v1.analysis import router as analysis_router
from app.api.v1.llm import router as llm_router
from app.api.v1.reports import router as reports_router

api_v1_router = APIRouter()

api_v1_router.include_router(datasets_router)
api_v1_router.include_router(analysis_router)
api_v1_router.include_router(llm_router)
api_v1_router.include_router(reports_router)
