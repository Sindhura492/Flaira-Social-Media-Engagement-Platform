from typing import List

from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.agents import generate_post, refine_post, learn_style_sample
from backend.db.supabase import supabase_insert, supabase_select, supabase_delete
from backend.app.schemas import (
    DraftResponse,
    GenerateRequest,
    StyleIngestRequest,
)


router = APIRouter(prefix="/content", tags=["content"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/ingest/style")
async def ingest_style(
    payload: StyleIngestRequest, _: None = Depends(verify_api_key)
):
    await learn_style_sample(payload.user_id, payload.source, payload.content)
    return {"status": "ok"}


@router.get("/drafts", response_model=List[DraftResponse])
async def list_drafts(user_id: str, _: None = Depends(verify_api_key)):
    from backend.db.drafts import list_drafts as list_drafts_func
    rows = await list_drafts_func(user_id, limit=50)
    return [DraftResponse(**row) for row in rows]


@router.get("/drafts/{draft_id}")
async def get_draft(draft_id: str, user_id: str, _: None = Depends(verify_api_key)):
    """Get a single draft by ID. Requires user_id to ensure user can only access their own drafts."""
    from backend.db.supabase import supabase_select
    import logging
    logger = logging.getLogger(__name__)
    
    # First get the draft by ID only (to check if it exists)
    rows_by_id = await supabase_select(
        "drafts",
        filters={"id": draft_id},
        limit=1
    )
    
    if not rows_by_id:
        logger.warning(f"Draft {draft_id} not found in database")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Draft not found"
        )
    
    draft = rows_by_id[0]
    
    # Check if draft belongs to user
    if draft.get("user_id") != user_id:
        logger.warning(f"Draft {draft_id} belongs to different user. Requested by {user_id}, owned by {draft.get('user_id')}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Draft not found"
        )
    
    # Filter out deleted drafts
    if draft.get("status") == "deleted":
        logger.warning(f"Draft {draft_id} is deleted")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Draft not found"
        )
    
    return DraftResponse(**draft)


@router.get("/styles/{user_id}")
async def list_styles(user_id: str, _: None = Depends(verify_api_key)):
    """Get all style samples for a user."""
    styles = await supabase_select(
        "user_styles",
        filters={"user_id": user_id},
        limit=100
    )
    # Return without embeddings for security
    return {
        "styles": [
            {
                "id": style.get("id"),
                "source": style.get("source"),
                "content": style.get("content"),
                "created_at": style.get("created_at"),
            }
            for style in styles
        ]
    }


@router.post("/drafts/{draft_id}/delete")
async def delete_draft(draft_id: str, _: None = Depends(verify_api_key)):
    from backend.db.drafts import delete_draft as delete_draft_func
    await delete_draft_func(draft_id)
    return {"status": "deleted", "id": draft_id}


@router.post("/styles/{style_id}/delete")
async def delete_style(style_id: str, user_id: str, _: None = Depends(verify_api_key)):
    """Delete a user style sample."""
    # Ensure style belongs to user before deleting
    styles = await supabase_select(
        "user_styles", filters={"id": style_id, "user_id": user_id}, limit=1
    )
    if not styles:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Style not found")
    await supabase_delete("user_styles", {"id": style_id, "user_id": user_id})
    return {"status": "deleted", "id": style_id}

