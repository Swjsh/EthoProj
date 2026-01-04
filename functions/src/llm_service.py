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
        except:
            pass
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
        except:
            pass
    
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
        except:
            pass
    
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
            print(f"⏳ Rate limit: waiting {wait_time:.0f}s...")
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
        
        # SECURITY: API keys must come from environment variables only
        # Never hardcode API keys - they will be leaked in version control
        self.groq_api_key = api_key or os.getenv("GROQ_API_KEY")
        
        if self.provider == "groq" and not self.groq_api_key:
            raise ValueError(
                "GROQ_API_KEY environment variable is required. "
                "Set it in your .env file or export it in your shell. "
                "Never hardcode API keys in source code."
            )
        
        self.current_model = "primary"
        logger.info(f"LLMService initialized with provider: {self.provider}")
        
        if self.provider == "groq" and self.groq_api_key:
            from groq import Groq
            self.groq_client = Groq(api_key=self.groq_api_key)
            logger.info("Groq client initialized")
            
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
            return self._mock_response(system_prompt)
        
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
            print(f"🤖 Using {model_name}...")
            
            try:
                response = self.groq_client.chat.completions.create(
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
                        print(f"⚠️ Switching to faster model due to token limits...")
                        model_name = MODEL_CONFIGS["fallback"]["model"]
                        max_tokens = MODEL_CONFIGS["fallback"]["max_tokens"]
                        continue
                
                # Rate limit - wait and retry
                if "429" in error_str or "rate" in error_str.lower():
                    if attempt < max_retries - 1:
                        wait_time = 30 * (attempt + 1)
                        logger.warning(f"Rate limited. Waiting {wait_time}s before retry...")
                        print(f"⏳ Rate limited. Waiting {wait_time} seconds...")
                        time.sleep(wait_time)
                        continue
                        
                logger.error(f"Groq API call failed: {e}")
                raise

    def _mock_response(self, system_prompt: str) -> str:
        """Returns dummy JSON or Markdown based on the system prompt type."""
        logger.info("Generating mock LLM response...")
        
        if "investigative journalist" in system_prompt:
            return "# Mock Report\n\n## Introduction\nThis is a mock report generated by the LLMService."

        if "investigative" in system_prompt.lower() or "ethics" in system_prompt.lower() or "good person" in system_prompt.lower():
            return json.dumps({
                "company_name": "Mock Company",
                "sector": "Retail",
                "corporate_persona": "The Legal Bully",
                "overall_ethics_rating": "Mostly Negative",
                "overall_score": 28,
                "ethics_confidence": "High",
                "reliability_score": 85,
                "ethics_tags": ["Trademark Bullying", "Cultural Appropriation", "Supply Chain Abuse", "Child Labor"],
                "headline_verdict": "US company trademarked a cultural term, sued original creators, and has documented child labor in supply chain.",
                "human_cost_summary": "Small business owners in Australia were forced to close after being sued for selling authentic products they created. Children as young as 12 found working in overseas supplier factories. Families lost generational businesses.",
                "short_summary": "Mock Company has documented child labor in their supply chain, aggressively sues small businesses for trademark infringement of cultural terms, and faces multiple labor violations.",
                
                "risk_metrics": {
                    "severity_impact": 4.2,
                    "evidence_strength": 85,
                    "sector_benchmark": 55
                },
                
                "external_ratings": {
                    "cdp_climate": { "score": "C-", "url": "https://www.cdp.net/en/responses" },
                    "cdp_water": { "score": "B", "url": "https://www.cdp.net/en/responses" },
                    "sbti": { "status": "Committed", "url": "https://sciencebasedtargets.org/companies-taking-action" },
                    "know_the_chain": { "score": 45, "url": "https://knowthechain.org/benchmarks/" },
                    "chrb": { "score": 30.5, "url": "https://www.worldbenchmarkingalliance.org/corporate-human-rights-benchmark/" },
                    "b_corp": { "score": 0, "url": "https://www.bcorporation.net/en-us/find-a-b-corp/" },
                    "just_capital": { "rank": 412, "url": "https://justcapital.com/rankings/" }
                },
                
                "ethical_deal_breakers": [
                    {
                        "type": "child_labor",
                        "evidence": "2023 investigation found children aged 12-15 working in supplier factories in Vietnam",
                        "source_tier": 2,
                        "score_cap": 30,
                        "human_impact": "Minors forced to work 12+ hour days, denied education"
                    }
                ],
                
                "consumer_recommendation": {
                    "verdict": "avoid",
                    "emoji": "🚫",
                    "summary": "Documented child labor in supply chain makes this company impossible to recommend. Consider authentic alternatives from ethical manufacturers.",
                    "deal_breaker_override": True,
                    "better_alternatives_exist": True
                },
                
                "verified_findings": {
                    "government_actions": [{"claim": "FTC warning for deceptive marketing", "severity": 3, "date": "2022"}],
                    "legal_settlements": [{"claim": "Settled trademark suit against Australian manufacturer", "amount": "$2.5M", "severity": 4}],
                    "documented_violations": [{"claim": "Child labor in Vietnamese supplier factory", "type": "child_labor", "severity": 5}],
                    "influence_lobbying": []
                },
                
                "ethics_breakdown": {
                    "labor_ethics": {
                        "rating": "Negative", 
                        "score": 20, 
                        "one_liner": "Documented child labor and hazardous conditions in the supply chain.",
                        "verified_issues": "Child labor documented in supply chain in Vietnam. Tannery workers exposed to toxic chromium without PPE.", 
                        "severity": 5,
                        "links": [
                            {"title": "Reuters: Child Labor Found in Supply Chain", "url": "https://www.reuters.com/investigates/child-labor/"},
                            {"title": "The Guardian: Toxic Conditions in Factories", "url": "https://www.theguardian.com/global-development/toxic-factories"}
                        ]
                    },
                    "consumer_protection": {
                        "rating": "Mixed",
                        "score": 45,
                        "one_liner": "Aggressive trademark bullying and deceptive marketing claims.",
                        "verified_issues": "Sued small Australian businesses over cultural terms. FTC warning for 'greenwashing' in marketing materials.",
                        "severity": 3,
                        "links": [
                            {"title": "ABC News: Small Business Sued Over Trademark", "url": "https://www.abc.net.au/news/2023-01-01/trademark-bullying"},
                            {"title": "FTC: Warning on Environmental Claims", "url": "https://www.ftc.gov/news-events/news/press-releases/2022/10/ftc-issues-guidance"}
                        ]
                    },
                    "communities": {
                        "rating": "Mostly Negative",
                        "score": 35,
                        "one_liner": "Cultural appropriation and displacement of local artisans.",
                        "verified_issues": "Patented traditional textile patterns without consent. Local community centers closed due to aggressive legal action.",
                        "severity": 4,
                        "links": [
                            {"title": "NYT: The Fight Over Cultural Patterns", "url": "https://www.nytimes.com/2023/ethics/cultural-property"}
                        ]
                    },
                    "environment": {
                        "rating": "Mixed",
                        "score": 50,
                        "one_liner": "High carbon footprint partially offset by recycling initiatives.",
                        "verified_issues": "Chemical runoff in suburban facilities. Successful zero-waste program implemented in European HQ.",
                        "severity": 2,
                        "links": [
                            {"title": "EPA: Settlement on Chemical Runoff", "url": "https://www.epa.gov/enforcement/chemical-settlements"}
                        ]
                    },
                    "lobbying_influence": {
                        "rating": "Mixed",
                        "score": 55,
                        "one_liner": "Heavy political spending with notable transparency gaps.",
                        "verified_issues": "Spent $15M on lobbying for trade exceptions. Appointed independent chair after governance pressure.",
                        "severity": 3,
                        "links": [
                            {"title": "OpenSecrets: Corporate Lobbying Analysis", "url": "https://www.opensecrets.org/lobby"},
                            {"title": "FTC: Deceptive Marketing Warning", "url": "https://www.ftc.gov/news-events/mock-company-warning"}
                        ]
                    }
                },
                
                "key_evidence": [
                    {
                        "claim": "Children aged 12-15 found working in supplier factory",
                        "source_type": "journalism",
                        "source": "Reuters Investigation 2023",
                        "source_url": "https://www.reuters.com/investigates/child-labor/",
                        "image_url": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop",
                        "human_impact": "Minors denied education, working dangerous conditions",
                        "severity": 5,
                        "certainty": 90
                    },
                    {
                        "claim": "Aggressive Trademark Bullying against Small Businesses",
                        "source_type": "court_record",
                        "source": "ABC News Report 2023",
                        "source_url": "https://www.abc.net.au/news/2023-01-01/trademark-bullying",
                        "image_url": "https://images.unsplash.com/photo-1589216532372-1c2a11f90e48?q=80&w=2070&auto=format&fit=crop",
                        "human_impact": "40-year family business forced to close after $2.5M lawsuit",
                        "severity": 4,
                        "certainty": 100
                    }
                ],
                
                "key_evidence_bullets": [
                    "🚫 DEAL BREAKER: Child labor documented in supply chain (Reuters 2023)",
                    "Trademarked cultural term and sued original Australian creators",
                    "Tannery workers exposed to carcinogenic chemicals",
                    "$2.5M lawsuit forced 40-year family business to close"
                ],
                "controversies": ["Child labor in supply chain", "Cultural trademark appropriation", "Lawsuits against original creators"],
                "reddit_concerns": ["People upset about cultural appropriation", "Support for authentic alternatives", "Supply chain labor concerns"],
                "unverified_leads": ["Allegations of wage theft at distribution centers"],
                "learn_more_document_outline": ["The Trademark Controversy", "Child Labor Investigation", "Impact on Original Creators"]
            })
        
        if "UX writer" in system_prompt or "consumer summaries" in system_prompt:
            return json.dumps({
                "card_label": "Ethically Complex",
                "card_body": "While environmentally strong, this company faces serious labor allegations."
            })

        return "{}"

    def analyze_ethics(self, company_name: str, context_docs: List[Dict]) -> Dict[str, Any]:
        """
        Step 1: Analyze context and produce the Ethics Assessment JSON.
        
        EFFICIENCY OPTIMIZATIONS:
        - Smart context compression (reduces tokens by ~40%)
        - Response caching (24-hour TTL)
        - Automatic model fallback on rate limits
        """
        # EFFICIENCY: Check cache first
        context_hash = get_context_hash(context_docs)
        cache_key = get_cache_key(company_name, context_hash, "ethics")
        
        cached = load_cached_response(cache_key)
        if cached:
            logger.info(f"Using cached ethics analysis for {company_name}")
            return cached
        
        # EFFICIENCY: Smart context compression
        truncated_docs = compress_context(context_docs, max_chars=25000)
        context_json = json.dumps(truncated_docs, indent=2)
        
        logger.info(f"Analyzing {company_name} with {len(truncated_docs)} docs ({len(context_json)} chars)")
        
        user_prompt = ETHICS_SUMMARY_USER.format(
            company_name=company_name,
            context_json=context_json
        )
        
        response_str = self._call_provider(ETHICS_SUMMARY_SYSTEM, user_prompt)
        
        try:
            result = json.loads(response_str)
            # EFFICIENCY: Cache successful response
            save_cached_response(cache_key, result)
            return result
        except json.JSONDecodeError:
            # Try to extract JSON from response (LLM may include extra text)
            logger.warning("Direct JSON parse failed, attempting extraction...")
            import re
            # Find JSON object pattern
            json_match = re.search(r'\{[\s\S]*\}', response_str)
            if json_match:
                try:
                    extracted = json_match.group()
                    result = json.loads(extracted)
                    logger.info("Successfully extracted JSON from response")
                    return result
                except json.JSONDecodeError:
                    pass
            logger.error("Failed to decode LLM response as JSON")
            logger.error(f"Response preview: {response_str[:500]}...")
            return {}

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
