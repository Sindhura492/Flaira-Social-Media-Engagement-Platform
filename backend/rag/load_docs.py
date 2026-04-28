from typing import List

from backend.rag.vector_store import upsert_style_sample


def split_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    """Naive splitter for text into overlapping chunks."""
    cleaned = text.strip()
    if not cleaned:
        return []
    chunks = []
    start = 0
    while start < len(cleaned):
        end = min(len(cleaned), start + chunk_size)
        chunk = cleaned[start:end]
        chunks.append(chunk)
        start += chunk_size - overlap
    return chunks


async def ingest_text_block(user_id: str, source: str, text: str) -> int:
    """
    Ingest raw text by chunking and upserting embeddings into Supabase.
    Returns number of chunks stored.
    """
    chunks = split_text(text)
    for chunk in chunks:
        await upsert_style_sample(user_id=user_id, source=source, content=chunk)
    return len(chunks)

