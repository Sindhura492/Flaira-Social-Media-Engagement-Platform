import logging

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
from backend.routes import (
    automation_router,
    content_router,
    improve_router,
    rag_router,
)
from backend.app.routes.api import router as api_router
from backend.app.routes.engagement import router as engagement_router
from backend.app.routes.matching import router as matching_router
from backend.app.routes.campaigns import router as campaigns_router
from backend.app.routes.analytics import router as analytics_router
from backend.app.routes.rag_auto import router as rag_auto_router
from backend.app.routes.auth import router as auth_router
from backend.app.graph import run_generate_stream
from backend.jobs.rag_scheduler import schedule_rag_updates

settings = get_settings()

app = FastAPI(
    title="AI Social Media Agent Platform",
    description="LLM-powered social content generator with RAG and automation",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(content_router)
app.include_router(improve_router)
app.include_router(rag_router)
app.include_router(automation_router)
app.include_router(api_router)
app.include_router(engagement_router)
app.include_router(matching_router)
app.include_router(campaigns_router)
app.include_router(analytics_router)
app.include_router(rag_auto_router)
app.include_router(auth_router)

# Initialize scheduled RAG updates on startup
@app.on_event("startup")
async def startup_event():
    import logging
    logger = logging.getLogger(__name__)
    logger.info("Application starting up - logging configured")
    schedule_rag_updates()


@app.get("/healthz")
async def health():
    return {"status": "ok"}


@app.websocket("/ws/agent-status")
async def ws_agent_status(websocket: WebSocket):
    await websocket.accept()
    try:
        params = websocket.query_params
        user_id = params.get("user_id") or "demo-user"
        topic = params.get("topic") or "AI productivity tips"
        tone = params.get("tone") or "concise"
        platform = params.get("platform") or "twitter"
        async for event in run_generate_stream(
            user_id=user_id, topic=topic, tone=tone, platform=platform
        ):
            await websocket.send_json(event)
    except WebSocketDisconnect:
        return
    except Exception as e:
        await websocket.send_json({"stage": "error", "error": str(e)})
    finally:
        await websocket.close()

