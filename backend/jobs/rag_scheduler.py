"""
Scheduled RAG ingestion jobs.
Runs periodic tasks to automatically update RAG knowledge base.
"""

import asyncio
from datetime import datetime
from typing import Dict, List, Optional

from apscheduler.triggers.cron import CronTrigger

from backend.db.supabase import supabase_select
from backend.jobs.scheduler import schedule_cron_job
from backend.rag.auto_ingest import AutoIngestOrchestrator


async def run_scheduled_rag_update(user_id: Optional[str] = None) -> Dict[str, any]:
    """
    Scheduled task to update RAG for all users or a specific user.
    
    Args:
        user_id: Specific user ID, or None for all users
    
    Returns:
        Summary of ingestion results
    """
    orchestrator = AutoIngestOrchestrator()
    
    if user_id:
        user_ids = [user_id]
    else:
        # Get all unique user IDs from drafts
        drafts = await supabase_select("drafts", filters={}, limit=1000)
        user_ids = list(set(d.get("user_id") for d in drafts if d.get("user_id")))
    
    total_results = {}
    
    for uid in user_ids:
        if not uid:
            continue
        
        results = await orchestrator.scheduled_learning(uid, days_back=7)
        
        for strategy, count in results.items():
            total_results[strategy] = total_results.get(strategy, 0) + count
    
    return {
        "users_processed": len(user_ids),
        "ingestion_counts": total_results,
        "timestamp": datetime.utcnow().isoformat(),
    }


def schedule_rag_updates():
    """
    Schedule periodic RAG updates.
    Runs daily at 2 AM UTC to learn from recent content.
    """
    # Daily update at 2 AM UTC
    schedule_cron_job(
        job_id="rag_daily_update",
        func=lambda: asyncio.create_task(run_scheduled_rag_update()),
        cron=CronTrigger(hour=2, minute=0, timezone="UTC"),
    )
    
    # Weekly deep update on Sundays at 3 AM UTC
    schedule_cron_job(
        job_id="rag_weekly_update",
        func=lambda: asyncio.create_task(run_scheduled_rag_update()),
        cron=CronTrigger(day_of_week=6, hour=3, minute=0, timezone="UTC"),
    )


async def trigger_immediate_rag_update(user_id: str) -> Dict[str, any]:
    """
    Trigger immediate RAG update for a specific user.
    Useful when user wants to refresh their style immediately.
    
    Args:
        user_id: User identifier
    
    Returns:
        Ingestion results
    """
    orchestrator = AutoIngestOrchestrator()
    return await orchestrator.scheduled_learning(user_id, days_back=30)

