import asyncio
from typing import Any, Dict, List, Tuple

from openai import OpenAI

from .config import get_settings
from .db import supabase_insert, supabase_select, supabase_rpc


settings = get_settings()
client = OpenAI(api_key=settings.openai_api_key)


async def embed_texts(texts: List[str]) -> List[List[float]]:
    """Embed a list of texts using OpenAI embeddings."""
    response = await asyncio.to_thread(
        lambda: client.embeddings.create(
            model=settings.embedding_model,
            input=texts,
        )
    )
    return [item.embedding for item in response.data]


async def upsert_style_sample(
    user_id: str, source: str, content: str
) -> Dict[str, Any]:
    embeddings = await embed_texts([content])
    payload = {
        "user_id": user_id,
        "source": source,
        "content": content,
        "embedding": embeddings[0],
    }
    return await supabase_insert("user_styles", payload)


async def search_similar_styles(
    user_id: str, query: str, top_k: int = 3
) -> List[Tuple[str, float]]:
    """Semantic search over style samples using Supabase pgvector."""
    [query_embedding] = await embed_texts([query])
    try:
        rpc_result = await supabase_rpc(
            "match_user_styles",
            {"uid": user_id, "query_embedding": query_embedding, "match_count": top_k},
        )
        rows = rpc_result.data or []
        return [(row["content"], row.get("score", 0.0)) for row in rows]
    except Exception:
        rows = await supabase_select(
            "user_styles", filters={"user_id": user_id}, limit=top_k
        )
        return [(row["content"], 0.0) for row in rows]

