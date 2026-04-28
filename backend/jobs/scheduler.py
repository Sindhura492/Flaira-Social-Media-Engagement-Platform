from typing import Any, Awaitable, Callable, Coroutine

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

_scheduler: AsyncIOScheduler | None = None


def get_scheduler() -> AsyncIOScheduler:
    """Singleton AsyncIO scheduler."""
    global _scheduler
    if _scheduler is None:
        _scheduler = AsyncIOScheduler()
    return _scheduler


def ensure_scheduler_started() -> AsyncIOScheduler:
    scheduler = get_scheduler()
    if not scheduler.running:
        scheduler.start()
    return scheduler


def schedule_daily_automation(job: Callable[[], None]) -> None:
    """Legacy helper; schedules a daily job at 8:00 UTC."""
    scheduler = ensure_scheduler_started()
    scheduler.add_job(job, CronTrigger(hour=8, minute=0, timezone="UTC"))


def schedule_cron_job(
    job_id: str,
    func: Callable[..., Awaitable[Any]] | Callable[..., Coroutine[Any, Any, Any]],
    cron: CronTrigger,
    args: tuple[Any, ...] = (),
    kwargs: dict[str, Any] | None = None,
) -> None:
    """Register a job with a specific CronTrigger."""
    scheduler = ensure_scheduler_started()
    scheduler.add_job(
        func,
        trigger=cron,
        id=job_id,
        args=args,
        kwargs=kwargs or {},
        replace_existing=True,
    )


def remove_job(job_id: str) -> None:
    """Remove a scheduled job by ID."""
    scheduler = get_scheduler()
    try:
        scheduler.remove_job(job_id)
    except Exception as e:
        # Job might not exist, which is fine
        print(f"Could not remove job {job_id}: {e}")

