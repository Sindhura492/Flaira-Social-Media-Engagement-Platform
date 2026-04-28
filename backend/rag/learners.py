"""
Modular RAG learning strategies.
Different strategies for automatically ingesting content into RAG.
"""

from typing import Dict, List, Optional

from backend.db.supabase import supabase_select
from backend.rag.vector_store import upsert_style_sample, upsert_chunks
from backend.rag.load_docs import ingest_text_block


class BaseLearner:
    """Base class for all RAG learning strategies."""
    
    async def should_ingest(self, item: Dict) -> bool:
        """Determine if an item should be ingested into RAG."""
        raise NotImplementedError
    
    async def ingest(self, user_id: str, items: List[Dict]) -> int:
        """Ingest items into RAG. Returns count of ingested items."""
        raise NotImplementedError


class PerformanceBasedLearner(BaseLearner):
    """
    Learns from high-performing posts automatically.
    Ingests drafts that exceed engagement thresholds.
    """
    
    def __init__(
        self,
        min_engagement: int = 50,
        min_engagement_rate: float = 2.0,
        min_likes: int = 20,
    ):
        self.min_engagement = min_engagement
        self.min_engagement_rate = min_engagement_rate
        self.min_likes = min_likes
    
    async def should_ingest(self, item: Dict) -> bool:
        """Check if post meets performance thresholds."""
        metadata = item.get("metadata", {})
        metrics = metadata.get("metrics", {})
        
        likes = metrics.get("likes", 0) or 0
        shares = metrics.get("shares", 0) or 0
        comments = metrics.get("comments", 0) or 0
        reach = metrics.get("reach", 0) or 0
        
        total_engagement = likes + shares + comments
        engagement_rate = (total_engagement / reach * 100) if reach > 0 else 0
        
        return (
            total_engagement >= self.min_engagement
            and engagement_rate >= self.min_engagement_rate
            and likes >= self.min_likes
        )
    
    async def ingest(self, user_id: str, items: List[Dict]) -> int:
        """Ingest high-performing posts into RAG."""
        count = 0
        for item in items:
            if await self.should_ingest(item):
                content = item.get("content", "")
                if content:
                    await upsert_style_sample(
                        user_id=user_id,
                        source="auto_learned_performance",
                        content=content,
                    )
                    count += 1
        return count


class DraftBasedLearner(BaseLearner):
    """
    Learns from user-approved drafts.
    Ingests drafts that users mark as successful or publish.
    """
    
    def __init__(self, approved_statuses: List[str] = None):
        self.approved_statuses = approved_statuses or ["published", "approved", "success"]
    
    async def should_ingest(self, item: Dict) -> bool:
        """Check if draft is in approved status."""
        status = item.get("status", "").lower()
        return status in [s.lower() for s in self.approved_statuses]
    
    async def ingest(self, user_id: str, items: List[Dict]) -> int:
        """Ingest approved drafts into RAG."""
        count = 0
        for item in items:
            if await self.should_ingest(item):
                content = item.get("content", "")
                if content:
                    await upsert_style_sample(
                        user_id=user_id,
                        source="auto_learned_draft",
                        content=content,
                    )
                    count += 1
        return count


class ScheduledLearner(BaseLearner):
    """
    Scheduled learning from external sources or recent content.
    Can be configured to ingest from various sources periodically.
    """
    
    def __init__(self, days_back: int = 7, min_content_length: int = 50):
        self.days_back = days_back
        self.min_content_length = min_content_length
    
    async def should_ingest(self, item: Dict) -> bool:
        """Check if item meets scheduled learning criteria."""
        content = item.get("content", "")
        return len(content) >= self.min_content_length
    
    async def ingest(self, user_id: str, items: List[Dict]) -> int:
        """Ingest recent content into RAG."""
        count = 0
        for item in items:
            if await self.should_ingest(item):
                content = item.get("content", "")
                if content:
                    # Use chunking for longer content
                    if len(content) > 500:
                        await ingest_text_block(
                            user_id=user_id,
                            source="auto_learned_scheduled",
                            text=content,
                        )
                        count += 1
                    else:
                        await upsert_style_sample(
                            user_id=user_id,
                            source="auto_learned_scheduled",
                            content=content,
                        )
                        count += 1
        return count


class CampaignBasedLearner(BaseLearner):
    """
    Learns from successful campaign posts.
    Ingests content from campaigns that perform well.
    """
    
    def __init__(self, min_campaign_engagement: int = 100):
        self.min_campaign_engagement = min_campaign_engagement
    
    async def should_ingest(self, item: Dict) -> bool:
        """Check if campaign post should be learned from."""
        metadata = item.get("metadata", {})
        campaign_metrics = metadata.get("campaign_metrics", {})
        total_engagement = campaign_metrics.get("total_engagement", 0) or 0
        return total_engagement >= self.min_campaign_engagement
    
    async def ingest(self, user_id: str, items: List[Dict]) -> int:
        """Ingest successful campaign posts."""
        count = 0
        for item in items:
            if await self.should_ingest(item):
                content = item.get("content", "")
                if content:
                    await upsert_style_sample(
                        user_id=user_id,
                        source="auto_learned_campaign",
                        content=content,
                    )
                    count += 1
        return count

