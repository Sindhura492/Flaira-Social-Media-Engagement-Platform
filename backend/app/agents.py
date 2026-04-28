from typing import Dict, List, Optional

import httpx
from openai import OpenAI
from tenacity import retry, stop_after_attempt, wait_random_exponential

from .config import get_settings
from .rag import search_similar_styles


settings = get_settings()
client = OpenAI(api_key=settings.openai_api_key)


@retry(wait=wait_random_exponential(min=1, max=6), stop=stop_after_attempt(3))
def _chat(messages: List[Dict[str, str]], model: Optional[str] = None) -> str:
    response = client.chat.completions.create(
        model=model or settings.llm_model,
        messages=messages,
        temperature=0.7,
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
    style_snippets = await search_similar_styles(user_id, topic, top_k=3)
    style_text = "\n\n".join([c for c, _ in style_snippets]) or "Direct, clear, engaging."
    prompt = f"""
You are a social media copywriter. Write one {platform} post on: "{topic}".
Tone: {tone}. CTA: {"yes" if include_cta else "no"}.
Mimic this style corpus:
{style_text}
Respond with only the post text, no markup.
"""
    return _chat(
        [
            {"role": "system", "content": "You craft punchy, on-brand social posts."},
            {"role": "user", "content": prompt},
        ]
    )


async def refine_post(
    user_id: str, draft: str, goal: str, platform: Optional[str] = None
) -> str:
    style_snippets = await search_similar_styles(user_id, draft, top_k=3)
    style_text = "\n".join([c for c, _ in style_snippets]) or "Direct and helpful."
    prompt = f"""
Refine the draft below for {platform or "social"}.
Goal: {goal}.
Style samples to mimic:
{style_text}
Draft:
{draft}
Return the improved post only.
"""
    return _chat(
        [
            {"role": "system", "content": "You edit for clarity and impact."},
            {"role": "user", "content": prompt},
        ]
    )

