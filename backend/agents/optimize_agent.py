from typing import Dict, List, Optional

from openai import AsyncOpenAI
from tenacity import retry, stop_after_attempt, wait_random_exponential

from backend.app.config import get_settings
from backend.agents.style_agent import retrieve_style_context

settings = get_settings()
client = AsyncOpenAI(api_key=settings.openai_api_key)


@retry(wait=wait_random_exponential(min=1, max=6), stop=stop_after_attempt(3))
async def _chat(messages: List[Dict[str, str]], model: Optional[str] = None) -> str:
    response = await client.chat.completions.create(
        model=model or settings.llm_model, messages=messages, temperature=0.5
    )
    return response.choices[0].message.content or ""


async def refine_post(
    user_id: str, draft: str, goal: str, platform: Optional[str] = None
) -> str:
    style_snippets = await retrieve_style_context(user_id, draft, top_k=3)
    style_text = "\n".join([c for c, _ in style_snippets]) or "Direct and helpful."
    
    goal_instructions = {
        "shorten": "Condense the content while keeping all key points and maintaining clarity.",
        "expand": "Add more detail, context, and elaboration while staying on topic.",
        "simplify": "Use simpler language, shorter sentences, and clearer explanations.",
        "formalize": "Make it more professional, business-appropriate, and formal in tone.",
        "casual": "Make it more friendly, conversational, and approachable.",
        "engaging": "Add hooks, questions, call-to-actions, and elements that encourage interaction.",
        "viral": "Optimize for shareability: add emotional hooks, bold statements, and trending elements.",
    }
    
    goal_instruction = goal_instructions.get(goal, "Improve the content.")
    
    platform_guidance = {
        "linkedin": "Professional tone, industry insights, thought leadership.",
        "twitter": "Concise, punchy, under 280 characters, engagement-focused.",
        "instagram": "Authentic, visual storytelling, emoji-friendly, hashtag-optimized.",
    }
    
    platform_guide = platform_guidance.get(platform or "", "")
    
    prompt = f"""
Refine the draft below for {platform or "social media"}.

Goal: {goal}
Goal Instructions: {goal_instruction}
Platform Guidance: {platform_guide}

Style samples to mimic:
{style_text}

Original Draft:
{draft}

Return ONLY the improved post content. No explanations, no meta-commentary, just the refined post.
"""
    return await _chat(
        [
            {"role": "system", "content": "You are an expert content editor. Return only the improved content, no explanations."},
            {"role": "user", "content": prompt},
        ]
    )

