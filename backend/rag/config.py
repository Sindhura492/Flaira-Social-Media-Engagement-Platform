"""
RAG auto-ingestion configuration.
Configure which learning strategies are enabled.
"""

from pydantic import BaseModel


class RAGConfig(BaseModel):
    """Configuration for automatic RAG ingestion."""
    
    # Enable/disable learning strategies
    enable_performance_learning: bool = True
    enable_draft_learning: bool = True
    enable_scheduled_learning: bool = True
    enable_campaign_learning: bool = True
    
    # Performance-based learning thresholds
    min_engagement: int = 50
    min_engagement_rate: float = 2.0
    min_likes: int = 20
    
    # Draft-based learning
    approved_statuses: list[str] = ["published", "approved", "success"]
    
    # Scheduled learning
    days_back: int = 7
    min_content_length: int = 50
    
    # Campaign learning
    min_campaign_engagement: int = 100


# Default configuration
default_config = RAGConfig()

