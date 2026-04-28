"""
Automatic RAG ingestion orchestrator.
Coordinates different learning strategies to automatically build RAG knowledge base.
"""

from datetime import datetime, timedelta
from typing import Dict, List, Optional

from backend.db.supabase import supabase_select
from backend.rag.learners import (
    BaseLearner,
    CampaignBasedLearner,
    DraftBasedLearner,
    PerformanceBasedLearner,
    ScheduledLearner,
)


class AutoIngestOrchestrator:
    """
    Orchestrates automatic RAG ingestion using multiple learning strategies.
    """
    
    def __init__(
        self,
        enable_performance_learning: bool = True,
        enable_draft_learning: bool = True,
        enable_scheduled_learning: bool = True,
        enable_campaign_learning: bool = True,
    ):
        self.learners: List[BaseLearner] = []
        
        if enable_performance_learning:
            self.learners.append(PerformanceBasedLearner())
        if enable_draft_learning:
            self.learners.append(DraftBasedLearner())
        if enable_scheduled_learning:
            self.learners.append(ScheduledLearner())
        if enable_campaign_learning:
            self.learners.append(CampaignBasedLearner())
    
    async def learn_from_draft(
        self, user_id: str, draft: Dict, strategy: Optional[str] = None
    ) -> bool:
        """
        Automatically learn from a single draft.
        
        Args:
            user_id: User identifier
            draft: Draft dictionary with content and metadata
            strategy: Specific learning strategy to use (None = all applicable)
        
        Returns:
            True if ingested, False otherwise
        """
        if not draft.get("content"):
            return False
        
        for learner in self.learners:
            if strategy and learner.__class__.__name__.lower() != strategy.lower():
                continue
            
            if await learner.should_ingest(draft):
                await learner.ingest(user_id, [draft])
                return True
        
        return False
    
    async def learn_from_user_drafts(
        self, user_id: str, days_back: int = 30, limit: int = 100
    ) -> Dict[str, int]:
        """
        Learn from user's recent drafts automatically.
        
        Args:
            user_id: User identifier
            days_back: How many days back to look
            limit: Maximum number of drafts to process
        
        Returns:
            Dictionary with counts per learning strategy
        """
        # Fetch recent drafts
        filters = {"user_id": user_id}
        drafts = await supabase_select("drafts", filters=filters, limit=limit)
        
        if not drafts:
            return {}
        
        results = {}
        
        for learner in self.learners:
            learner_name = learner.__class__.__name__
            count = await learner.ingest(user_id, drafts)
            if count > 0:
                results[learner_name] = count
        
        return results
    
    async def learn_from_campaign(
        self, user_id: str, campaign_id: str
    ) -> Dict[str, int]:
        """
        Learn from campaign posts automatically.
        
        Args:
            user_id: User identifier
            campaign_id: Campaign identifier
        
        Returns:
            Dictionary with ingestion counts
        """
        # Fetch campaign posts
        filters = {"campaign_id": campaign_id, "user_id": user_id}
        posts = await supabase_select("campaign_posts", filters=filters, limit=100)
        
        if not posts:
            return {}
        
        results = {}
        
        for learner in self.learners:
            if isinstance(learner, CampaignBasedLearner):
                count = await learner.ingest(user_id, posts)
                if count > 0:
                    results["CampaignBasedLearner"] = count
        
        return results
    
    async def scheduled_learning(
        self, user_id: str, days_back: int = 7
    ) -> Dict[str, int]:
        """
        Scheduled learning task - runs periodically to update RAG.
        
        Args:
            user_id: User identifier
            days_back: How many days back to look for content
        
        Returns:
            Dictionary with ingestion counts per strategy
        """
        # Fetch recent content from multiple sources
        filters = {"user_id": user_id}
        drafts = await supabase_select("drafts", filters=filters, limit=50)
        
        results = {}
        
        for learner in self.learners:
            if isinstance(learner, ScheduledLearner):
                count = await learner.ingest(user_id, drafts)
                if count > 0:
                    results["ScheduledLearner"] = count
        
        return results
    
    async def learn_from_metrics(
        self, user_id: str, post_id: str, metrics: Dict
    ) -> bool:
        """
        Learn from post metrics when they're updated.
        Triggered when post performance data is received.
        
        Args:
            user_id: User identifier
            post_id: Post identifier (can be UUID or URL/extracted ID)
            metrics: Performance metrics
        
        Returns:
            True if ingested
        """
        # Check if post_id is a valid UUID format
        import re
        uuid_pattern = re.compile(
            r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
            re.IGNORECASE
        )
        
        # Try to find the draft by ID if it's a UUID, otherwise skip
        post = None
        if uuid_pattern.match(post_id):
            filters = {"id": post_id, "user_id": user_id}
            posts = await supabase_select("drafts", filters=filters, limit=1)
            if posts:
                post = posts[0]
        
        # If not found by UUID, try to find by metadata.post_id or content matching
        if not post:
            # Try searching by metadata if post_id was stored there
            all_drafts = await supabase_select("drafts", filters={"user_id": user_id}, limit=100)
            for draft in all_drafts:
                metadata = draft.get("metadata", {})
                # Check if this draft's metadata has a matching post_id
                if metadata.get("post_id") == post_id or metadata.get("external_post_id") == post_id:
                    post = draft
                    break
        
        # If still not found, skip learning (post_id might be external URL/ID)
        if not post:
            return False
        
        post["metadata"] = post.get("metadata", {})
        post["metadata"]["metrics"] = metrics
        
        # Use performance-based learner
        for learner in self.learners:
            if isinstance(learner, PerformanceBasedLearner):
                if await learner.should_ingest(post):
                    await learner.ingest(user_id, [post])
                    return True
        
        return False
