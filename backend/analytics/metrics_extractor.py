"""
Metrics extractor for social media posts.
Automatically extracts metrics from URLs using web scraping and API integrations.
"""

import re
from typing import Dict, Optional
import httpx
from bs4 import BeautifulSoup

from backend.analytics.url_parser import parse_social_media_url
from backend.app.config import get_settings


def _extract_number(text: str) -> int:
    """Extract number from text, handling K, M suffixes."""
    if not text:
        return 0
    
    # Remove commas and whitespace
    text = text.replace(",", "").replace(" ", "").strip()
    
    # Handle K (thousands) and M (millions)
    multiplier = 1
    if text.upper().endswith("K"):
        multiplier = 1000
        text = text[:-1]
    elif text.upper().endswith("M"):
        multiplier = 1000000
        text = text[:-1]
    
    try:
        # Extract digits
        numbers = re.findall(r'\d+\.?\d*', text)
        if numbers:
            return int(float(numbers[0]) * multiplier)
    except (ValueError, IndexError):
        pass
    
    return 0


async def _scrape_linkedin_metrics(url: str, post_id: str) -> Dict[str, int]:
    """
    Scrape LinkedIn post metrics from the page.
    LinkedIn shows metrics in the page HTML.
    """
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.5",
        }
        
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            html = response.text
            
        soup = BeautifulSoup(html, "html.parser")
        
        # LinkedIn stores metrics in various places
        # Look for common patterns in the HTML
        metrics = {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
        
        # Try to find metrics in data attributes or text
        # LinkedIn often uses data attributes like data-num-likes, etc.
        for element in soup.find_all(attrs={"data-num-likes": True}):
            metrics["likes"] = int(element.get("data-num-likes", 0))
        
        for element in soup.find_all(attrs={"data-num-comments": True}):
            metrics["comments"] = int(element.get("data-num-comments", 0))
        
        for element in soup.find_all(attrs={"data-num-shares": True}):
            metrics["shares"] = int(element.get("data-num-shares", 0))
        
        # Fallback: search for text patterns
        if metrics["likes"] == 0:
            like_texts = soup.find_all(string=re.compile(r"(\d+[KMB]?)\s*(like|likes)", re.I))
            for text in like_texts:
                metrics["likes"] = _extract_number(text)
                break
        
        if metrics["comments"] == 0:
            comment_texts = soup.find_all(string=re.compile(r"(\d+[KMB]?)\s*(comment|comments)", re.I))
            for text in comment_texts:
                metrics["comments"] = _extract_number(text)
                break
        
        if metrics["shares"] == 0:
            share_texts = soup.find_all(string=re.compile(r"(\d+[KMB]?)\s*(share|shares)", re.I))
            for text in share_texts:
                metrics["shares"] = _extract_number(text)
                break
        
        # Estimate reach (LinkedIn doesn't show this publicly, use engagement as proxy)
        if metrics["reach"] == 0:
            total_engagement = metrics["likes"] + metrics["comments"] + metrics["shares"]
            # Rough estimate: reach is typically 3-10x engagement
            metrics["reach"] = max(total_engagement * 5, 100) if total_engagement > 0 else 0
        
        return metrics
    except Exception as e:
        print(f"Error scraping LinkedIn metrics: {e}")
        return {"likes": 0, "shares": 0, "comments": 0, "reach": 0}


async def _scrape_twitter_metrics(url: str, post_id: str) -> Dict[str, int]:
    """
    Scrape Twitter/X post metrics from the page.
    """
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }
        
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            html = response.text
            
        soup = BeautifulSoup(html, "html.parser")
        
        metrics = {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
        
        # Twitter/X stores metrics in data attributes
        # Look for elements with data-testid or specific classes
        like_elements = soup.find_all(attrs={"data-testid": re.compile(r".*like.*", re.I)})
        for elem in like_elements:
            text = elem.get_text()
            num = _extract_number(text)
            if num > metrics["likes"]:
                metrics["likes"] = num
        
        retweet_elements = soup.find_all(attrs={"data-testid": re.compile(r".*retweet.*", re.I)})
        for elem in retweet_elements:
            text = elem.get_text()
            num = _extract_number(text)
            if num > metrics["shares"]:
                metrics["shares"] = num
        
        reply_elements = soup.find_all(attrs={"data-testid": re.compile(r".*reply.*", re.I)})
        for elem in reply_elements:
            text = elem.get_text()
            num = _extract_number(text)
            if num > metrics["comments"]:
                metrics["comments"] = num
        
        # Estimate reach
        if metrics["reach"] == 0:
            total_engagement = metrics["likes"] + metrics["comments"] + metrics["shares"]
            metrics["reach"] = max(total_engagement * 3, 100) if total_engagement > 0 else 0
        
        return metrics
    except Exception as e:
        print(f"Error scraping Twitter metrics: {e}")
        return {"likes": 0, "shares": 0, "comments": 0, "reach": 0}


async def _fetch_instagram_metrics_api(post_id: str, access_token: Optional[str] = None) -> Dict[str, int]:
    """
    Fetch Instagram metrics using Instagram Graph API.
    
    Args:
        post_id: Instagram media ID or shortcode
        access_token: Instagram Graph API access token
        
    Returns:
        Dictionary with metrics
    """
    if not access_token:
        return {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
    
    try:
        # First, get the media ID if we have a shortcode
        # Instagram Graph API requires the media ID, not the shortcode
        # We need to convert shortcode to media ID first
        
        # Try to get media info
        media_url = f"https://graph.facebook.com/v18.0/{post_id}"
        params = {
            "fields": "like_count,comments_count,media_type,timestamp",
            "access_token": access_token
        }
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(media_url, params=params)
            
            if response.status_code == 200:
                data = response.json()
                metrics = {
                    "likes": data.get("like_count", 0) or 0,
                    "comments": data.get("comments_count", 0) or 0,
                    "shares": 0,  # Instagram doesn't have shares
                    "reach": 0,
                }
                
                # Try to get insights (reach, impressions)
                try:
                    insights_url = f"https://graph.facebook.com/v18.0/{post_id}/insights"
                    insights_params = {
                        "metric": "reach,impressions",
                        "access_token": access_token
                    }
                    insights_response = await client.get(insights_url, params=insights_params)
                    
                    if insights_response.status_code == 200:
                        insights_data = insights_response.json()
                        for metric in insights_data.get("data", []):
                            if metric.get("name") == "reach":
                                metrics["reach"] = metric.get("values", [{}])[0].get("value", 0) or 0
                except:
                    # If insights fail, estimate reach
                    total_engagement = metrics["likes"] + metrics["comments"]
                    metrics["reach"] = max(total_engagement * 2, 100) if total_engagement > 0 else 0
                
                return metrics
            else:
                # If API call fails, return zeros
                print(f"Instagram API error: {response.status_code} - {response.text}")
                return {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
                
    except Exception as e:
        print(f"Error fetching Instagram metrics via API: {e}")
        return {"likes": 0, "shares": 0, "comments": 0, "reach": 0}


async def _scrape_instagram_metrics(url: str, post_id: str) -> Dict[str, int]:
    """
    Scrape Instagram post metrics from the page.
    Note: Instagram requires login for most content, so this may be limited.
    Falls back to web scraping if API is not available.
    """
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        }
        
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            html = response.text
            
        soup = BeautifulSoup(html, "html.parser")
        
        metrics = {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
        
        # Instagram embeds metrics in meta tags or JSON-LD
        # Look for JSON-LD structured data
        json_scripts = soup.find_all("script", type="application/ld+json")
        for script in json_scripts:
            try:
                import json
                data = json.loads(script.string)
                # Extract metrics from structured data if available
            except:
                pass
        
        # Look for text patterns
        like_pattern = re.compile(r"(\d+[KMB]?)\s*(like|likes)", re.I)
        comment_pattern = re.compile(r"(\d+[KMB]?)\s*(comment|comments)", re.I)
        
        for text in soup.find_all(string=like_pattern):
            metrics["likes"] = _extract_number(text)
            break
        
        for text in soup.find_all(string=comment_pattern):
            metrics["comments"] = _extract_number(text)
            break
        
        # Estimate reach
        if metrics["reach"] == 0:
            total_engagement = metrics["likes"] + metrics["comments"]
            metrics["reach"] = max(total_engagement * 2, 100) if total_engagement > 0 else 0
        
        return metrics
    except Exception as e:
        print(f"Error scraping Instagram metrics: {e}")
        return {"likes": 0, "shares": 0, "comments": 0, "reach": 0}


async def extract_metrics_from_url(url: str, api_keys: Optional[Dict[str, str]] = None) -> Dict[str, any]:
    """
    Automatically extract metrics from a social media URL using web scraping and APIs.
    
    Args:
        url: Social media post URL
        api_keys: Optional dictionary with API keys/tokens (e.g., {"instagram": "token"})
        
    Returns:
        Dictionary with platform, post_id, and extracted metrics
    """
    platform, post_id, post_type = parse_social_media_url(url)
    
    if not platform or not post_id:
        raise ValueError("Could not parse URL. Please enter a valid social media post URL.")
    
    # Get API keys from settings if not provided
    settings = get_settings()
    if not api_keys:
        api_keys = {}
        # Get tokens from settings (loaded from .env file)
        if settings.instagram_access_token:
            api_keys["instagram"] = settings.instagram_access_token
        if settings.linkedin_access_token:
            api_keys["linkedin"] = settings.linkedin_access_token
        if settings.twitter_bearer_token:
            api_keys["twitter"] = settings.twitter_bearer_token
    
    # Automatically scrape/fetch metrics based on platform
    metrics = {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
    extracted = False
    
    try:
        if platform == "linkedin":
            # Try API first if token available
            if api_keys.get("linkedin"):
                # TODO: Implement LinkedIn API integration
                pass
            # Fallback to scraping
            metrics = await _scrape_linkedin_metrics(url, post_id)
            extracted = any(v > 0 for v in metrics.values())
            
        elif platform == "twitter":
            # Try API first if token available
            if api_keys.get("twitter"):
                # TODO: Implement Twitter API integration
                pass
            # Fallback to scraping
            metrics = await _scrape_twitter_metrics(url, post_id)
            extracted = any(v > 0 for v in metrics.values())
            
        elif platform == "instagram":
            # Try Instagram Graph API first if token available
            instagram_token = api_keys.get("instagram")
            if instagram_token:
                metrics = await _fetch_instagram_metrics_api(post_id, instagram_token)
                extracted = any(v > 0 for v in metrics.values())
            
            # Fallback to scraping if API fails or no token
            if not extracted:
                metrics = await _scrape_instagram_metrics(url, post_id)
                extracted = any(v > 0 for v in metrics.values())
                
        elif platform == "facebook":
            # Facebook requires authentication, return placeholder
            metrics = {"likes": 0, "shares": 0, "comments": 0, "reach": 0}
            extracted = False
    except Exception as e:
        print(f"Error extracting metrics for {platform}: {e}")
        extracted = False
    
    # If extraction failed, provide default reach estimate
    if not extracted or metrics["reach"] == 0:
        total_engagement = metrics["likes"] + metrics["shares"] + metrics["comments"]
        if total_engagement > 0:
            # Estimate reach as 3-5x engagement
            metrics["reach"] = total_engagement * 4
        else:
            # Default minimum reach
            metrics["reach"] = 100
    
    return {
        "platform": platform,
        "post_id": post_id,
        "post_type": post_type,
        "url": url,
        "metrics": metrics,
        "extracted": extracted,
        "message": "Metrics extracted automatically from the post URL." if extracted else "Metrics estimated based on available data.",
    }


async def extract_metrics_with_apis(url: str, api_keys: Optional[Dict[str, str]] = None) -> Dict[str, any]:
    """
    Extract metrics using platform APIs.
    
    Args:
        url: Social media post URL
        api_keys: Dictionary of API keys for different platforms
        
    Returns:
        Dictionary with extracted metrics
    """
    platform, post_id, post_type = parse_social_media_url(url)
    
    if not platform or not post_id:
        raise ValueError("Could not parse URL")
    
    # This would integrate with actual APIs
    # For now, return placeholder
    return {
        "platform": platform,
        "post_id": post_id,
        "metrics": {
            "likes": 0,
            "shares": 0,
            "comments": 0,
            "reach": 0,
        },
        "extracted": False,
    }

