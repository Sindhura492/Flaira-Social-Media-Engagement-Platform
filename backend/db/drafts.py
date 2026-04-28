from typing import Any, Dict, List, Optional

from backend.db.supabase import supabase_insert, supabase_select


async def save_draft(
    user_id: str,
    content: str,
    title: Optional[str] = None,
    status: str = "draft",
    metadata: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    record = {
        "user_id": user_id,
        "title": title or "Draft",
        "content": content,
        "status": status,
        "metadata": metadata or {},
    }
    result = await supabase_insert("drafts", record)
    return result.data[0]


async def list_drafts(user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    # Filter out deleted drafts
    rows = await supabase_select("drafts", filters={"user_id": user_id}, limit=limit)
    # Filter out any drafts with status='deleted'
    return [row for row in rows if row.get("status") != "deleted"]


async def get_draft(draft_id: str) -> Optional[Dict[str, Any]]:
    rows = await supabase_select("drafts", filters={"id": draft_id}, limit=1)
    return rows[0] if rows else None


async def delete_draft(draft_id: str) -> bool:
    from backend.db.supabase import supabase_delete

    await supabase_delete("drafts", {"id": draft_id})
    return True

