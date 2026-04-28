import asyncio
from functools import lru_cache
from typing import Any, Dict, List, Optional

from supabase import Client, create_client

from backend.app.config import get_settings


@lru_cache
def get_supabase_client() -> Client:
    settings = get_settings()
    return create_client(
        settings.supabase_url,
        settings.supabase_service_role_key,
    )


async def supabase_insert(table: str, data: Dict[str, Any]) -> Any:
    client = get_supabase_client()
    return await asyncio.to_thread(lambda: client.table(table).insert(data).execute())


async def supabase_upsert(table: str, data: Dict[str, Any]) -> Any:
    client = get_supabase_client()
    return await asyncio.to_thread(lambda: client.table(table).upsert(data).execute())


async def supabase_select(
    table: str,
    filters: Optional[Dict[str, Any]] = None,
    limit: Optional[int] = None,
) -> List[Dict[str, Any]]:
    client = get_supabase_client()

    def _query():
        query = client.table(table).select("*")
        if filters:
            for key, value in filters.items():
                query = query.eq(key, value)
        if limit:
            query = query.limit(limit)
        return query.execute()

    result = await asyncio.to_thread(_query)
    return result.data or []


async def supabase_delete(table: str, filters: Dict[str, Any]) -> Any:
    client = get_supabase_client()

    def _delete():
        query = client.table(table).delete()
        for key, value in filters.items():
            query = query.eq(key, value)
        return query.execute()

    return await asyncio.to_thread(_delete)


async def supabase_rpc(fn: str, params: Dict[str, Any]) -> Any:
    client = get_supabase_client()
    return await asyncio.to_thread(lambda: client.rpc(fn, params=params).execute())

