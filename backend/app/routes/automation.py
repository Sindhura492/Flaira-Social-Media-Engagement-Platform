from fastapi import APIRouter, Depends, Header, HTTPException, status

from backend.app.config import get_settings
from backend.agents import fetch_trending_topics, generate_post
from backend.db.supabase import supabase_insert
from backend.app.schemas import AutomationRequest, DraftResponse


router = APIRouter(prefix="/automation", tags=["automation"])


def verify_api_key(x_api_key: str = Header(...)):
    settings = get_settings()
    if x_api_key != settings.backend_api_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid API key"
        )


@router.post("/daily", response_model=DraftResponse)
async def create_daily(payload: AutomationRequest, _: None = Depends(verify_api_key)):
    topics = await fetch_trending_topics(payload.topics)
    topic = topics[0] if topics else "AI productivity"
    content = await generate_post(
        user_id=payload.user_id,
        topic=topic,
        tone="concise",
        platform="twitter",
        include_cta=True,
    )
    record = {
        "user_id": payload.user_id,
        "title": f"Automated: {topic}",
        "content": content,
        "status": "draft",
        "metadata": {"automation": payload.cadence},
    }
    result = await supabase_insert("drafts", record)
    created = result.data[0]
    return DraftResponse(**created)


@router.get("/list/{user_id}")
async def list_automations(
    user_id: str, _: None = Depends(verify_api_key)
):
    """Get all automation jobs for a user."""
    from backend.db.supabase import supabase_select
    automations = await supabase_select("automation_jobs", filters={"user_id": user_id}, limit=100)
    return {"automations": automations}


@router.post("/run/{job_id}")
async def run_automation_now(
    job_id: str, _: None = Depends(verify_api_key)
):
    """Manually trigger an automation job to run immediately."""
    from backend.db.supabase import supabase_select
    from backend.jobs.automation import run_automation_job
    
    # Get the job from database
    jobs = await supabase_select("automation_jobs", filters={"id": job_id}, limit=1)
    if not jobs:
        raise HTTPException(status_code=404, detail="Automation job not found")
    
    job = jobs[0]
    # Run the job immediately
    await run_automation_job(job)
    return {"status": "success", "message": "Automation job executed successfully"}


@router.delete("/{job_id}")
async def delete_automation(
    job_id: str, _: None = Depends(verify_api_key)
):
    """Delete an automation job."""
    from backend.db.supabase import supabase_delete
    from backend.jobs.scheduler import remove_job
    
    # Remove from scheduler
    try:
        remove_job(job_id)
    except Exception as e:
        print(f"Warning: Could not remove job from scheduler: {e}")
    
    # Delete from database
    await supabase_delete("automation_jobs", {"id": job_id})
    return {"status": "deleted", "id": job_id}

