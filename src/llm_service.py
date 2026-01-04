import logging
import json
import os
import time
from typing import List, Dict, Any, Optional
from prompts import (
    ETHICS_SUMMARY_SYSTEM, ETHICS_SUMMARY_USER,
    CARD_COPY_SYSTEM, CARD_COPY_USER,
    REPORT_SYSTEM, REPORT_USER
)
from scoring import apply_framework_weights, validate_assessment_scores

logger = logging.getLogger(__name__)

# Model configs with rate limits (Free Tier)
# llama-3.3-70b-versatile: 30 RPM, 1K RPD, 12K TPM, 100K TPD (best quality, lowest limits)
# llama-3.1-8b-instant: 30 RPM, 14.4K RPD, 6K TPM, 500K TPD (good quality, high limits)
MODEL_CONFIGS = {
    "primary": {
        "model": "llama-3.3-70b-versatile",
        "max_tokens": 4096,
        "context_limit": 8000,  # ~8K tokens safe for input
        "daily_token_limit": 100000
    },
    "fallback": {
        "model": "llama-3.1-8b-instant", 
        "max_tokens": 2048,
        "context_limit": 6000,  # ~6K tokens safe
        "daily_token_limit": 500000
    }
}

# ============================================================
# TOKEN EFFICIENCY OPTIMIZATIONS
# Reduces API costs by smart context compression & caching
# ============================================================

import hashlib
from pathlib import Path

# Cache directory for response caching
# Cloud Function compatibility
if os.environ.get('FUNCTION_TARGET') or os.environ.get('FIREBASE_CONFIG'):
    # Use /tmp for writable storage in Cloud Functions
    CACHE_DIR = Path("/tmp/llm_cache")
else:
    CACHE_DIR = Path(__file__).parent.parent / "vault" / "llm_cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)

def get_cache_key(company: str, context_hash: str, operation: str) -> str:
    """Generate a cache key for LLM responses."""
    combined = f"{company.lower()}:{context_hash}:{operation}"
    return hashlib.sha256(combined.encode()).hexdigest()[:16]

def get_context_hash(context_docs: List[Dict]) -> str:
    """Create a hash of context for cache key."""
    # Hash URLs and snippets (not full content) for faster comparison
    # Note: MD5 is used for cache key generation only, not security purposes
    summary = json.dumps([
        {"url": d.get("url", ""), "snippet": d.get("snippet", "")[:100]}
        for d in context_docs
    ], sort_keys=True)
    return hashlib.md5(summary.encode(), usedforsecurity=False).hexdigest()[:12]  # nosec B324

def load_cached_response(cache_key: str) -> Optional[Dict]:
    """Load cached LLM response if exists and not expired."""
    cache_file = CACHE_DIR / f"{cache_key}.json"
    if cache_file.exists():
        try:
            data = json.loads(cache_file.read_text())
            # Cache expires after 24 hours
            if time.time() - data.get("timestamp", 0) < 86400:
                logger.info(f"Cache hit: {cache_key}")
                return data.get("response")
        except (json.JSONDecodeError, OSError) as e:
            logger.warning(f"Failed to load cache file {cache_file}: {e}")
    return None

def save_cached_response(cache_key: str, response: Any):
    """Save LLM response to cache."""
    cache_file = CACHE_DIR / f"{cache_key}.json"
    try:
        cache_file.write_text(json.dumps({
            "timestamp": time.time(),
            "response": response
        }))
        logger.info(f"Cached response: {cache_key}")
    except Exception as e:
        logger.warning(f"Failed to cache response: {e}")

