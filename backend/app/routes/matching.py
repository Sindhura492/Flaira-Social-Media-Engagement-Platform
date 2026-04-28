"""
Voice matching routes.
"""

from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.app.schemas import (
    VoiceMatchRequest,
    VoiceProfileRequest,
)
from backend.agents.voice_matcher import (
    analyze_voice_profile,
    find_matching_voices,
)

router = APIRouter(prefix="/matching", tags=["matching"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/analyze")
async def analyze_voice(
    payload: VoiceProfileRequest, _: None = Depends(verify_api_key)
):
    """Analyze a voice profile."""
    profile = await analyze_voice_profile(
        user_id=payload.user_id,
        content_samples=payload.content_samples,
        brand_values=payload.brand_values,
    )
    return profile


@router.post("/find")
async def find_voices(
    payload: VoiceMatchRequest, _: None = Depends(verify_api_key)
):
    """Find matching voices for a brand/campaign."""
    import logging
    logger = logging.getLogger(__name__)
    
    logger.info(f"Voice Matching: Request received - brand_tone={payload.brand_profile.get('tone')}, campaign_type={payload.campaign_requirements.get('type')}")
    
    matches = await find_matching_voices(
        brand_profile=payload.brand_profile,
        campaign_requirements=payload.campaign_requirements,
        top_k=payload.top_k or 5,
    )
    
    logger.info(f"Voice Matching: Returning {len(matches)} matches")
    return {"matches": matches}

