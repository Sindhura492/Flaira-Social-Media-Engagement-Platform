from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.agents.style_agent import learn_style_sample, retrieve_style_context

router = APIRouter(prefix="/rag", tags=["rag"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/ingest")
async def ingest(user_id: str, content: str, source: str = "voice", _: None = Depends(verify_api_key)):
    await learn_style_sample(user_id=user_id, source=source, content=content)
    return {"status": "ok"}


@router.get("/similar")
async def similar(user_id: str, query: str, top_k: int = 3, _: None = Depends(verify_api_key)):
    results = await retrieve_style_context(user_id=user_id, query=query, top_k=top_k)
    return {"results": [{"content": c, "score": s} for c, s in results]}

