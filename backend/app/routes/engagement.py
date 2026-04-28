"""
Engagement and commenting routes.
"""

from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.app.schemas import EngagementCommentRequest, EngagementResponseRequest
from backend.agents.engagement_agent import (
    generate_comment,
    generate_engagement_responses,
)

router = APIRouter(prefix="/engagement", tags=["engagement"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/comment")
async def create_comment(
    payload: EngagementCommentRequest, _: None = Depends(verify_api_key)
):
    """Generate a smart comment for a post."""
    comment = await generate_comment(
        user_id=payload.user_id,
        post_content=payload.post_content,
        context=payload.context,
        tone=payload.tone,
    )
    return {"comment": comment}


@router.post("/responses")
async def get_responses(
    payload: EngagementResponseRequest, _: None = Depends(verify_api_key)
):
    """Generate engagement response options."""
    responses = await generate_engagement_responses(
        user_id=payload.user_id,
        incoming_comment=payload.incoming_comment,
        original_post=payload.original_post,
        response_type=payload.response_type,
    )
    return {"responses": responses}

