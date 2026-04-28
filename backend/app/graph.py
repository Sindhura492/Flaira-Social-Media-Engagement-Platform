from typing import List, Optional, TypedDict

from langgraph.graph import END, START, StateGraph
from openai import AsyncOpenAI

from backend.app.config import get_settings
from backend.agents.style_agent import retrieve_style_context

settings = get_settings()
client = AsyncOpenAI(api_key=settings.openai_api_key)

# Platform-specific configurations
PLATFORM_CONFIGS = {
    "linkedin": {
        "max_length": 3000,
        "recommended_length": 150,
        "style_guide": "Professional, thought-leadership focused. Use industry insights, data-driven content, and actionable advice. Maintain a polished, authoritative tone.",
        "hashtag_style": "3-5 professional hashtags, industry-specific",
    },
    "twitter": {
        "max_length": 280,
        "recommended_length": 240,
        "style_guide": "Concise, punchy, and engaging. Use hooks, questions, or bold statements. Optimize for retweets and engagement.",
        "hashtag_style": "2-3 trending or relevant hashtags",
    },
    "instagram": {
        "max_length": 2200,
        "recommended_length": 150,
        "style_guide": "Authentic, visual storytelling. Use emojis strategically, create emotional connections, and encourage engagement through questions or CTAs.",
        "hashtag_style": "5-10 relevant hashtags, mix of popular and niche",
    },
}


class GraphState(TypedDict, total=False):
    user_id: str
    topic: str
    tone: str
    platform: str
    include_cta: bool
    style_samples: List[str]
    hook: str
    body: str
    cta: str
    optimized_body: str
    hashtags: str


def _guard(text: str, max_len: int = 320) -> str:
    """Simple guardrail to trim and ensure non-empty output."""
    cleaned = (text or "").strip()
    if len(cleaned) > max_len:
        cleaned = cleaned[: max_len - 3].rstrip() + "..."
    return cleaned


async def style_node(state: GraphState) -> GraphState:
    """Retrieves style samples from RAG based on user's writing history."""
    samples = await retrieve_style_context(state["user_id"], state["topic"], top_k=3)
    style_texts = [c for c, _ in samples]
    return {**state, "style_samples": style_texts}


