import asyncio
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.app.graph import run_generate_flow
from backend.app.schemas import (
    AutomationJobCreate,
    AutomationRequest,
    DraftResponse,
    GenerateRequest,
    GenerateResponse,
    ImproveRequest,
    RagEmbedRequest,
    RagQueryRequest,
)
from backend.agents.optimize_agent import refine_post
from backend.agents.style_agent import learn_style_sample, retrieve_style_context
from backend.db.supabase import supabase_insert
from backend.jobs.scheduler import schedule_daily_automation
from backend.rag.auto_ingest import AutoIngestOrchestrator

router = APIRouter(tags=["api"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.get("/health")
async def health():
    return {"status": "ok"}


@router.post("/generate", response_model=GenerateResponse)
async def generate(payload: GenerateRequest, _: None = Depends(verify_api_key)):
    result = await run_generate_flow(
        user_id=payload.user_id,
        topic=payload.topic,
        tone=payload.tone or "professional",
        platform=payload.platform or "linkedin",
        include_cta=payload.include_cta,
    )
    
    # Combine hook, body, and cta into full post
    hook = result.get("hook", "")
    body = result.get("body", "")
    cta = result.get("cta", "") if payload.include_cta else ""
    
    draft_content = f"{hook}\n\n{body}".strip()
    if cta:
        draft_content += f"\n\n{cta}"
    
    optimized_content = result.get("optimized_body", body)
    if hook:
        optimized_content = f"{hook}\n\n{optimized_content}".strip()
    if cta:
        optimized_content += f"\n\n{cta}"
    
    record = {
        "user_id": payload.user_id,
        "title": payload.topic,
        "content": optimized_content or draft_content,
        "status": "draft",
        "metadata": {
            "tone": payload.tone,
            "platform": payload.platform,
            "hashtags": result.get("hashtags", ""),
            "campaign_id": payload.campaign_id,
        },
    }
    draft_result = await supabase_insert("drafts", record)
    
    # Auto-learn from generated content (async, non-blocking)
    # Only learn if user has enabled auto-learning in settings
    try:
        orchestrator = AutoIngestOrchestrator(enable_draft_learning=True)
        # Learn in background without blocking response
        asyncio.create_task(
            orchestrator.learn_from_draft(payload.user_id, draft_result.data[0] if draft_result.data else record)
        )
    except Exception:
        pass  # Don't fail if auto-learning fails
    
    return GenerateResponse(
        draft=draft_content,
        refined=optimized_content,
        hashtags=result.get("hashtags", ""),
    )


@router.post("/improve", response_model=DraftResponse)
async def improve(payload: ImproveRequest, _: None = Depends(verify_api_key)):
    refined = await refine_post(
        user_id=payload.user_id,
        draft=payload.draft,
        goal=payload.goal,
        platform=payload.platform,
    )
    record = {
        "user_id": payload.user_id,
        "title": "Refined draft",
        "content": refined,
        "status": "draft",
        "metadata": {"goal": payload.goal, "platform": payload.platform},
    }
    result = await supabase_insert("drafts", record)
    created = result.data[0]
    return DraftResponse(**created)


@router.post("/rag/embed")
async def rag_embed(payload: RagEmbedRequest, _: None = Depends(verify_api_key)):
    await learn_style_sample(
        user_id=payload.user_id, source=payload.source, content=payload.content
    )
    return {"status": "ok"}


@router.post("/rag/query")
async def rag_query(payload: RagQueryRequest, _: None = Depends(verify_api_key)):
    results = await retrieve_style_context(
        user_id=payload.user_id, query=payload.query, top_k=payload.top_k
    )
    return {"results": [{"content": c, "score": s} for c, s in results]}


@router.post("/automation/create")
async def automation_create(
    payload: AutomationJobCreate, _: None = Depends(verify_api_key)
):
    """Create and persist an automation job."""
    from backend.jobs.automation import create_automation_job
    job = await create_automation_job(payload)
    return job

