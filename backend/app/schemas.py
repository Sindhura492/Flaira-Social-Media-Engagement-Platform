from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class StyleIngestRequest(BaseModel):
    user_id: str = Field(..., description="User identifier")
    content: str = Field(..., description="Raw text from voice or past posts")
    source: str = Field(..., description="Where the style sample came from (voice, post, etc.)")


class GenerateRequest(BaseModel):
    user_id: str
    topic: str
    tone: Optional[str] = "professional"
    platform: Optional[str] = "linkedin"
    include_cta: bool = False
    campaign_id: Optional[str] = None
    campaign_id: Optional[str] = None


class ImproveRequest(BaseModel):
    user_id: str
    draft: str
    goal: Literal[
        "shorten",
        "expand",
        "simplify",
        "formalize",
        "casual",
        "engaging",
        "viral",
    ] = "shorten"
    platform: Optional[str] = None


# Alias for backward compatibility
RefineRequest = ImproveRequest


class RagEmbedRequest(BaseModel):
    user_id: str
    content: str
    source: str = "voice"


class RagQueryRequest(BaseModel):
    user_id: str
    query: str
    top_k: int = 3


class DraftResponse(BaseModel):
    id: str
    user_id: str
    title: Optional[str]
    content: str
    status: str
    metadata: dict = Field(default_factory=dict)


class AutomationRequest(BaseModel):
    user_id: str
    cadence: Literal["daily", "weekly"] = "daily"
    topics: Optional[List[str]] = None


class GenerateResponse(BaseModel):
    draft: str
    refined: str
    hashtags: str


class AutomationJobCreate(BaseModel):
    user_id: str
    platform: str = "linkedin"
    tone: str = "concise"
    topic_seed: str = "AI news"
    hour: int = 9
    minute: int = 0
    timezone: str = "UTC"
    campaign_id: str | None = None  # Optional campaign to link automation to


class AutomationLog(BaseModel):
    job_id: str
    status: Literal["success", "error"]
    message: str
    payload: dict = Field(default_factory=dict)


# Engagement schemas
class EngagementCommentRequest(BaseModel):
    user_id: str
    post_content: str
    context: Optional[str] = None
    tone: str = "authentic"


class EngagementResponseRequest(BaseModel):
    user_id: str
    incoming_comment: str
    original_post: str
    response_type: str = "reply"


# Voice matching schemas
class VoiceProfileRequest(BaseModel):
    user_id: str
    content_samples: List[str]
    brand_values: Optional[List[str]] = None


class VoiceMatchRequest(BaseModel):
    brand_profile: dict
    campaign_requirements: dict
    top_k: Optional[int] = 5


# Campaign schemas
class CampaignCreateRequest(BaseModel):
    user_id: str
    name: str
    platform: str
    tone: str
    topics: List[str]
    schedule: dict
    voice_matches: Optional[List[str]] = None


class CampaignPostsRequest(BaseModel):
    campaign_id: str
    user_id: str
    topics: List[str]
    platform: str
    tone: str


# RAG Auto-learning schemas
class RagAutoLearnRequest(BaseModel):
    user_id: str
    days_back: Optional[int] = 30
    limit: Optional[int] = 100

