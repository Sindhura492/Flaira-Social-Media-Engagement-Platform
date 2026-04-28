"""
Automatic RAG ingestion routes.
Endpoints for triggering and managing automatic RAG learning.
"""

from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.app.schemas import RagAutoLearnRequest
from backend.jobs.rag_scheduler import trigger_immediate_rag_update
from backend.rag.auto_ingest import AutoIngestOrchestrator

router = APIRouter(prefix="/rag/auto", tags=["rag-auto"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/learn-from-drafts")
async def learn_from_drafts(
    payload: RagAutoLearnRequest, _: None = Depends(verify_api_key)
):
    """
    Trigger immediate RAG learning from user's drafts.
    """
    orchestrator = AutoIngestOrchestrator()
    results = await orchestrator.learn_from_user_drafts(
        user_id=payload.user_id,
        days_back=payload.days_back or 30,
        limit=payload.limit or 100,
    )
    return {
        "status": "completed",
        "user_id": payload.user_id,
        "ingestion_results": results,
    }


@router.post("/learn-from-campaign")
async def learn_from_campaign(
    user_id: str, campaign_id: str, _: None = Depends(verify_api_key)
):
    """
    Trigger RAG learning from a specific campaign.
    """
    orchestrator = AutoIngestOrchestrator()
    results = await orchestrator.learn_from_campaign(user_id, campaign_id)
    return {
        "status": "completed",
        "campaign_id": campaign_id,
        "ingestion_results": results,
    }


@router.post("/trigger-update")
async def trigger_update(
    user_id: str, _: None = Depends(verify_api_key)
):
    """
    Trigger immediate RAG update for a user.
    """
    results = await trigger_immediate_rag_update(user_id)
    return {
        "status": "completed",
        "user_id": user_id,
        "results": results,
    }