async def draft_node(state: GraphState) -> GraphState:
    """Creates initial draft with platform-specific guidelines."""
    platform = state.get("platform", "twitter")
    tone = state.get("tone", "concise")
    config = PLATFORM_CONFIGS.get(platform, PLATFORM_CONFIGS["twitter"])
    
    style_block = "\n\n".join(state.get("style_samples", [])) or "Concise, clear, on-brand."
    
    # Platform-specific tone mapping
    tone_instructions = {
        "professional": "Use a formal, authoritative tone with industry terminology.",
        "thought-leadership": "Position insights as forward-thinking and innovative.",
        "casual-professional": "Balanced between friendly and professional.",
        "inspirational": "Motivational and uplifting, focus on possibilities.",
        "analytical": "Data-driven, logical, with clear reasoning.",
        "storytelling": "Narrative-driven, personal anecdotes, relatable.",
        "concise": "Short, punchy, get to the point quickly.",
        "witty": "Clever, humorous, memorable one-liners.",
        "informative": "Educational, fact-based, clear explanations.",
        "engaging": "Interactive, question-driven, conversation starter.",
        "trendy": "Current, relevant, pop culture aware.",
        "conversational": "Friendly, approachable, like talking to a friend.",
        "authentic": "Genuine, honest, personal voice.",
        "vibrant": "Energetic, colorful, exciting.",
        "relatable": "Common experiences, shared feelings, connection.",
        "casual": "Relaxed, informal, easy-going.",
    }
    
    tone_guide = tone_instructions.get(tone, "Clear and engaging.")
    
    prompt = f"""
You are a {platform.upper()} content specialist. Create a structured social post optimized for {platform}.

Platform: {platform}
Platform Guidelines: {config['style_guide']}
Tone: {tone}
Tone Instructions: {tone_guide}
Topic: "{state['topic']}"
Max Length: {config['max_length']} characters
Recommended Length: {config['recommended_length']} characters

Style hints from user's previous content:
{style_block}

Create a post with these sections:
1. Hook: Attention-grabbing opening (1-2 sentences)
2. Body: Main content (keep under {config['recommended_length']} chars for {platform})
3. CTA: Call-to-action (only if include_cta is true)

Return JSON with keys: hook, body, cta.
Ensure total length stays within {config['max_length']} characters.
"""
    
    resp = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[
            {"role": "system", "content": f"You are DraftAgent specialized in {platform} content. Output strict JSON only."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.7,
        response_format={"type": "json_object"},
    )
    payload = resp.choices[0].message.content or "{}"
    import json

    data = json.loads(payload)
    
    # Enforce platform limits
    max_body = config["recommended_length"]
    
    return {
        **state,
        "hook": _guard(data.get("hook", ""), max_len=100),
        "body": _guard(data.get("body", ""), max_len=max_body),
        "cta": _guard(data.get("cta", ""), max_len=80) if state.get("include_cta") else "",
    }


async def optimize_node(state: GraphState) -> GraphState:
    """Optimizes content for virality, clarity, and platform best practices."""
    platform = state.get("platform", "twitter")
    tone = state.get("tone", "concise")
    config = PLATFORM_CONFIGS.get(platform, PLATFORM_CONFIGS["twitter"])
    
    prompt = f"""
You are OptimizationAgent for {platform.upper()}. Improve this post for maximum engagement.

Platform: {platform}
Platform Guidelines: {config['style_guide']}
Tone: {tone}
Current Hook: {state.get('hook', '')}
Current Body: {state.get('body', '')}
Current CTA: {state.get('cta', '')}

Optimization goals:
1. Increase engagement (likes, shares, comments)
2. Improve clarity and readability
3. Enhance virality potential
4. Maintain platform-specific best practices
5. Keep within {config['max_length']} character limit

Return JSON with keys: hook, body, cta.
Make it more compelling while staying true to the original message.
"""
    resp = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[
            {"role": "system", "content": f"You are OptimizationAgent for {platform}. Output strict JSON only."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.5,
        response_format={"type": "json_object"},
    )
    import json

    data = json.loads(resp.choices[0].message.content or "{}")
    max_body = config["recommended_length"]
    
    return {
        **state,
        "hook": _guard(data.get("hook", state.get("hook", "")), max_len=100),
        "body": _guard(data.get("body", state.get("body", "")), max_len=max_body),
        "cta": _guard(data.get("cta", state.get("cta", "")), max_len=80) if state.get("include_cta") else "",
        "optimized_body": _guard(data.get("body", state.get("body", "")), max_len=max_body),
    }


async def hashtag_node(state: GraphState) -> GraphState:
    """Generates platform-optimized hashtags."""
    platform = state.get("platform", "twitter")
    config = PLATFORM_CONFIGS.get(platform, PLATFORM_CONFIGS["twitter"])
    
    style_hint = "\n".join(state.get("style_samples", [])) or "relevant hashtags"
    
    prompt = f"""
You are HashtagAgent for {platform.upper()}. Generate hashtags optimized for this platform.

Platform: {platform}
Hashtag Style: {config['hashtag_style']}
Hook: {state.get('hook','')}
Body: {state.get('body','')}
CTA: {state.get('cta','')}
Style hint: {style_hint}

Generate hashtags that are:
- Relevant to the content
- Optimized for {platform} discovery
- Following {platform} hashtag best practices
- Mix of trending and niche (if applicable)

Return ONLY a single line of hashtags separated by spaces. No explanations, no JSON, just hashtags.
Example format: #hashtag1 #hashtag2 #hashtag3
"""
    resp = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[
            {"role": "system", "content": f"You are HashtagAgent for {platform}. Return only hashtags line, no other text."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.6,
    )
    hashtags = _guard(resp.choices[0].message.content or "", max_len=140)
    return {**state, "hashtags": hashtags}


def build_graph():
    graph = StateGraph(GraphState)
    graph.add_node("style", style_node)
    graph.add_node("draft", draft_node)
    graph.add_node("optimize", optimize_node)
    graph.add_node("hashtag_agent", hashtag_node)

    graph.add_edge(START, "style")
    graph.add_edge("style", "draft")
    graph.add_edge("draft", "optimize")
    graph.add_edge("optimize", "hashtag_agent")
    graph.add_edge("hashtag_agent", END)
    return graph.compile()


async def run_generate_flow(
    user_id: str,
    topic: str,
    tone: str = "professional",
    platform: str = "linkedin",
    include_cta: bool = False,
) -> GraphState:
    workflow = build_graph()
    initial_state: GraphState = {
        "user_id": user_id,
        "topic": topic,
        "tone": tone,
        "platform": platform,
        "include_cta": include_cta,
    }
    final_state = await workflow.ainvoke(initial_state)
    return final_state


async def run_generate_stream(
    user_id: str,
    topic: str,
    tone: str = "professional",
    platform: str = "linkedin",
    include_cta: bool = False,
):
    """
    Streaming version that yields intermediate agent states for websockets.
    """
    state: GraphState = {
        "user_id": user_id,
        "topic": topic,
        "tone": tone,
        "platform": platform,
        "include_cta": include_cta,
    }

    # StyleAgent
    state = await style_node(state)
    yield {"stage": "style", "data": {"style_samples": state.get("style_samples", [])}}

    # DraftAgent
    state = await draft_node(state)
    yield {
        "stage": "draft",
        "data": {"hook": state["hook"], "body": state["body"], "cta": state["cta"]},
    }

    # OptimizationAgent
    state = await optimize_node(state)
    yield {
        "stage": "optimize",
        "data": {"hook": state["hook"], "body": state["body"], "cta": state["cta"]},
    }

    # HashtagAgent
    state = await hashtag_node(state)
    yield {"stage": "hashtags", "data": {"hashtags": state.get("hashtags", "")}}

    yield {"stage": "done", "data": state}
