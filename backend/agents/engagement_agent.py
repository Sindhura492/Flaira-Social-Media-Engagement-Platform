"""
Smart commenting and engagement agent.
Generates contextual, authentic comments and engagement responses.
"""

import json
import re
from typing import List, Optional

from openai import AsyncOpenAI

from backend.app.config import get_settings
from backend.agents.style_agent import retrieve_style_context

settings = get_settings()
client = AsyncOpenAI(api_key=settings.openai_api_key)


async def generate_comment(
    user_id: str,
    post_content: str,
    context: Optional[str] = None,
    tone: str = "authentic",
) -> str:
    """
    Generate a smart, contextual comment for a post.
    
    Args:
        user_id: User identifier
        post_content: The post to comment on
        context: Additional context about the post/author
        tone: Comment tone (authentic, supportive, engaging, etc.)
    
    Returns:
        Generated comment text
    """
    style_samples = await retrieve_style_context(user_id, post_content, top_k=2)
    style_hint = "\n".join([c for c, _ in style_samples]) or "Authentic and engaging."

    prompt = f"""
Generate a smart, contextual comment for this post that sparks real connection.

Post Content:
{post_content}

{context and f"Context: {context}" or ""}

Your Comment Style:
{style_hint}

Tone: {tone}

Requirements:
- Be authentic and genuine
- Add value or insight
- Encourage further conversation
- Keep it concise (1-2 sentences typically)
- Match the platform's comment culture

Return ONLY the comment text, no explanations.
"""
    response = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[
            {"role": "system", "content": "You are an expert at creating authentic, engaging social media comments."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.7,
    )
    return response.choices[0].message.content or ""


async def generate_engagement_responses(
    user_id: str,
    incoming_comment: str,
    original_post: str,
    response_type: str = "reply",
) -> List[str]:
    """
    Generate multiple engagement response options.
    
    Args:
        user_id: User identifier
        incoming_comment: The comment to respond to
        original_post: The original post content
        response_type: Type of response (reply, thank, question, etc.)
    
    Returns:
        List of response options
    """
    style_samples = await retrieve_style_context(user_id, original_post, top_k=2)
    style_hint = "\n".join([c for c, _ in style_samples]) or "Professional and friendly."

    prompt = f"""
Generate 3 different response options for this comment on your post.

Original Post:
{original_post}

Incoming Comment:
{incoming_comment}

Response Type: {response_type}

Your Style:
{style_hint}

Generate 3 varied responses that:
- Acknowledge the commenter
- Add value or continue the conversation
- Match your authentic voice
- Are concise and engaging

Return a JSON object with a key "options" containing an array of 3 response strings.
Example format: {{"options": ["response1", "response2", "response3"]}}
"""
    response = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[
            {"role": "system", "content": "You are an expert at engaging authentically on social media. Return JSON object with 'options' key containing array of strings."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.8,
        response_format={"type": "json_object"},
    )
    content = response.choices[0].message.content or '{"options": []}'
    try:
        data = json.loads(content)
        # Handle both "options" key and direct array
        if "options" in data:
            options = data.get("options", [])
            if isinstance(options, list) and len(options) > 0:
                return options[:3]
        elif isinstance(data, list):
            return data[:3]
        else:
            # Try to find any array in the response
            for key, value in data.items():
                if isinstance(value, list) and len(value) > 0:
                    return value[:3]
    except json.JSONDecodeError as e:
        # Fallback: try to extract array from text
        matches = re.findall(r'\[(.*?)\]', content, re.DOTALL)
        if matches:
            try:
                # Try to parse the first array match
                array_str = "[" + matches[0] + "]"
                parsed = json.loads(array_str)
                if isinstance(parsed, list) and len(parsed) > 0:
                    return parsed[:3]
            except:
                pass
        # Last resort: return empty list
        print(f"Failed to parse engagement responses: {e}, content: {content[:200]}")
    
    return []

