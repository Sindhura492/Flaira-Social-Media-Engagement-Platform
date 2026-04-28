import asyncio
import random
from datetime import datetime
from typing import Any, Dict

from apscheduler.triggers.cron import CronTrigger

from backend.app.graph import run_generate_flow
from backend.app.schemas import AutomationJobCreate, AutomationLog
from backend.agents.draft_agent import fetch_trending_topics
from backend.db.supabase import supabase_insert
from backend.jobs.scheduler import schedule_cron_job


def generate_fake_metrics(platform: str) -> Dict[str, int]:
    """
    Generate fake analytics metrics based on platform.
    Returns realistic-looking metrics for testing/demo purposes.
    
    Args:
        platform: Platform name (linkedin, instagram, twitter, facebook)
    
    Returns:
        Dictionary of metrics appropriate for the platform
    """
    platform_lower = platform.lower()
    
    if platform_lower == "linkedin":
        # LinkedIn metrics: views, likes, comments, reposts (shares)
        views = random.randint(150, 5000)
        likes = random.randint(int(views * 0.02), int(views * 0.08))  # 2-8% engagement
        comments = random.randint(int(likes * 0.1), int(likes * 0.3))  # 10-30% of likes
        reposts = random.randint(int(likes * 0.05), int(likes * 0.15))  # 5-15% of likes
        return {
            "views": views,
            "likes": likes,
            "comments": comments,
            "reposts": reposts,
            "shares": reposts,  # LinkedIn uses both terms
            "reach": int(views * random.uniform(0.8, 1.2)),  # Reach similar to views
        }
    
    elif platform_lower in ["instagram", "ig"]:
        # Instagram metrics: likes, comments, shares, reach, impressions
        reach = random.randint(200, 8000)
        impressions = int(reach * random.uniform(1.1, 1.5))  # Impressions > reach
        likes = random.randint(int(reach * 0.03), int(reach * 0.12))  # 3-12% engagement
        comments = random.randint(int(likes * 0.08), int(likes * 0.25))  # 8-25% of likes
        shares = random.randint(int(likes * 0.02), int(likes * 0.08))  # 2-8% of likes
        return {
            "likes": likes,
            "comments": comments,
            "shares": shares,
            "reach": reach,
            "impressions": impressions,
        }
    
    elif platform_lower in ["twitter", "x", "twitter/x"]:
        # Twitter/X metrics: likes, retweets, replies, views
        views = random.randint(500, 15000)
        likes = random.randint(int(views * 0.01), int(views * 0.05))  # 1-5% engagement
        retweets = random.randint(int(likes * 0.1), int(likes * 0.4))  # 10-40% of likes
        replies = random.randint(int(likes * 0.05), int(likes * 0.2))  # 5-20% of likes
        return {
            "views": views,
            "likes": likes,
            "retweets": retweets,
            "replies": replies,
            "reposts": retweets,  # X uses "reposts" now
            "reach": int(views * random.uniform(0.7, 1.0)),
        }
    
    elif platform_lower == "facebook":
        # Facebook metrics: likes, comments, shares, reach
        reach = random.randint(300, 10000)
        likes = random.randint(int(reach * 0.02), int(reach * 0.1))  # 2-10% engagement
        comments = random.randint(int(likes * 0.1), int(likes * 0.3))  # 10-30% of likes
        shares = random.randint(int(likes * 0.05), int(likes * 0.2))  # 5-20% of likes
        return {
            "likes": likes,
            "comments": comments,
            "shares": shares,
            "reach": reach,
            "impressions": int(reach * random.uniform(1.1, 1.4)),
        }
    
    else:
        # Default/generic metrics
        views = random.randint(100, 3000)
        likes = random.randint(int(views * 0.02), int(views * 0.08))
        comments = random.randint(int(likes * 0.1), int(likes * 0.3))
        shares = random.randint(int(likes * 0.05), int(likes * 0.15))
        return {
            "views": views,
            "likes": likes,
            "comments": comments,
            "shares": shares,
            "reach": int(views * random.uniform(0.8, 1.2)),
        }


