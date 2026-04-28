from typing import Any, Dict, List, Tuple

from backend.app.config import get_settings
from backend.db.supabase import (
    supabase_insert,
    supabase_rpc,
    supabase_select,
)
from backend.rag.embeddings import embed_texts

settings = get_settings()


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


async def upsert_chunks(
    user_id: str, source: str, chunks: List[str]
) -> int:
    """Batch upsert a list of chunks with embeddings."""
    embeddings = await embed_texts(chunks)
    for chunk, embedding in zip(chunks, embeddings):
        payload = {
            "user_id": user_id,
            "source": source,
            "content": chunk,
            "embedding": embedding,
        }
        await supabase_insert("user_styles", payload)
    return len(chunks)


async def similarity_search(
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

