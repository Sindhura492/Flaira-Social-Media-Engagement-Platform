"""
Analytics and results tracking routes.
"""

from typing import Optional

from fastapi import APIRouter, Body, Depends, Header, HTTPException, status
from pydantic import BaseModel

from backend.app.config import get_settings
from backend.analytics.results_tracker import (
    get_campaign_results,
    get_user_all_posts,
    track_post_performance,
)
from backend.analytics.metrics_extractor import extract_metrics_from_url
from backend.analytics.url_parser import parse_social_media_url

router = APIRouter(prefix="/analytics", tags=["analytics"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


class TrackPostRequest(BaseModel):
    post_id: str
    platform: str
    metrics: dict
    user_id: Optional[str] = None
    campaign_id: Optional[str] = None


class ExtractMetricsRequest(BaseModel):
    url: str


@router.post("/extract")
async def extract_metrics(
    payload: ExtractMetricsRequest,
    _: None = Depends(verify_api_key),
):
    """Extract metrics from a social media URL."""
    try:
        result = await extract_metrics_from_url(payload.url)
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to extract metrics: {str(e)}",
        )


@router.post("/parse-url")
async def parse_url(
    payload: ExtractMetricsRequest,
    _: None = Depends(verify_api_key),
):
    """Parse a social media URL to extract platform and post ID."""
    platform, post_id, post_type = parse_social_media_url(payload.url)
    
    if not platform or not post_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not parse URL. Please enter a valid social media post URL.",
        )
    
    return {
        "platform": platform,
        "post_id": post_id,
        "post_type": post_type,
        "url": payload.url,
    }


@router.post("/track")
async def track(
    payload: TrackPostRequest,
    _: None = Depends(verify_api_key),
):
    """Track post performance metrics. Auto-learns from high-performing posts."""
    result = await track_post_performance(
        payload.post_id,
        payload.platform,
        payload.metrics,
        payload.user_id,
        payload.campaign_id,
    )
    return result


@router.get("/campaign/{campaign_id}")
async def campaign_results(
    campaign_id: str,
    user_id: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    _: None = Depends(verify_api_key),
):
    """Get campaign results. Verifies campaign belongs to user if user_id provided."""
    from typing import Optional
    from backend.db.supabase import supabase_select
    
    # Verify campaign belongs to user if user_id is provided
    if user_id:
        campaigns = await supabase_select("campaigns", filters={"id": campaign_id, "user_id": user_id}, limit=1)
        if not campaigns:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Campaign not found or access denied"
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="user_id is required"
        )
    
    results = await get_campaign_results(campaign_id, user_id, start_date, end_date)
    return results


@router.get("/user/{user_id}")
async def user_all_posts(
    user_id: str,
    start_date: str | None = None,
    end_date: str | None = None,
    _: None = Depends(verify_api_key),
):
    """Get all posts analytics for a user (including automation posts)."""
    results = await get_user_all_posts(user_id, start_date, end_date)
    return results

