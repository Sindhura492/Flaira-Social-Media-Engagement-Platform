from typing import Dict, List, Optional

import httpx
from openai import AsyncOpenAI
from tenacity import retry, stop_after_attempt, wait_random_exponential

from backend.app.config import get_settings
from backend.agents.style_agent import retrieve_style_context

settings = get_settings()
client = AsyncOpenAI(api_key=settings.openai_api_key)


@retry(wait=wait_random_exponential(min=1, max=6), stop=stop_after_attempt(3))
async def _chat(messages: List[Dict[str, str]], model: Optional[str] = None) -> str:
    response = await client.chat.completions.create(
        model=model or settings.llm_model, messages=messages, temperature=0.7
    )
    return response.choices[0].message.content or ""


async def fetch_trending_topics(topics: Optional[List[str]] = None) -> List[str]:
    if topics:
        return topics
    if not settings.news_api_key:
        return [
            "AI productivity tips",
            "Marketing automation",
            "Remote work culture",
            "Product launches",
        ]
    url = f"https://newsapi.org/v2/top-headlines?language=en&pageSize=5&apiKey={settings.news_api_key}"
    async with httpx.AsyncClient() as session:
        resp = await session.get(url, timeout=10)
        resp.raise_for_status()
        articles = resp.json().get("articles", [])
        return [a["title"] for a in articles if a.get("title")]


async def generate_post(
    user_id: str,
    topic: str,
    tone: str = "concise",
    platform: str = "twitter",
    include_cta: bool = False,
) -> str:
    style_snippets = await retrieve_style_context(user_id, topic, top_k=3)
    style_text = "\n\n".join([c for c, _ in style_snippets]) or "Direct, clear, engaging."
    prompt = f"""
You are a social media copywriter. Write one {platform} post on: "{topic}".
Tone: {tone}. CTA: {"yes" if include_cta else "no"}.
Mimic this style corpus:
{style_text}
Respond with only the post text, no markup.
"""
    return await _chat(
        [
            {"role": "system", "content": "You craft punchy, on-brand social posts."},
            {"role": "user", "content": prompt},
        ]
    )

