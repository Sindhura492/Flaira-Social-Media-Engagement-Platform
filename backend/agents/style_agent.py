from typing import List, Tuple

from backend.app.config import get_settings
from backend.rag.vector_store import similarity_search, upsert_style_sample

settings = get_settings()


async def learn_style_sample(user_id: str, source: str, content: str) -> None:
    """Persist a style sample with embedding into Supabase."""
    await upsert_style_sample(user_id=user_id, source=source, content=content)


async def retrieve_style_context(
    user_id: str, query: str, top_k: int = 3
) -> List[Tuple[str, float]]:
    """Fetch similar style snippets to condition generation/refinement."""
    return await similarity_search(user_id=user_id, query=query, top_k=top_k)