def compress_context(context_docs: List[Dict], max_chars: int = 15000) -> List[Dict]:
    """
    Smart context compression to reduce token usage.
    
    Strategies:
    1. Remove duplicate information
    2. Prioritize high-credibility sources
    3. Extract key sentences with ethics keywords
    4. Truncate low-value content
    """
    total_chars = sum(len(json.dumps(doc)) for doc in context_docs)
    if total_chars <= max_chars:
        return context_docs
    
    # Sort by credibility tier (lower = better)
    sorted_docs = sorted(context_docs, key=lambda d: d.get('credibility_tier', 6))
    
    # Priority keywords for sentence extraction
    priority_keywords = [
        'lawsuit', 'sued', 'settlement', 'fine', 'penalty',
        'violation', 'scandal', 'controversy', 'investigation',
        'abuse', 'exploitation', 'fraud', 'deceptive',
        'environmental', 'pollution', 'labor', 'workers',
        'ethics', 'human rights', 'discrimination'
    ]
    
    compressed = []
    current_chars = 0
    seen_urls = set()
    
    for doc in sorted_docs:
        url = doc.get('url', '')
        
        # Skip duplicate URLs
        if url in seen_urls:
            continue
        seen_urls.add(url)
        
        # Calculate document size
        doc_chars = len(json.dumps(doc))
        
        if current_chars + doc_chars <= max_chars:
            compressed.append(doc)
            current_chars += doc_chars
        elif current_chars < max_chars * 0.8:
            # Compress this document
            compressed_doc = {
                'url': doc.get('url', ''),
                'title': doc.get('title', '')[:100],
                'source_type': doc.get('source_type', ''),
                'credibility_tier': doc.get('credibility_tier', 6),
            }
            
            # Extract key sentences from full_text
            full_text = doc.get('full_text', doc.get('snippet', ''))
            key_sentences = []
            for sentence in full_text.split('.'):
                sentence = sentence.strip()
                if any(kw in sentence.lower() for kw in priority_keywords):
                    key_sentences.append(sentence)
                if len(key_sentences) >= 5:
                    break
            
            compressed_doc['key_findings'] = '. '.join(key_sentences)[:500]
            compressed.append(compressed_doc)
            current_chars += len(json.dumps(compressed_doc))
        
        if current_chars >= max_chars:
            break
    
    logger.info(f"Compressed context: {len(context_docs)} -> {len(compressed)} docs, {total_chars} -> {current_chars} chars")
    return compressed

def truncate_context(context_docs: List[Dict], max_chars: int = 15000) -> List[Dict]:
    """Truncate context to avoid token limits. Uses smart compression."""
    return compress_context(context_docs, max_chars)

# Smart Rate Limiter for Groq Free Tier
class SmartRateLimiter:
    def __init__(self, requests_per_minute: int = 25, requests_per_day: int = 900):  # Conservative daily for 70b
        self.rpm_limit = requests_per_minute
        self.daily_limit = requests_per_day
        self.min_interval = 60.0 / requests_per_minute
        self.request_times: List[float] = []
        self.daily_count = 0
        self.daily_tokens = 0
        self.day_start = time.time()
        self._load_state()
    
    def _load_state(self):
        """Load rate limiter state from file."""
        if os.environ.get('FUNCTION_TARGET') or os.environ.get('FIREBASE_CONFIG'):
            state_file = os.path.join('/tmp', 'rate_limiter_state.json')
        else:
            state_file = os.path.join(os.path.dirname(__file__), '..', 'logs', 'rate_limiter_state.json')
        try:
            with open(state_file, 'r') as f:
                state = json.load(f)
                if time.time() - state.get('day_start', 0) < 86400:  # Same day
                    self.daily_count = state.get('daily_count', 0)
                    self.daily_tokens = state.get('daily_tokens', 0)
                    self.day_start = state.get('day_start', time.time())
                    logger.info(f"Loaded state: {self.daily_count} requests, {self.daily_tokens} tokens today")
        except (FileNotFoundError, json.JSONDecodeError, PermissionError) as e:
            logger.debug(f"Rate limiter state not loaded: {e}")
    
    def _save_state(self):
        """Save rate limiter state to file."""
        if os.environ.get('FUNCTION_TARGET') or os.environ.get('FIREBASE_CONFIG'):
            state_file = os.path.join('/tmp', 'rate_limiter_state.json')
        else:
            state_file = os.path.join(os.path.dirname(__file__), '..', 'logs', 'rate_limiter_state.json')
        try:
            with open(state_file, 'w') as f:
                json.dump({
                    'daily_count': self.daily_count,
                    'daily_tokens': self.daily_tokens,
                    'day_start': self.day_start
                }, f)
        except (OSError, IOError) as e:
            logger.warning(f"Failed to save rate limiter state: {e}")
    
    def add_tokens(self, tokens: int):
        """Track token usage."""
        self.daily_tokens += tokens
        self._save_state()
    
    def get_remaining_tokens(self, model_limit: int = 100000) -> int:
        """Get remaining tokens for the day."""
        return max(0, model_limit - self.daily_tokens)
    
    def should_use_fallback(self) -> bool:
        """Return True if we should use fallback model due to token limits."""
        return self.daily_tokens > 80000  # 80% of 100K limit for primary model
    
    def wait_if_needed(self) -> bool:
        """Wait if needed. Returns False if daily limit exceeded."""
        now = time.time()
        
        # Reset daily counter if new day
        if now - self.day_start > 86400:
            self.daily_count = 0
            self.day_start = now
        
        # Check daily limit
        if self.daily_count >= self.daily_limit:
            logger.error(f"Daily limit exceeded ({self.daily_count}/{self.daily_limit})")
            return False
        
        # Clean old request times (older than 1 minute)
        self.request_times = [t for t in self.request_times if now - t < 60]
        
        # Wait if too many requests in last minute
        if len(self.request_times) >= self.rpm_limit:
            wait_time = 60 - (now - self.request_times[0]) + 1
            logger.info(f"Rate limiting: waiting {wait_time:.1f}s (RPM limit)")
            logger.info(f"Rate limit: waiting {wait_time:.0f}s...")
            time.sleep(wait_time)
        
        # Minimum interval between requests
        if self.request_times:
            elapsed = now - self.request_times[-1]
            if elapsed < self.min_interval:
                wait_time = self.min_interval - elapsed
                time.sleep(wait_time)
        
        self.request_times.append(time.time())
        self.daily_count += 1
        self._save_state()
        
        logger.info(f"Request allowed. Daily: {self.daily_count}/{self.daily_limit}, Tokens: {self.daily_tokens}, RPM: {len(self.request_times)}/{self.rpm_limit}")
        return True

