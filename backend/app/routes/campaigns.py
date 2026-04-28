"""
Campaign management routes.
"""

from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.app.schemas import CampaignCreateRequest, CampaignPostsRequest
from backend.campaigns.manager import (
    create_campaign,
    generate_campaign_posts,
    get_campaign_posts,
    delete_campaign_post,
)

router = APIRouter(prefix="/campaigns", tags=["campaigns"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/create")
async def create(
    payload: CampaignCreateRequest, _: None = Depends(verify_api_key)
):
    """Create a new campaign."""
    campaign = await create_campaign(
        user_id=payload.user_id,
        name=payload.name,
        platform=payload.platform,
        tone=payload.tone,
        topics=payload.topics,
        schedule=payload.schedule,
        voice_matches=payload.voice_matches,
    )
    return campaign


@router.post("/generate-posts")
async def generate_posts(
    payload: CampaignPostsRequest, _: None = Depends(verify_api_key)
):
    """Generate posts for a campaign."""
    posts = await generate_campaign_posts(
        campaign_id=payload.campaign_id,
        user_id=payload.user_id,
        topics=payload.topics,
        platform=payload.platform,
        tone=payload.tone,
    )
    return {"posts": posts}


@router.get("/{campaign_id}/posts")
async def list_posts(
    campaign_id: str, _: None = Depends(verify_api_key)
):
    """Get all posts for a campaign."""
    posts = await get_campaign_posts(campaign_id)
    return {"posts": posts}


@router.delete("/posts/{post_id}")
async def delete_post(
    post_id: str, _: None = Depends(verify_api_key)
):
    """Delete a single campaign post."""
    await delete_campaign_post(post_id)
    return {"status": "deleted", "id": post_id}


@router.get("/list/{user_id}")
async def list_campaigns(
    user_id: str, _: None = Depends(verify_api_key)
):
    """Get all campaigns for a user."""
    from backend.db.supabase import supabase_select
    campaigns = await supabase_select("campaigns", filters={"user_id": user_id}, limit=100)
    return {"campaigns": campaigns}


@router.delete("/{campaign_id}")
async def delete_campaign(
    campaign_id: str, _: None = Depends(verify_api_key)
):
    """Delete a campaign and all its posts."""
    from backend.db.supabase import supabase_delete
    
    # Delete campaign (cascade will delete related posts)
    await supabase_delete("campaigns", {"id": campaign_id})
    return {"status": "deleted", "id": campaign_id}

