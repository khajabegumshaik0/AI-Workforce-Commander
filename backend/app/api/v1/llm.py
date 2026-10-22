import json
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.llm.ollama_client import check_ollama_status, generate_research_assistance
from app.models.entities import AnalysisRun, AuthorMetric, Dataset
from app.schemas.pydantic_models import LLMChatRequest, LLMChatResponse, LLMStatusResponse

router = APIRouter(prefix="/llm", tags=["Local LLM Research Assistant"])

@router.get("/status", response_model=LLMStatusResponse)
async def get_ollama_status():
    """
    Checks if local Ollama is active.
    Guarantees 100% local operation without external paid APIs.
    """
    status_info = await check_ollama_status()
    return LLMStatusResponse(**status_info)

@router.post("/chat", response_model=LLMChatResponse)
async def chat_with_assistant(
    request: LLMChatRequest,
    db: Session = Depends(get_db)
):
    """
    Inquires about research findings, SNA metrics, and TOPSIS rankings.
    Grounds all answers in computed data, with a deterministic scientific fallback if Ollama is offline.
    """
    context_data: Dict[str, Any] = {}

    if request.analysis_id:
        run = db.query(AnalysisRun).filter(AnalysisRun.id == request.analysis_id).first()
        if run:
            dataset = db.query(Dataset).filter(Dataset.id == run.dataset_id).first()
            context_data["dataset_name"] = dataset.name if dataset else "AI-HRM Dataset"
            context_data["network_stats"] = json.loads(run.network_stats_json or "{}")

            metrics = db.query(AuthorMetric).filter(AuthorMetric.analysis_id == run.id).all()
            top_deg = sorted(metrics, key=lambda x: x.degree_centrality, reverse=True)[:5]
            top_bet = sorted(metrics, key=lambda x: x.betweenness_centrality, reverse=True)[:5]
            top_top = sorted(metrics, key=lambda x: (x.topsis_rank or 9999))[:5]

            context_data["top_degree"] = [{"author": m.author_name, "score": m.degree_centrality} for m in top_deg]
            context_data["top_betweenness"] = [{"author": m.author_name, "score": m.betweenness_centrality} for m in top_bet]
            context_data["top_topsis"] = [{"author": m.author_name, "rank": m.topsis_rank, "closeness_score": m.topsis_score} for m in top_top]

    result = await generate_research_assistance(
        question=request.question,
        context_data=context_data
    )

    return LLMChatResponse(**result)
