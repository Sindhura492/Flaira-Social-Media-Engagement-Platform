from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.agents.optimize_agent import refine_post
from backend.db.supabase import supabase_insert
from backend.app.schemas import DraftResponse, RefineRequest

router = APIRouter(prefix="/improve", tags=["improve"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/refine", response_model=DraftResponse)
async def refine(payload: RefineRequest, _: None = Depends(verify_api_key)):
    refined = await refine_post(
        user_id=payload.user_id,
        draft=payload.draft,
        goal=payload.goal,
        platform=payload.platform,
    )
    record = {
        "user_id": payload.user_id,
        "title": "Refined draft",
        "content": refined,
        "status": "draft",
        "metadata": {"goal": payload.goal, "platform": payload.platform},
    }
    result = await supabase_insert("drafts", record)
    created = result.data[0]
    return DraftResponse(**created)

