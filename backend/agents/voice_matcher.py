"""
Intelligent voice matching system.
Finds the right voices/storytellers for authentic brand representation.
"""

import logging
from typing import Dict, List, Optional

from openai import AsyncOpenAI

from backend.app.config import get_settings
from backend.db.supabase import supabase_select, supabase_rpc
from backend.rag.embeddings import embed_texts

logger = logging.getLogger(__name__)
settings = get_settings()
client = AsyncOpenAI(api_key=settings.openai_api_key)


async def analyze_voice_profile(
    user_id: str,
    content_samples: List[str],
    brand_values: Optional[List[str]] = None,
) -> Dict[str, any]:
    """
    Analyze a voice profile to understand their style, values, and audience fit.
    
    Args:
        user_id: User/creator identifier
        content_samples: Sample posts/content from this voice
        brand_values: Brand values to match against
    
    Returns:
        Voice profile analysis
    """
    # Embed content samples
    embeddings = await embed_texts(content_samples)
    avg_embedding = [
        sum(col) / len(col) for col in zip(*embeddings)
    ] if embeddings else None

    # Analyze style and tone
    analysis_prompt = f"""
Analyze this voice profile based on their content samples.

Content Samples:
{chr(10).join(f"- {sample[:200]}..." for sample in content_samples[:5])}

Brand Values to Match: {brand_values or "Not specified"}

Provide a JSON analysis with:
- tone: Primary tone (professional, casual, inspirational, etc.)
- style: Writing style characteristics
- audience: Target audience description
- brand_fit_score: 0-100 score for brand alignment
- strengths: List of key strengths
- best_for: Types of content/campaigns this voice excels at

Return JSON only.
"""
    response = await client.chat.completions.create(
        model=settings.llm_model,
        messages=[
            {"role": "system", "content": "You are an expert at analyzing voice profiles for brand matching. Return JSON only."},
            {"role": "user", "content": analysis_prompt},
        ],
        temperature=0.3,
        response_format={"type": "json_object"},
    )
    import json
    analysis = json.loads(response.choices[0].message.content or "{}")
    
    return {
        "user_id": user_id,
        "analysis": analysis,
        "embedding": avg_embedding,
    }


