"""
Campaign management module.
Handles multi-post campaigns with scheduling and coordination.
"""

from datetime import datetime
from typing import Dict, List, Optional

from backend.app.config import get_settings
from backend.app.graph import run_generate_flow
from backend.db.supabase import supabase_insert, supabase_select, supabase_delete

settings = get_settings()


async def create_campaign(
    user_id: str,
    name: str,
    platform: str,
    tone: str,
    topics: List[str],
    schedule: Dict[str, any],
    voice_matches: Optional[List[str]] = None,
) -> Dict[str, any]:
    """
    Create a new campaign with multiple posts.
    
    Args:
        user_id: User identifier
        name: Campaign name
        platform: Target platform
        tone: Content tone
        topics: List of topics for posts
        schedule: Scheduling configuration
        voice_matches: Matched voice IDs to use
    
    Returns:
        Created campaign record
    """
    record = {
        "user_id": user_id,
        "name": name,
        "platform": platform,
        "tone": tone,
        "topics": topics,
        "schedule": schedule,
        "voice_matches": voice_matches or [],
        "status": "draft",
        "created_at": datetime.utcnow().isoformat(),
    }
    result = await supabase_insert("campaigns", record)
    return result.data[0] if result.data else record


async def generate_campaign_posts(
    campaign_id: str,
    user_id: str,
    topics: List[str],
    platform: str,
    tone: str,
) -> List[Dict[str, any]]:
    """
    Generate posts for a campaign with consistent voice and context.
    
    Args:
        campaign_id: Campaign identifier
        user_id: User identifier
        topics: List of topics
        platform: Target platform
        tone: Content tone
    
    Returns:
        List of generated post drafts with consistent voice
    """
    # Get campaign to access voice_matches for consistency
    campaigns = await supabase_select("campaigns", filters={"id": campaign_id, "user_id": user_id}, limit=1)
    campaign = campaigns[0] if campaigns else None
    
    # Use campaign's voice matches if available for consistent style
    voice_matches = campaign.get("voice_matches", []) if campaign else []
    
    posts = []
    for topic in topics:
        # Generate with campaign's consistent tone and platform
        result = await run_generate_flow(
            user_id=user_id,
            topic=topic,
            tone=tone,  # Use campaign tone for consistency
            platform=platform,  # Use campaign platform for consistency
            include_cta=True,
        )
        post_record = {
            "campaign_id": campaign_id,
            "user_id": user_id,
            "topic": topic,
            "content": result.get("refined") or result.get("draft", ""),
            "hashtags": result.get("hashtags", ""),
            "status": "draft",
            "metadata": {
                "platform": platform,
                "tone": tone,
                "voice_matches": voice_matches,  # Store voice matches for reference
                "campaign_name": campaign.get("name") if campaign else None,
            },
        }
        db_result = await supabase_insert("campaign_posts", post_record)
        posts.append(db_result.data[0] if db_result.data else post_record)
    return posts


async def get_campaign_posts(campaign_id: str) -> List[Dict[str, any]]:
    """
    Get all posts for a campaign.
    
    Args:
        campaign_id: Campaign identifier
    
    Returns:
        List of campaign posts
    """
    rows = await supabase_select("campaign_posts", filters={"campaign_id": campaign_id})
    return rows


async def delete_campaign_post(post_id: str) -> None:
    """Delete a campaign post."""
    await supabase_delete("campaign_posts", {"id": post_id})