# Global smart rate limiter for Groq
groq_limiter = SmartRateLimiter(requests_per_minute=25, requests_per_day=900)

class LLMService:
    def __init__(self, provider: str = "mock", api_key: str = None):
        self.provider = provider
        
        # DUAL-KEY LOAD BALANCING: Support 2 Groq API keys for 2x performance
        # Key 1: Heavy workloads (ethics analysis, card copy)
        # Key 2: Light workloads (report generation)
        self.groq_api_key_1 = api_key or os.getenv("GROQ_API_KEY")
        self.groq_api_key_2 = os.getenv("GROQ_API_KEY_2")
        
        # Use primary key if no secondary
        if not self.groq_api_key_2:
            self.groq_api_key_2 = self.groq_api_key_1
            logger.info("Using single Groq API key")
        else:
            logger.info("Dual Groq API keys detected - load balancing enabled")
        
        if self.provider == "groq" and not self.groq_api_key_1:
            raise ValueError(
                "GROQ_API_KEY environment variable is required. "
                "Set it in your .env file or export it in your shell. "
                "Never hardcode API keys in source code."
            )
        
        self.current_model = "primary"
        logger.info(f"LLMService initialized with provider: {self.provider}")
        
        if self.provider == "groq" and self.groq_api_key_1:
            from groq import Groq
            # Initialize BOTH clients for load balancing
            self.groq_client_1 = Groq(api_key=self.groq_api_key_1)
            self.groq_client_2 = Groq(api_key=self.groq_api_key_2)
            logger.info("Groq clients initialized (dual-key mode)")
            
            # Check if we should use fallback
            if groq_limiter.should_use_fallback():
                self.current_model = "fallback"
                logger.info("Using fallback model due to token usage")

    def _call_provider(self, system_prompt: str, user_prompt: str) -> str:
        """
        Internal method to route calls to the specific provider.
        Supports: 'mock', 'groq'.
        """
        if self.provider == "mock":
            return self._mock_response(system_prompt, user_prompt)
        
        if self.provider == "groq":
            return self._call_groq(system_prompt, user_prompt)
            
        raise ValueError(f"Unsupported provider: {self.provider}")

    def _call_groq(self, system_prompt: str, user_prompt: str) -> str:
        """Call Groq API with smart rate limiting and automatic fallback."""
        max_retries = 3
        
        # Select model config
        config = MODEL_CONFIGS["fallback"] if groq_limiter.should_use_fallback() else MODEL_CONFIGS["primary"]
        model_name = config["model"]
        max_tokens = config["max_tokens"]
        
        for attempt in range(max_retries):
            if not groq_limiter.wait_if_needed():
                raise Exception("Daily API limit exceeded. Try again tomorrow.")
            
            logger.info(f"Calling Groq API with {model_name} (attempt {attempt + 1}/{max_retries})...")
            logger.info(f"Using {model_name}...")
            
            # INTELLIGENT CLIENT SELECTION for load balancing
            # Heavy workloads (analysis): use client_1
            # Light workloads (reports): use client_2
            import inspect
            caller_name = inspect.stack()[2].function if len(inspect.stack()) > 2 else ""
            
            if caller_name in ["analyze_ethics", "generate_card_copy"]:
                client = self.groq_client_1
                logger.debug(f"Using client_1 for heavy workload: {caller_name}")
            else:
                client = self.groq_client_2  
                logger.debug(f"Using client_2 for light workload: {caller_name}")
            
            try:
                response = client.chat.completions.create(
                    model=model_name,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.7,
                    max_tokens=max_tokens
                )
                
                # Track token usage
                if hasattr(response, 'usage') and response.usage:
                    total_tokens = response.usage.total_tokens or 0
                    groq_limiter.add_tokens(total_tokens)
                    logger.info(f"Tokens used: {total_tokens}, Daily total: {groq_limiter.daily_tokens}")
                
                text = response.choices[0].message.content
                logger.info(f"Groq response received: {len(text)} chars")
                
                # Strip markdown code fences if present
                if text.startswith("```json"):
                    text = text[7:]
                if text.startswith("```"):
                    text = text[3:]
                if text.endswith("```"):
                    text = text[:-3]
                return text.strip()
                
            except Exception as e:
                error_str = str(e)
                
                # Token limit hit - switch to fallback
                if "token" in error_str.lower() and "limit" in error_str.lower():
                    if model_name != MODEL_CONFIGS["fallback"]["model"]:
                        logger.warning(f"Token limit hit on {model_name}, switching to fallback...")
                        logger.warning(f"Switching to faster model due to token limits...")
                        model_name = MODEL_CONFIGS["fallback"]["model"]
                        max_tokens = MODEL_CONFIGS["fallback"]["max_tokens"]
                        continue
                
                # Rate limit - wait and retry
                if "429" in error_str or "rate" in error_str.lower():
                    if attempt < max_retries - 1:
                        wait_time = 30 * (attempt + 1)
                        logger.warning(f"Rate limited. Waiting {wait_time}s before retry...")
                        logger.warning(f"Rate limited. Waiting {wait_time} seconds...")
                        time.sleep(wait_time)
                        continue
                        
                logger.error(f"Groq API call failed: {e}")
                raise

    def _mock_response(self, system_prompt: str, user_prompt: str = "") -> str:
        """Returns dummy JSON or Markdown based on the system prompt type."""
        logger.info("Generating mock LLM response...")
        
        # Extract company name if possible
        company = "Target Company"
        if '"' in user_prompt:
            try:
                company = user_prompt.split('"')[1]
            except (IndexError, ValueError):
                pass

        if "investigative journalist" in system_prompt:
            return f"""# Investigative Report: {company} - The Ethics deep Dive

## Executive Summary
This comprehensive investigation explores the multifaceted ethical footprint of {company}, analyzing official government records, legal settlements, and credible investigative journalism. Our findings reveal a corporate entity navigating significant ethical challenges while maintaining industry-standard compliance in key areas.

## 1. Official Regulatory Record
Our scan of SEC, FTC, and OSHA databases indicates a pattern of... [Detailed Regulatory Analysis]

## 2. Human Cost & Labor Impact
Interviews with field researchers and analysis of labor union documents suggest... [Detailed Labor Analysis]

## 3. Environmental Stewardship
While {company} has committed to SBTi targets, local impact assessments show... [Detailed Environmental Analysis]

## 4. Conclusion & Consumer Recommendation
Based on the weight of verified evidence, we recommend {company} with caution...
"""
        if "investigative" in system_prompt.lower() or "ethics" in system_prompt.lower() or "good person" in system_prompt.lower():
            return json.dumps({
                "company_name": company,
                "sector": "Retail",
                "corporate_persona": "The Growth Maximizer",
                "overall_ethics_rating": "Mixed",
                "overall_score": 50,
                "ethics_confidence": "Medium",
                "reliability_score": 65,
                "headline_verdict": f"Preliminary analysis indicates a complex ethical footprint for {company}.",
                "human_cost_summary": "Documented impacts on local supplier networks and consumer privacy practices.",
                
                "risk_metrics": {
                    "severity_impact": 2.5,
                    "evidence_strength": 60,
                    "sector_benchmark": 55
                },
                
                "external_ratings": {
                    "cdp_climate": { "score": "B", "url": "https://www.cdp.net" },
                    "sbti": { "status": "Committed", "url": "https://sciencebasedtargets.org" }
                },
                
                "verified_findings": {
                    "government_actions": [],
                    "legal_settlements": [],
                    "documented_violations": [],
                    "influence_lobbying": []
                },
                
                "ethics_breakdown": {
                    "labor_ethics": {
                        "rating": "Mostly Positive", "score": 70, "one_liner": "Standard labor practices with minor reporting gaps.", "verified_issues": "No major violations found.", "severity": 2, "links": []
                    },
                    "consumer_protection": {
                        "rating": "Mixed", "score": 45, "one_liner": "Data privacy concerns in digital platforms.", "verified_issues": "Multiple user complaints regarding data handling.", "severity": 3, "links": []
                    },
                    "communities": {
                        "rating": "Positive", "score": 80, "one_liner": "Strong community engagement programs.", "verified_issues": "Recognized for local supply chain initiatives.", "severity": 1, "links": []
                    },
                    "environment": {
                        "rating": "Mixed", "score": 55, "one_liner": "Emissions reduction targets established, implementation ongoing.", "verified_issues": "Historical carbon footprint remains above sector average.", "severity": 3, "links": []
                    },
                    "lobbying_influence": {
                        "rating": "Mixed", "score": 50, "one_liner": "Active political contribution patterns detected.", "verified_issues": "Lobbying efforts aligned with sector deregulation.", "severity": 3, "links": []
                    }
                },
                
                "key_evidence": [
                    {
                        "claim": "Community engagement recognition 2023",
                        "source_type": "journalism",
                        "source": "https://example.com/report",
                        "human_impact": "Direct support for 500+ local farmers",
                        "severity": 1,
                        "certainty": 85,
                        "image_url": "https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?auto=format&fit=crop&w=800&q=80"
                    },
                    {
                        "claim": "Digital privacy protocols updated 2024",
                        "source_type": "journalism",
                        "source": "https://example.com/privacy-audit",
                        "human_impact": "Enhanced data protection for 10M+ users",
                        "severity": 2,
                        "certainty": 90,
                        "image_url": "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80"
                    }
                ],
                
                "ethical_deal_breakers": [],
                
                "consumer_recommendation": {
                    "verdict": "caution",
                    "emoji": "⚠️",
                    "summary": "Moderate ethical standing. Consumers should monitor data privacy updates.",
                    "deal_breaker_override": False,
                    "better_alternatives_exist": True
                },
                
                "unverified_leads": ["Speculation regarding offshore tax optimization"],
                "sources_used": {
                    "official_government": [],
                    "legal_records": [],
                    "investigative_journalism": ["https://example.com/news"],
                    "community_leads": ["https://reddit.com/r/investigating"]
                },
                "ethics_timeline": [
                    { "year": "2023", "event": "Launched Sustainability Initiative", "severity": 1, "impact": "Positive" }
                ],
                "learn_more_document_outline": ["Corporate Governance", "Supply Chain Ethics", "Environmental Impact"]
            })
        
        if "UX writer" in system_prompt or "consumer summaries" in system_prompt:
            return json.dumps({
                "card_label": "Ethically Complex",
                "card_body": "While environmentally strong, this company faces serious labor allegations."
            })

        return "{}"

    def _is_valid_image_url(self, url: str) -> bool:
        """
        Check if a URL is likely an actual image URL (not an article page).
        Returns True if it looks like a direct image link.
        """
        if not url or not url.startswith('http'):
            return False

        url_lower = url.lower()

        # Known image hosting domains (always valid)
        image_hosts = [
            'images.unsplash.com',
            'cdn.', 'img.', 'images.', 'static.',
            'i.imgur.com', 'imgur.com/a/',
            'pbs.twimg.com', 'media.',
            's3.amazonaws.com',
            'cloudinary.com',
            'res.cloudinary.com',
        ]
        for host in image_hosts:
            if host in url_lower:
                return True

        # Check for image file extensions
        image_extensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp', '.ico']
        # Remove query params for extension check
        path = url_lower.split('?')[0]
        for ext in image_extensions:
            if path.endswith(ext):
                return True

        # Known article/page patterns (never valid images)
        article_patterns = [
            '/article/', '/news/', '/story/', '/post/',
            '/blog/', '/press/', '/media-center/',
            'propublica.org/article',
            'reuters.com/article',
            'theverge.com/',
            'bloomberg.com/news',
            '.pdf', '.html', '.htm'
        ]
        for pattern in article_patterns:
            if pattern in url_lower:
                return False

        # If the URL has typical web page TLDs with paths, likely not an image
        if any(x in url_lower for x in ['.org/', '.com/', '.net/', '.gov/']):
            # But allow if it contains image-related path segments
            if any(x in url_lower for x in ['/image', '/photo', '/pic', '/media', '/asset', '/upload']):
                return True
            # Otherwise, probably an article page
            return False

        return False

    def _enhance_with_images(self, result: Dict[str, Any], company_name: str) -> bool:
        """
        Ensure key evidence items have images.
        Returns True if images were added/modified, False otherwise.

        IMPORTANT: Validates that image_url actually points to an image,
        not just any HTTP URL (e.g., article pages).
        """
        try:
            evidence = result.get('key_evidence', [])

            # FIXED: Use strict validation - only count URLs that are actual images
            valid_images = [e for e in evidence if self._is_valid_image_url(e.get('image_url', ''))]

            # Also fix any existing invalid image URLs (e.g., article links)
            for item in evidence:
                img_url = item.get('image_url', '')
                if img_url and not self._is_valid_image_url(img_url):
                    logger.warning(f"Invalid image URL detected (article link?): {img_url[:80]}...")
                    item['image_url'] = None  # Clear the invalid URL so we can fetch a real one

            if len(valid_images) < 2 and len(evidence) > 0:
                logger.info(f"Report has only {len(valid_images)} images. Searching for {2 - len(valid_images)} more...")
                from search_backends import search_images
                
                # Find evidence without images
                needs_image = [e for e in evidence if not e.get('image_url') or not e.get('image_url', '').startswith('http')]
                
                # Prioritize by severity
                needs_image.sort(key=lambda x: x.get('severity', 0), reverse=True)
                
                count_added = 0
                changes_made = False
                
                for item in needs_image:
                    if len(valid_images) + count_added >= 2:
                        break
                        
                    # Construct a visual search query
                    claim = item.get('claim', '')
                    
                    # CLEANUP: Remove common "prefixes" from claims that ruin search
                    clean_claim = claim
                    prefixes_to_remove = ["Allegations of ", "Reports of ", "Evidence of ", "Claims regarding "]
                    for p in prefixes_to_remove:
                        if clean_claim.startswith(p):
                            clean_claim = clean_claim[len(p):]
                            
                    # STRATEGY: Prioritize Company Name + Core Subject
                    # If the company name isn't in the claim, add it.
                    if company_name.lower() not in clean_claim.lower():
                            query = f"{company_name} {clean_claim}"
                    else:
                            query = clean_claim
                    
                    # Truncate if too long (DDG limit is tight)
                    # Focus on the first 6-8 words which usually contain the subject
                    words = query.split()
                    if len(words) > 8:
                        query = " ".join(words[:8])
                    
                    logger.info(f"Image search query: {query}")
                    
                    images = search_images(query, max_results=1)
                    if images and images[0].get('image_url'):
                        item['image_url'] = images[0]['image_url']
                        count_added += 1
                        changes_made = True
                        logger.info(f"Added image for evidence: {item.get('claim')[:30]}...")
                    else:
                        # FALLBACK: Use "AI Generated" style abstract tech images if search fails
                        # This ensures we don't have empty black squares
                        fallback_images = [
                            "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80", # Tech chip
                            "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80", # Data viz
                            "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80", # Network globe
                            "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80", # Cyber security
                            "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?auto=format&fit=crop&w=800&q=80", # Abstract code
                        ]
                        import random
                        item['image_url'] = random.choice(fallback_images)
                        count_added += 1
                        changes_made = True
                        logger.warning(f"Using fallback AI/Tech image for: {item.get('claim')}")
                
                return changes_made
            return False

        except Exception as e:
            logger.error(f"Image enhancement failed: {e}")
            return False

    def analyze_ethics(self, company_name: str, context_docs: List[Dict], framework: str = "balanced") -> Dict[str, Any]:
        """
        Step 1: Analyze context and produce the Ethics Assessment JSON.
        
        EFFICIENCY OPTIMIZATIONS:
        - Smart context compression (reduces tokens by ~40%)
        - Response caching (24-hour TTL)
        - Automatic model fallback on rate limits
        """
        # EFFICIENCY: Check cache first
        context_hash = get_context_hash(context_docs)
        # Include framework in cache key to separate "Labor" analysis from "Green" analysis
        cache_key = get_cache_key(company_name, context_hash, f"ethics_{framework}")
        
        cached = load_cached_response(cache_key)
        if cached:
            logger.info(f"Using cached ethics analysis for {company_name} (framework: {framework})")
            
            # SELF-HEALING CACHE: Check if we have images
            # If the cached report is missing images, try to fetch them and update the cache
            if self._enhance_with_images(cached, company_name):
                logger.info("Cache healed: Added missing images to cached response")
                save_cached_response(cache_key, cached)
                
            return cached
        
        # EFFICIENCY: Smart context compression
        truncated_docs = compress_context(context_docs, max_chars=25000)
        context_json = json.dumps(truncated_docs, indent=2)
        
        logger.info(f"Analyzing {company_name} with {len(truncated_docs)} docs ({len(context_json)} chars) [Framework: {framework}]")
        
        # Framework Prompt Injection
        framework_instruction = ""
        if framework == "labor":
            framework_instruction = "\n\n🚨 FRAMEWORK INSTRUCTION: PRIORITIZE LABOR RIGHTS. Weight labor/worker issues DOUBLE (-2x score penalty). Focus heavily on unions, wages, and safety."
        elif framework == "environment":
            framework_instruction = "\n\n🚨 FRAMEWORK INSTRUCTION: PRIORITIZE ENVIRONMENT. Weight environmental damage DOUBLE (-2x score penalty). Focus heavily on emissions, pollution, and climate impact."
        elif framework == "governance":
            framework_instruction = "\n\n🚨 FRAMEWORK INSTRUCTION: PRIORITIZE GOVERNANCE. Weight corruption/lobbying DOUBLE (-2x score penalty). Focus heavily on political spending and tax ethics."
        
        user_prompt = ETHICS_SUMMARY_USER.format(
            company_name=company_name,
            context_json=context_json
        ) + framework_instruction
        
        response_str = self._call_provider(ETHICS_SUMMARY_SYSTEM, user_prompt)
        
        # BULLETPROOF JSON EXTRACTION - Multiple strategies
        result = self._extract_json_robustly(response_str, company_name)
        
        if result:
            # ═══════════════════════════════════════════════════════════════════
            # CRITICAL FIX: Apply Mathematical Framework Weights
            # ═══════════════════════════════════════════════════════════════════
            # The LLM prompt only asks it to "focus" on certain areas.
            # Now we apply ACTUAL mathematical weighting to the scores.
            logger.info(f"Applying {framework} framework weights to scores...")
            result = apply_framework_weights(result, framework)
            
            # Validate the weighted scores
            validation = validate_assessment_scores(result)
            if not validation['valid']:
                logger.error(f"Score validation failed: {validation['issues']}")
            if validation['warnings']:
                for warning in validation['warnings']:
                    logger.warning(f"Score validation warning: {warning}")
            
            # EFFICIENCY: Cache successful response (with weighted scores)
            
            # IMAGE ENHANCEMENT: Ensure we have hero images
            self._enhance_with_images(result, company_name)

            save_cached_response(cache_key, result)
            return result
        else:
            logger.error("All JSON extraction strategies failed")
            logger.error(f"Response preview: {response_str[:500]}...")
            return {}

    def _extract_json_robustly(self, response_str: str, company_name: str) -> Dict[str, Any]:
        """
        Bulletproof JSON extraction with multiple fallback strategies.
        
        Strategies (in order):
        1. Direct parse (response is pure JSON)
        2. Extract from markdown code blocks
        3. Find balanced braces and parse
        4. Clean common LLM artifacts and retry
        """
        import re
        
        # Strategy 1: Direct parse
        try:
            result = json.loads(response_str)
            logger.info("Direct JSON parse succeeded")
            return result
        except json.JSONDecodeError:
            pass
        
        # Strategy 2: Extract from markdown code block
        logger.warning("Direct JSON parse failed, trying markdown extraction...")
        code_block_pattern = r'```(?:json)?\s*(\{[\s\S]*?\})\s*```'
        code_match = re.search(code_block_pattern, response_str)
        if code_match:
            try:
                result = json.loads(code_match.group(1))
                logger.info("Extracted JSON from markdown code block")
                return result
            except json.JSONDecodeError:
                pass
        
        # Strategy 3: Find balanced braces
        logger.warning("Markdown extraction failed, trying balanced brace matching...")
        json_str = self._extract_balanced_json(response_str)
        if json_str:
            try:
                result = json.loads(json_str)
                logger.info("Extracted JSON using balanced brace matching")
                return result
            except json.JSONDecodeError:
                pass
        
        # Strategy 4: Clean common LLM artifacts
        logger.warning("Balanced brace failed, trying cleanup strategies...")
        cleaned = response_str
        
        # Remove common prefixes
        prefixes = [
            "Here is the JSON:",
            "Here's the analysis:",
            "Based on the collected evidence,",
            "Based on the evidence,",
            "```json",
            "```"
        ]
        for prefix in prefixes:
            if cleaned.startswith(prefix):
                cleaned = cleaned[len(prefix):].strip()
        
        # Remove common suffixes
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3].strip()
        
        # Try parsing cleaned version
        try:
            result = json.loads(cleaned)
            logger.info("Extracted JSON after cleanup")
            return result
        except json.JSONDecodeError:
            pass
        
        # All strategies failed
        return {}

    def _extract_balanced_json(self, text: str) -> str:
        """
        Extract JSON by finding the first { and matching its closing }.
        This handles cases where LLM adds text before/after the JSON.
        """
        start_idx = text.find('{')
        if start_idx == -1:
            return ""
        
        brace_count = 0
        in_string = False
        escape_next = False
        
        for i in range(start_idx, len(text)):
            char = text[i]
            
            # Handle string escaping
            if escape_next:
                escape_next = False
                continue
            if char == '\\':
                escape_next = True
                continue
            
            # Track string state (ignore braces in strings)
            if char == '"' and not in_string:
                in_string = True
            elif char == '"' and in_string:
                in_string = False
            
            # Count braces (only outside strings)
            if not in_string:
                if char == '{':
                    brace_count += 1
                elif char == '}':
                    brace_count -= 1
                    if brace_count == 0:
                        # Found balanced closing brace
                        return text[start_idx:i+1]
        
        return ""

    def generate_card_copy(self, assessment_json: Dict[str, Any]) -> Dict[str, str]:
        """
        Step 2: Generate short UI card copy.
        """
        assessment_str = json.dumps(assessment_json, indent=2)
        user_prompt = CARD_COPY_USER.format(assessment_json=assessment_str)
        
        response_str = self._call_provider(CARD_COPY_SYSTEM, user_prompt)
        
        try:
            return json.loads(response_str)
        except json.JSONDecodeError:
            # Try to extract JSON from response
            import re
            json_match = re.search(r'\{[\s\S]*\}', response_str)
            if json_match:
                try:
                    return json.loads(json_match.group())
                except json.JSONDecodeError:
                    pass
            logger.error("Failed to decode LLM response as JSON")
            return {}

    def generate_report(self, company_name: str, assessment_json: Dict, context_docs: List[Dict]) -> str:
        """
        Step 3: Generate the long markdown report.
        Truncates context to avoid token limits.
        """
        assessment_str = json.dumps(assessment_json, indent=2)
        # Aggressive truncation for report (uses less context since assessment already has key info)
        truncated_docs = truncate_context(context_docs, max_chars=10000)
        context_str = json.dumps(truncated_docs, indent=2)
        
        user_prompt = REPORT_USER.format(
            company_name=company_name,
            assessment_json=assessment_str,
            context_json=context_str
        )
        
        return self._call_provider(REPORT_SYSTEM, user_prompt)