async def find_matching_voices(
    brand_profile: Dict[str, any],
    campaign_requirements: Dict[str, any],
    top_k: int = 5,
) -> List[Dict[str, any]]:
    """
    Find voices that match brand profile and campaign requirements.
    
    Args:
        brand_profile: Brand voice profile with values, tone, etc.
        campaign_requirements: Campaign-specific requirements
        top_k: Number of matches to return
    
    Returns:
        List of matched voice profiles with scores
    """
    # Query for potential matches
    query_text = f"""
    Brand Tone: {brand_profile.get('tone', 'professional')}
    Brand Values: {', '.join(brand_profile.get('values', []))}
    Campaign Type: {campaign_requirements.get('type', 'general')}
    Target Audience: {campaign_requirements.get('audience', 'general')}
    """
    
    query_embedding = await embed_texts([query_text])
    if not query_embedding or not query_embedding[0]:
        return []
    
    # Search for similar voices in database using vector similarity
    # Get all unique users with style samples
    all_styles = await supabase_select("user_styles", filters={}, limit=1000)
    
    logger.info(f"Voice Matching: Found {len(all_styles) if all_styles else 0} style samples in database")
    
    if not all_styles:
        # No voices in database, return empty
        logger.warning("Voice Matching: No style samples found. Users need to create style samples first.")
        return []
    
    # Group by user_id and get embeddings/content for each user
    user_voices = {}
    embedding_count = 0
    for style in all_styles:
        user_id = style.get("user_id")
        if not user_id:
            continue
        if user_id not in user_voices:
            user_voices[user_id] = {"embeddings": [], "contents": []}
        
        # Use existing embedding from database if available
        embedding = style.get("embedding")
        content = style.get("content", "")
        
        # Handle embedding format - Supabase pgvector might return it in different formats
        if embedding is not None:
            # If embedding is a string (JSON), parse it
            if isinstance(embedding, str):
                try:
                    import json
                    embedding = json.loads(embedding)
                except Exception as e:
                    logger.debug(f"Failed to parse embedding as JSON: {e}")
                    embedding = None
            
            # If embedding is a list/array, use it
            if isinstance(embedding, list) and len(embedding) > 0:
                # Verify it's a list of numbers
                try:
                    # Convert to list of floats to ensure proper format
                    embedding = [float(x) for x in embedding]
                    if content:
                        user_voices[user_id]["embeddings"].append(embedding)
                        user_voices[user_id]["contents"].append(content)
                        embedding_count += 1
                except (ValueError, TypeError) as e:
                    logger.debug(f"Embedding contains non-numeric values: {e}")
            else:
                logger.debug(f"Embedding is not a valid list: type={type(embedding)}, len={len(embedding) if hasattr(embedding, '__len__') else 'N/A'}")
    
    logger.info(f"Voice Matching: Found {len(user_voices)} unique users with {embedding_count} valid embeddings")
    
    if not user_voices or embedding_count == 0:
        logger.warning("Voice Matching: No users with valid embeddings found")
        return []
    
    # Calculate similarity scores for each user
    user_scores = []
    query_emb = query_embedding[0]
    
    for user_id, voice_data in user_voices.items():
        embeddings = voice_data["embeddings"][:5]  # Limit to 5 samples per user
        contents = voice_data["contents"][:5]
        
        if not embeddings:
            continue
        
        # Calculate average similarity using existing embeddings
        similarities = []
        for emb in embeddings:
            if not emb:
                continue
                
            # Ensure embedding is a list of numbers
            if isinstance(emb, str):
                try:
                    import json
                    emb = json.loads(emb)
                except:
                    continue
            
            if not isinstance(emb, list):
                continue
                
            # Check if lengths match
            if len(emb) != len(query_emb):
                logger.debug(f"Voice Matching: Embedding length mismatch: {len(emb)} vs {len(query_emb)}")
                continue
                
            # Cosine similarity
            try:
                # Ensure all values are numbers
                if not all(isinstance(x, (int, float)) for x in emb):
                    logger.debug(f"Voice Matching: Embedding contains non-numeric values")
                    continue
                if not all(isinstance(x, (int, float)) for x in query_emb):
                    logger.debug(f"Voice Matching: Query embedding contains non-numeric values")
                    continue
                    
                dot_product = sum(float(a) * float(b) for a, b in zip(query_emb, emb))
                norm_a = sum(float(a) * float(a) for a in query_emb) ** 0.5
                norm_b = sum(float(b) * float(b) for b in emb) ** 0.5
                if norm_a > 0 and norm_b > 0:
                    similarity = dot_product / (norm_a * norm_b)
                    similarities.append(similarity)
            except Exception as e:
                logger.error(f"Voice Matching: Error calculating similarity: {e}", exc_info=True)
                pass
        
        if similarities:
            avg_similarity = sum(similarities) / len(similarities)
            # Convert to 0-100 score
            # Cosine similarity ranges from -1 to 1, but typically 0 to 1 for normalized vectors
            # Normalize to 0-100 scale
            match_score = max(0, min(100, int((avg_similarity + 1) * 50)))
            user_scores.append({
                "user_id": user_id,
                "score": match_score,
                "samples": contents[:3],  # Top 3 samples
            })
            logger.info(f"Voice Matching: User {user_id} has match score {match_score} (avg similarity: {avg_similarity:.4f})")
    
    # Sort by score and take top_k
    user_scores.sort(key=lambda x: x["score"], reverse=True)
    top_users = user_scores[:top_k]
    
    logger.info(f"Voice Matching: Found {len(user_scores)} users with scores, returning top {len(top_users)}")
    
    if not top_users:
        logger.warning("Voice Matching: No users with similarity scores found. This could mean:")
        logger.warning("  - Embeddings are not in the correct format")
        logger.warning("  - Embedding dimensions don't match")
        logger.warning("  - Similarity calculation failed")
        return []
    
    # Use LLM to analyze and enhance the matches
    samples_text = "\n\n".join([
        f"User {user['user_id']} (Score: {user['score']}):\n" + 
        "\n".join([f"- {sample[:150]}..." for sample in user['samples']])
        for user in top_users
    ])
    
    prompt = f"""
Analyze these voice matches for a brand campaign.

Brand Profile:
- Tone: {brand_profile.get('tone')}
- Values: {', '.join(brand_profile.get('values', []))}
- Style: {brand_profile.get('style', 'professional')}

Campaign Requirements:
- Type: {campaign_requirements.get('type')}
- Audience: {campaign_requirements.get('audience')}
- Goals: {campaign_requirements.get('goals', 'engagement')}

Voice Samples:
{samples_text}

For each voice, provide:
- voice_id: The user_id
- match_score: The similarity score (0-100)
- reasoning: Why this voice matches the brand and campaign
- best_use_cases: What types of content/campaigns this voice is best for

Return JSON with a "matches" array containing all {len(top_users)} voices.
"""
    try:
        response = await client.chat.completions.create(
            model=settings.llm_model,
            messages=[
                {"role": "system", "content": "You are an expert at matching voices to brands. Return JSON only with a 'matches' array."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.4,
            response_format={"type": "json_object"},
        )
        import json
        result = json.loads(response.choices[0].message.content or '{"matches": []}')
        matches = result.get("matches", [])
        
        # Ensure we have the right user_ids and scores
        for i, match in enumerate(matches):
            if i < len(top_users):
                match["voice_id"] = top_users[i]["user_id"]
                match["match_score"] = top_users[i]["score"]
        
        logger.info(f"Voice Matching: LLM enhanced {len(matches)} matches")
        return matches[:top_k]
    except Exception as e:
        # Fallback: return basic matches without LLM enhancement
        logger.warning(f"Voice Matching: LLM enhancement failed, using fallback: {e}", exc_info=True)
        return [
            {
                "voice_id": user["user_id"],
                "match_score": user["score"],
                "reasoning": f"Voice matches brand tone and values with {user['score']}% similarity",
                "best_use_cases": [campaign_requirements.get('type', 'general')],
            }
            for user in top_users
        ]

