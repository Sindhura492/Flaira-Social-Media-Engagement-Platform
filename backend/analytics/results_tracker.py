"""
Results tracking and analytics module.
Tracks performance metrics and ROI for campaigns.
"""

from datetime import datetime
from typing import Dict, List, Optional

from backend.db.supabase import supabase_insert, supabase_select
from backend.rag.auto_ingest import AutoIngestOrchestrator


async def track_post_performance(
    post_id: str,
    platform: str,
    metrics: Dict[str, any],
    user_id: Optional[str] = None,
    campaign_id: Optional[str] = None,
) -> Dict[str, any]:
    """
    Track performance metrics for a post.
    Automatically triggers RAG learning if post performs well.
    
    Args:
        post_id: Post identifier
        platform: Platform name
        metrics: Performance metrics (likes, shares, comments, etc.)
        user_id: User identifier (optional, for auto-learning)
        campaign_id: Campaign identifier (optional, for linking to campaigns)
    
    Returns:
        Tracked record
    """
    record = {
        "post_id": post_id,
        "platform": platform,
        "metrics": metrics,
        "tracked_at": datetime.utcnow().isoformat(),
    }
    if user_id:
        record["user_id"] = user_id
    if campaign_id:
        record["campaign_id"] = campaign_id
    result = await supabase_insert("post_metrics", record)
    
    # Auto-learn from high-performing posts
    if user_id:
        try:
            orchestrator = AutoIngestOrchestrator(enable_performance_learning=True)
            # Learn in background without blocking
            import asyncio
            asyncio.create_task(
                orchestrator.learn_from_metrics(user_id, post_id, metrics)
            )
        except Exception:
            pass  # Don't fail if auto-learning fails
    
    return result.data[0] if result.data else record


async def get_campaign_results(
    campaign_id: str,
    user_id: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
) -> Dict[str, any]:
    """
    Get aggregated results for a campaign with detailed metrics.
    
    Args:
        campaign_id: Campaign identifier
        user_id: User identifier (for filtering)
        start_date: Start date filter
        end_date: End date filter
    
    Returns:
        Campaign results summary with posts list
    """
    filters = {"campaign_id": campaign_id, "user_id": user_id}
    rows = await supabase_select("post_metrics", filters=filters, limit=1000)
    
    if not rows:
        return {
            "campaign_id": campaign_id,
            "total_posts": 0,
            "total_likes": 0,
            "total_shares": 0,
            "total_comments": 0,
            "total_reach": 0,
            "avg_engagement_rate": 0,
            "posts": [],
        }
    
    total_likes = sum(r.get("metrics", {}).get("likes", 0) or 0 for r in rows)
    total_shares = sum(r.get("metrics", {}).get("shares", 0) or 0 for r in rows)
    total_comments = sum(r.get("metrics", {}).get("comments", 0) or 0 for r in rows)
    total_engagement = total_likes + total_shares + total_comments
    total_reach = sum(r.get("metrics", {}).get("reach", 0) or 0 for r in rows)
    
    # Calculate ROI (simplified: engagement per reach)
    avg_engagement_rate = (total_engagement / total_reach * 100) if total_reach > 0 else 0
    
    # Prepare posts list for charts
    posts = [
        {
            "post_id": r.get("post_id", ""),
            "metrics": r.get("metrics", {}),
            "tracked_at": r.get("tracked_at"),
        }
        for r in rows
    ]
    
    return {
        "campaign_id": campaign_id,
        "total_posts": len(rows),
        "total_likes": total_likes,
        "total_shares": total_shares,
        "total_comments": total_comments,
        "total_reach": total_reach,
        "avg_engagement_rate": avg_engagement_rate,
        "posts": posts,
    }


async def get_user_all_posts(
    user_id: str,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
) -> Dict[str, any]:
    """
    Get aggregated results for all posts by a user (including automation posts).
    
    Args:
        user_id: User identifier
        start_date: Start date filter
        end_date: End date filter
    
    Returns:
        All posts results summary with posts list
    """
    filters = {"user_id": user_id}
    rows = await supabase_select("post_metrics", filters=filters, limit=1000)
    
    if not rows:
        return {
            "user_id": user_id,
            "total_posts": 0,
            "total_likes": 0,
            "total_shares": 0,
            "total_comments": 0,
            "total_reach": 0,
            "total_views": 0,
            "avg_engagement_rate": 0,
            "posts": [],
            "by_platform": {},
        }
    
    total_likes = sum(r.get("metrics", {}).get("likes", 0) or 0 for r in rows)
    total_shares = sum(r.get("metrics", {}).get("shares", 0) or 0 for r in rows)
    total_comments = sum(r.get("metrics", {}).get("comments", 0) or 0 for r in rows)
    total_views = sum(r.get("metrics", {}).get("views", 0) or 0 for r in rows)
    total_engagement = total_likes + total_shares + total_comments
    total_reach = sum(r.get("metrics", {}).get("reach", 0) or 0 for r in rows)
    
    # Calculate ROI (simplified: engagement per reach)
    avg_engagement_rate = (total_engagement / total_reach * 100) if total_reach > 0 else 0
    
    # Group by platform
    by_platform = {}
    for row in rows:
        platform = row.get("platform", "unknown")
        if platform not in by_platform:
            by_platform[platform] = {
                "posts": 0,
                "likes": 0,
                "shares": 0,
                "comments": 0,
                "views": 0,
                "reach": 0,
            }
        metrics = row.get("metrics", {})
        by_platform[platform]["posts"] += 1
        by_platform[platform]["likes"] += metrics.get("likes", 0) or 0
        by_platform[platform]["shares"] += metrics.get("shares", 0) or 0
        by_platform[platform]["comments"] += metrics.get("comments", 0) or 0
        by_platform[platform]["views"] += metrics.get("views", 0) or 0
        by_platform[platform]["reach"] += metrics.get("reach", 0) or 0
    
    # Prepare posts list for charts
    posts = [
        {
            "post_id": r.get("post_id", ""),
            "platform": r.get("platform", ""),
            "campaign_id": r.get("campaign_id"),
            "metrics": r.get("metrics", {}),
            "tracked_at": r.get("tracked_at"),
        }
        for r in rows
    ]
    
    return {
        "user_id": user_id,
        "total_posts": len(rows),
        "total_likes": total_likes,
        "total_shares": total_shares,
        "total_comments": total_comments,
        "total_views": total_views,
        "total_reach": total_reach,
        "avg_engagement_rate": avg_engagement_rate,
        "posts": posts,
        "by_platform": by_platform,
    }

