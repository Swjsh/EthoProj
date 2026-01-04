"""
Multi-Backend Search System for EthoScan
=========================================
Provides reliable search results by cascading through multiple backends:
1. Tavily (AI-optimized, best for research)
2. Brave Search (Fast, privacy-focused)
3. DuckDuckGo (Fallback)

Set API keys in environment variables:
- TAVILY_API_KEY
- BRAVE_SEARCH_API_KEY
"""

import os
import logging
import requests
import random
from typing import List, Dict, Optional

logger = logging.getLogger(__name__)

# ═══════════════════════════════════════════════════════════════════════════
# TAVILY SEARCH (Primary - Best for research/ethics queries)
# ═══════════════════════════════════════════════════════════════════════════

def search_tavily(query: str, max_results: int = 5) -> List[Dict[str, str]]:
    """
    Search using Tavily API (AI-optimized search).
    Free tier: 1000 searches/month
    """
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        logger.warning("TAVILY_API_KEY not set, skipping Tavily search")
        return []
    
    try:
        response = requests.post(
            "https://api.tavily.com/search",
            json={
                "api_key": api_key,
                "query": query,
                "search_depth": "advanced",
                "include_answer": False,
                "include_raw_content": False,
                "max_results": max_results,
            },
            timeout=15
        )
        response.raise_for_status()
        data = response.json()
        
        results = []
        for r in data.get("results", []):
            results.append({
                "url": r.get("url", ""),
                "title": r.get("title", ""),
                "snippet": r.get("content", ""),
                "source": "tavily"
            })
        
        logger.info(f"[TAVILY] Found {len(results)} results for: {query[:50]}...")
        return results
        
    except requests.exceptions.RequestException as e:
        logger.warning(f"[TAVILY] Search failed: {e}")
        return []
    except Exception as e:
        logger.error(f"[TAVILY] Unexpected error: {e}")
        return []


# ═══════════════════════════════════════════════════════════════════════════
# BRAVE SEARCH (Secondary - Fast and reliable)
# ═══════════════════════════════════════════════════════════════════════════

def search_brave(query: str, max_results: int = 5) -> List[Dict[str, str]]:
    """
    Search using Brave Search API.
    Free tier: 2000 searches/month
    """
    api_key = os.getenv("BRAVE_SEARCH_API_KEY")
    if not api_key:
        logger.warning("BRAVE_SEARCH_API_KEY not set, skipping Brave search")
        return []
    
    try:
        response = requests.get(
            "https://api.search.brave.com/res/v1/web/search",
            headers={
                "Accept": "application/json",
                "X-Subscription-Token": api_key
            },
            params={
                "q": query,
                "count": max_results,
                "safesearch": "off"
            },
            timeout=15
        )
        response.raise_for_status()
        data = response.json()
        
        results = []
        for r in data.get("web", {}).get("results", []):
            results.append({
                "url": r.get("url", ""),
                "title": r.get("title", ""),
                "snippet": r.get("description", ""),
                "source": "brave"
            })
        
        logger.info(f"[BRAVE] Found {len(results)} results for: {query[:50]}...")
        return results
        
    except requests.exceptions.RequestException as e:
        logger.warning(f"[BRAVE] Search failed: {e}")
        return []
    except Exception as e:
        logger.error(f"[BRAVE] Unexpected error: {e}")
        return []


# ═══════════════════════════════════════════════════════════════════════════
# DUCKDUCKGO (Fallback - No API key needed but less reliable)
# ═══════════════════════════════════════════════════════════════════════════

def search_duckduckgo(query: str, max_results: int = 5) -> List[Dict[str, str]]:
    """
    Search using DuckDuckGo (no API key required).
    Can be rate-limited or blocked.
    """
    try:
        try:
            from ddgs import DDGS
        except ImportError:
            from duckduckgo_search import DDGS
        
        ddgs = DDGS()
        search_results = list(ddgs.text(query, max_results=max_results, safesearch='off', region='wt-wt'))
        
        results = []
        for r in search_results:
            results.append({
                "url": r.get("href") or r.get("link", ""),
                "title": r.get("title", ""),
                "snippet": r.get("body", "") or r.get("snippet", ""),
                "source": "duckduckgo"
            })
        
        logger.info(f"[DDGS] Found {len(results)} results for: {query[:50]}...")
        return results
        
    except Exception as e:
        logger.warning(f"[DDGS] Search failed: {e}")
        return []


# ═══════════════════════════════════════════════════════════════════════════
# CASCADING SEARCH (Main entry point)
# ═══════════════════════════════════════════════════════════════════════════

def cascading_search(query: str, max_results: int = 5) -> List[Dict[str, str]]:
    """
    Try search backends in order until we get results:
    1. Tavily (best for research)
    2. Brave (fast fallback)
    3. DuckDuckGo (last resort)
    
    Returns results from the first backend that succeeds.
    """
    # Try Tavily first (best for ethics/research queries)
    results = search_tavily(query, max_results)
    if results:
        return results
    
    # Try Brave second
    results = search_brave(query, max_results)
    if results:
        return results
    
    # Fall back to DuckDuckGo
    results = search_duckduckgo(query, max_results)
    if results:
        return results
    
    # All backends failed
    logger.error(f"[SEARCH] All backends failed for query: {query[:50]}...")
    return []


def get_available_backends() -> List[str]:
    """Check which search backends are configured."""
    backends = []
    
    if os.getenv("TAVILY_API_KEY"):
        backends.append("tavily")
    if os.getenv("BRAVE_SEARCH_API_KEY"):
        backends.append("brave")
    
    # DuckDuckGo is always available (no key needed)
    backends.append("duckduckgo")
    
    return backends


# Quick test
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    print("Available backends:", get_available_backends())
    results = cascading_search("Apple ethics controversy", max_results=3)
    for r in results:
        print(f"  [{r['source']}] {r['title'][:60]}...")


def search_images(query: str, max_results: int = 5) -> List[Dict[str, str]]:
    """
    Search for images using DuckDuckGo.
    Returns list of dicts with 'image_url', 'source_url', 'title'.
    """
    import time
    time.sleep(0.3)  # Reduced delay for faster image search
    
    try:
        try:
            from ddgs import DDGS
        except ImportError:
            from duckduckgo_search import DDGS
        
        logger.info(f"[IMAGES] Searching for: {query}")
        ddgs = DDGS()
        # 'it' param: 'photo', 'clipart', 'lineout', 'gif', 'transparent'
        
        # Retry logic
        results = []
        for attempt in range(2):
            try:
                results = list(ddgs.images(
                    query, 
                    region="wt-wt", 
                    safesearch="off", 
                    max_results=max_results,
                    size="Medium",
                    type_image="photo"
                ))
                break
            except Exception as e:
                logger.warning(f"[IMAGES] Attempt {attempt+1} failed: {e}")
                time.sleep(2)
        
        clean_results = []
        for r in results:
            clean_results.append({
                "image_url": r.get("image", ""),
                "source_url": r.get("url", ""),
                "title": r.get("title", ""),
                "source": "duckduckgo_images"
            })
            
        logger.info(f"[IMAGES] Found {len(clean_results)} images for: {query[:50]}...")
        return clean_results
        
    except Exception as e:
        logger.warning(f"[IMAGES] Search failed: {e}")
        return []