async def run_automation_job(job_record: Dict[str, Any]) -> None:
    """
    Executes a stored automation job:
    1) Resolve topic (e.g., fetch trending AI news)
    2) Run LangGraph generation flow with campaign voice if linked
    3) Persist draft + log outcome
    """
    user_id = job_record["user_id"]
    platform = job_record.get("platform", "linkedin")
    tone = job_record.get("tone", "concise")
    topic_seed = job_record.get("topic_seed") or "AI news"
    campaign_id = job_record.get("campaign_id")

    # If linked to campaign, get campaign details for consistent voice
    campaign = None
    if campaign_id:
        from backend.db.supabase import supabase_select
        campaigns = await supabase_select("campaigns", filters={"id": campaign_id, "user_id": user_id}, limit=1)
        if campaigns:
            campaign = campaigns[0]
            # Use campaign's platform and tone for consistency
            platform = campaign.get("platform", platform)
            tone = campaign.get("tone", tone)

    topics = await fetch_trending_topics([topic_seed] if topic_seed else None)
    topic = topics[0] if topics else topic_seed

    result = await run_generate_flow(
        user_id=user_id,
        topic=topic,
        tone=tone,
        platform=platform,
        include_cta=True,
    )

    # Combine hook, body, and cta into full post (same as /generate endpoint)
    hook = result.get("hook", "")
    body = result.get("body", "")
    cta = result.get("cta", "")
    optimized_body = result.get("optimized_body", body)
    
    # Build full content
    draft_content = f"{hook}\n\n{body}".strip()
    if cta:
        draft_content += f"\n\n{cta}"
    
    # Use optimized version if available
    optimized_content = f"{hook}\n\n{optimized_body}".strip()
    if cta:
        optimized_content += f"\n\n{cta}"
    
    final_content = optimized_content or draft_content

    # Store draft
    draft_payload = {
        "user_id": user_id,
        "title": f"Automation: {topic}" + (f" ({campaign.get('name')})" if campaign else ""),
        "content": final_content,
        "status": "draft",
        "metadata": {
            "hook": hook,
            "cta": cta,
            "hashtags": result.get("hashtags", ""),
            "automation_job_id": job_record["id"],
            "platform": platform,
            "tone": tone,
            "campaign_id": campaign_id,
        },
    }
    draft_res = await supabase_insert("drafts", draft_payload)
    draft_id = draft_res.data[0]["id"] if draft_res.data else None
    
    # Generate and track fake analytics metrics for the post
    if draft_id:
        fake_metrics = generate_fake_metrics(platform)
        from backend.analytics.results_tracker import track_post_performance
        
        # Use draft ID as post_id for tracking
        await track_post_performance(
            post_id=str(draft_id),
            platform=platform,
            metrics=fake_metrics,
            user_id=user_id,
            campaign_id=campaign_id,
        )
    
    # If linked to campaign, also create campaign post
    if campaign_id and campaign:
        campaign_post = {
            "campaign_id": campaign_id,
            "user_id": user_id,
            "topic": topic,
            "content": final_content,
            "hashtags": result.get("hashtags", ""),
            "status": "draft",
            "metadata": {
                "platform": platform,
                "tone": tone,
                "automation_job_id": job_record["id"],
            },
        }
        await supabase_insert("campaign_posts", campaign_post)

    # Log result
    log = AutomationLog(
        job_id=job_record["id"],
        status="success",
        message=f"Draft created for topic '{topic}'",
        payload={"draft_id": draft_res.data[0]["id"], "topic": topic},
    )
    await supabase_insert("automation_logs", log.model_dump())


async def create_automation_job(job: AutomationJobCreate) -> Dict[str, Any]:
    """
    Persist automation job in DB and register cron in APScheduler.
    """
    record = job.model_dump()
    # Store in DB
    result = await supabase_insert("automation_jobs", record)
    stored = result.data[0]

    cron = CronTrigger(
        hour=job.hour,
        minute=job.minute,
        timezone=job.timezone or "UTC",
    )

    # Register with scheduler
    schedule_cron_job(
        job_id=stored["id"],
        func=lambda: asyncio.create_task(run_automation_job(stored)),
        cron=cron,
    )
    return stored


async def bootstrap_jobs_from_db(existing_jobs: list[Dict[str, Any]]) -> None:
    """
    Register all persisted jobs into the scheduler at startup.
    """
    for job in existing_jobs:
        cron = CronTrigger(
            hour=job.get("hour", 9),
            minute=job.get("minute", 0),
            timezone=job.get("timezone") or "UTC",
        )
        schedule_cron_job(
            job_id=job["id"],
            func=lambda j=job: asyncio.create_task(run_automation_job(j)),
            cron=cron,
        )

