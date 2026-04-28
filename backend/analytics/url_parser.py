"""
URL parser for social media posts.
Extracts post IDs and platform information from URLs.
"""

import re
from typing import Dict, Optional, Tuple


def parse_social_media_url(url: str) -> Tuple[Optional[str], Optional[str], Optional[str]]:
    """
    Parse a social media URL to extract platform, post ID, and post type.
    
    Args:
        url: Social media post URL
        
    Returns:
        Tuple of (platform, post_id, post_type)
        Returns (None, None, None) if URL cannot be parsed
    """
    url = url.strip()
    
    # LinkedIn patterns
    linkedin_patterns = [
        r'linkedin\.com/posts/[^/?]+-([a-zA-Z0-9_-]+)',
        r'linkedin\.com/feed/update/urn:li:activity:([0-9]+)',
        r'linkedin\.com/posts/.+activity-([0-9]+)',
    ]
    for pattern in linkedin_patterns:
        match = re.search(pattern, url, re.IGNORECASE)
        if match:
            return ("linkedin", match.group(1), "post")
    
    # Twitter/X patterns
    twitter_patterns = [
        r'(?:twitter|x)\.com/\w+/status/(\d+)',
        r'(?:twitter|x)\.com/\w+/statuses/(\d+)',
    ]
    for pattern in twitter_patterns:
        match = re.search(pattern, url, re.IGNORECASE)
        if match:
            return ("twitter", match.group(1), "tweet")
    
    # Instagram patterns
    instagram_patterns = [
        r'instagram\.com/p/([a-zA-Z0-9_-]+)',
        r'instagram\.com/reel/([a-zA-Z0-9_-]+)',
        r'instagram\.com/tv/([a-zA-Z0-9_-]+)',
    ]
    for pattern in instagram_patterns:
        match = re.search(pattern, url, re.IGNORECASE)
        if match:
            return ("instagram", match.group(1), "post")
    
    # Facebook patterns
    facebook_patterns = [
        r'facebook\.com/.+/posts/(\d+)',
        r'facebook\.com/permalink\.php\?story_fbid=(\d+)',
    ]
    for pattern in facebook_patterns:
        match = re.search(pattern, url, re.IGNORECASE)
        if match:
            return ("facebook", match.group(1), "post")
    
    return (None, None, None)


def extract_post_id_from_url(url: str) -> Optional[str]:
    """Extract just the post ID from a URL."""
    _, post_id, _ = parse_social_media_url(url)
    return post_id


def detect_platform_from_url(url: str) -> Optional[str]:
    """Detect platform from URL."""
    platform, _, _ = parse_social_media_url(url)
    return platform

