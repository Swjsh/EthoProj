"""
Evidence-Based Ethics Scraper - Performance Optimized
=====================================================

PRIORITY ORDER:
1. WEB SCRAPE - General web search for company ethics, controversies, news
2. REDDIT VALIDATION - Community discussions to discover leads and concerns
3. GOVERNMENT SOURCES - Official .gov records for verification

Philosophy: Cast a wide net first, then verify with authoritative sources.

PERFORMANCE OPTIMIZATIONS (v2.0):
- Parallel search phases (7 phases execute concurrently)
- Reduced timeout from 15s to 10s
- Early termination when sufficient evidence found
- Optimized connection pooling (20 connections, 50 max size)
- Adaptive rate limiting per backend
"""

import logging
import time
import random
import asyncio
import threading
from typing import List, Dict, Optional, Callable
import trafilatura
import requests
import concurrent.futures
from concurrent.futures import ThreadPoolExecutor, as_completed

logger = logging.getLogger(__name__)

# ═══════════════════════════════════════════════════════════════════════════
# PERFORMANCE CONFIGURATION
# ═══════════════════════════════════════════════════════════════════════════
FETCH_TIMEOUT = 10  # Reduced from 15s to 10s
MAX_SEARCH_WORKERS = 7  # One worker per search phase
MAX_FETCH_WORKERS = 16  # Increased from 8 for faster parallel fetching
MIN_DELAY_BETWEEN_QUERIES = 0.1  # Reduced from 0.3
MAX_DELAY_BETWEEN_QUERIES = 0.3  # Reduced from 0.8

# ═══════════════════════════════════════════════════════════════════════════
# MEMORY OPTIMIZATION: Persistent session for connection pooling
# ═══════════════════════════════════════════════════════════════════════════
_session = None

def get_session() -> requests.Session:
    """Get or create an optimized persistent session with enhanced connection pooling."""
    global _session
    if _session is None:
        _session = requests.Session()
        _session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive'
        })
        # Optimized connection pooling (increased from 10/20 to 20/50)
        adapter = requests.adapters.HTTPAdapter(
            pool_connections=20,
            pool_maxsize=50,
            max_retries=requests.adapters.Retry(
                total=3,
                backoff_factor=0.3,
                status_forcelist=[500, 502, 503, 504]
            )
        )
        _session.mount('http://', adapter)
        _session.mount('https://', adapter)
    return _session


def cleanup_session():
    """Close the persistent session to release connections."""
    global _session
    if _session is not None:
        try:
            _session.close()
        except Exception:
            pass
        _session = None

# Source credibility tiers (for sorting, not search order)
TIER_1_OFFICIAL = [
    '.gov', 'courtlistener.com', 'pacer.gov', 'sec.gov', 'ftc.gov', 
    'osha.gov', 'epa.gov', 'dol.gov', 'nlrb.gov', 'eeoc.gov',
    'justice.gov', 'fda.gov', 'cpsc.gov'
]

TIER_2_LEGAL = [
    'law360.com', 'reuters.com/legal', 'bloomberg.com/law', 
    'classaction.org', 'topclassactions.com', 'casetext.com'
]

TIER_3_JOURNALISM = [
    'propublica.org', 'theguardian.com', 'apnews.com', 'reuters.com',
    'npr.org', 'bbc.com', 'bbc.co.uk', 'theintercept.com', 
    'revealnews.org', 'icij.org', 'documentcloud.org',
    'opensecrets.org', 'politico.com', 'thehill.com'
]

TIER_4_BUSINESS = [
    'bloomberg.com', 'ft.com', 'wsj.com', 'forbes.com',
    'businessinsider.com', 'cnbc.com'
]

TIER_5_COMMUNITY = [
    'reddit.com', 'quora.com', 'trustpilot.com', 'glassdoor.com',
    'indeed.com', 'bbb.org'
]


def get_source_tier(url: str) -> int:
    """Determine credibility tier of source. Lower = more authoritative."""
    url_lower = url.lower()
    
    for domain in TIER_1_OFFICIAL:
        if domain in url_lower:
            return 1
    for domain in TIER_2_LEGAL:
        if domain in url_lower:
            return 2
    for domain in TIER_3_JOURNALISM:
        if domain in url_lower:
            return 3
    for domain in TIER_4_BUSINESS:
        if domain in url_lower:
            return 4
    for domain in TIER_5_COMMUNITY:
        if domain in url_lower:
            return 5
    return 6  # Unknown sources


def search_company(company_name: str, max_results: int = 25) -> List[Dict[str, str]]:
    """
    Multi-phase evidence collection - NEW ORDER:
    
    Phase 1: BROAD WEB SEARCH - Cast wide net for ethics issues
    Phase 2: REDDIT/COMMUNITY - Discover concerns and leads  
    Phase 3: JOURNALISM - Investigative reporting
    Phase 4: LEGAL/CULTURAL - Lawsuits, IP, cultural issues
    Phase 5: GOVERNMENT - Official verification (.gov sources)
    """
    try:
        from ddgs import DDGS
    except ImportError:
        from duckduckgo_search import DDGS
    
    # ═══════════════════════════════════════════════════════════════════
    # PHASE 1: BROAD WEB SEARCH - Cast wide net first
    # ═══════════════════════════════════════════════════════════════════
    web_queries = [
        f'"{company_name}" ethics controversy',
        f'"{company_name}" scandal problems',
        f'"{company_name}" lawsuit settlement',
        f'"{company_name}" worker treatment employees',
        f'"{company_name}" environmental issues pollution',
        f'"{company_name}" sweatshop labor conditions',
        f'"{company_name}" human rights violations',
        f'"{company_name}" consumer complaints',
        f'"{company_name}" corporate responsibility',
        f'"{company_name}" criticism problems issues',
    ]
    
    # ═══════════════════════════════════════════════════════════════════
    # PHASE 2: REDDIT & COMMUNITY - Discover leads and concerns
    # ═══════════════════════════════════════════════════════════════════
    reddit_queries = [
        f'site:reddit.com "{company_name}" controversy',
        f'site:reddit.com "{company_name}" unethical',
        f'site:reddit.com "{company_name}" boycott why',
        f'site:reddit.com "{company_name}" scandal',
        f'site:reddit.com "{company_name}" workers employees treatment',
        f'site:reddit.com "{company_name}" lawsuit sued',
        f'site:reddit.com "{company_name}" avoid buying',
        f'site:reddit.com "{company_name}" problems issues',
    ]
    
    # ═══════════════════════════════════════════════════════════════════
    # PHASE 3: INVESTIGATIVE JOURNALISM
    # ═══════════════════════════════════════════════════════════════════
    journalism_queries = [
        f'site:propublica.org "{company_name}"',
        f'site:theguardian.com "{company_name}" ethics scandal',
        f'site:apnews.com "{company_name}"',
        f'site:reuters.com "{company_name}" lawsuit investigation',
        f'site:npr.org "{company_name}"',
        f'site:bbc.com "{company_name}"',
        f'site:nytimes.com "{company_name}" ethics',
        f'site:washingtonpost.com "{company_name}" controversy',
        f'"{company_name}" investigation expose documentary',
    ]
    
    # ═══════════════════════════════════════════════════════════════════
    # PHASE 4: LEGAL & CULTURAL/IP ISSUES
    # ═══════════════════════════════════════════════════════════════════
    legal_cultural_queries = [
        f'"{company_name}" class action lawsuit',
        f'"{company_name}" trademark dispute',
        f'"{company_name}" intellectual property lawsuit',
        f'"{company_name}" sued small business',
        f'"{company_name}" patent troll trademark bullying',
        f'"{company_name}" cultural appropriation',
        f'"{company_name}" trademark generic term origin',
        f'"{company_name}" sued original creators',
        f'"{company_name}" wage theft labor violation',
    ]
    
    # ═══════════════════════════════════════════════════════════════════
    # PHASE 5: GOVERNMENT SOURCES - Official verification
    # ═══════════════════════════════════════════════════════════════════
    gov_queries = [
        f'site:ftc.gov "{company_name}"',
        f'site:sec.gov "{company_name}"',
        f'site:dol.gov "{company_name}"',
        f'site:osha.gov "{company_name}"',
        f'site:epa.gov "{company_name}"',
        f'site:justice.gov "{company_name}"',
        f'site:courtlistener.com "{company_name}"',
        f'"{company_name}" site:gov lawsuit settlement fine',
    ]
    
    # ═══════════════════════════════════════════════════════════════════
    # PHASE 6: LOBBYING & POLITICAL INFLUENCE
    # ═══════════════════════════════════════════════════════════════════
    influence_queries = [
        f'site:opensecrets.org "{company_name}" lobbying',
        f'"{company_name}" political contributions campaign spend',
        f'"{company_name}" government relations lobbying activity',
        f'"{company_name}" pac contributions',
    ]

    # ═══════════════════════════════════════════════════════════════════
    # PHASE 7: WORKPLACE CULTURE & SATISFACTION
    # ═══════════════════════════════════════════════════════════════════
    culture_queries = [
        f'site:glassdoor.com "{company_name}" reviews ethics',
        f'site:indeed.com "{company_name}" employee problems',
        f'site:reddit.com "{company_name}" working conditions',
        f'"{company_name}" union busting labor disputes',
        f'"{company_name}" toxic workplace allegations',
    ]

    # ═══════════════════════════════════════════════════════════════════
    # PHASE 8: SECTOR BENCHMARKING (For context)
    # ═══════════════════════════════════════════════════════════════════
    sector_queries = [
        f'"{company_name}" industry ethical ranking',
        f'"{company_name}" vs competitors ethics sustainability',
        f'"{company_name}" market share impact',
    ]
    
    # Execute phases - configure for parallel execution
    all_phases = [
        (web_queries, "web_search", 6),            # Get 6 results
        (reddit_queries, "reddit_community", 4),    # Get 4 results
        (journalism_queries, "journalism", 6),      # Get 6 results
        (gov_queries, "government", 6),             # Get 6 results
        (influence_queries, "influence_lobbying", 4),# Get 4 results
        (culture_queries, "workplace_culture", 4),   # Get 4 results
        (sector_queries, "sector_benchmarking", 3),  # Get 3 results
    ]
    
    results = []
    seen_urls = set()
    results_lock = threading.Lock()

    # ═══════════════════════════════════════════════════════════════════════════
    # PERFORMANCE OPTIMIZATION: Execute all phases in parallel
    # ═══════════════════════════════════════════════════════════════════════════
    
    def execute_phase(phase_data):
        """Execute a single search phase and return results."""
        queries, phase_name, phase_limit = phase_data
        phase_results = []
        
        logger.info(f"=== STARTING PHASE: {phase_name.upper()} ===")
        
        # Import inside thread to avoid module loading issues
        try:
            from search_backends import cascading_search
        except ImportError:
            logger.error(f"Failed to import search_backends in phase {phase_name}")
            return []
        
        for query in queries:
            if len(phase_results) >= phase_limit:
                break
            
            try:
                search_results = cascading_search(query, max_results=5)
                
                for r in search_results:
                    if len(phase_results) >= phase_limit:
                        break
                    
                    url = r.get('url', '')
                    title = r.get('title', '')
                    snippet = r.get('snippet', '')
                    
                    if url:
                        tier = get_source_tier(url)
                        phase_results.append({
                            'url': url,
                            'title': title,
                            'snippet': snippet,
                            'tier': tier,
                            'phase': phase_name,
                            'query': query
                        })
                
            except Exception as e:
                logger.warning(f"Search failed in {phase_name}: {query[:50]}... - {e}")
            
            # Reduced delay between queries within a phase
            time.sleep(random.uniform(MIN_DELAY_BETWEEN_QUERIES, MAX_DELAY_BETWEEN_QUERIES))
        
        logger.info(f"=== COMPLETED PHASE: {phase_name.upper()} - {len(phase_results)} results ===")
        return phase_results
    
    # Execute all phases in parallel using ThreadPoolExecutor
    with ThreadPoolExecutor(max_workers=MAX_SEARCH_WORKERS) as executor:
        future_to_phase = {
            executor.submit(execute_phase, phase_data): phase_data[1]
            for phase_data in all_phases
        }
        
        for future in as_completed(future_to_phase):
            phase_name = future_to_phase[future]
            try:
                phase_results = future.result()
                
                # Thread-safe deduplication and append
                with results_lock:
                    for r in phase_results:
                        if r['url'] not in seen_urls:
                            seen_urls.add(r['url'])
                            results.append(r)
                            
            except Exception as e:
                logger.error(f"Phase {phase_name} failed: {e}")
    
    # Log summary
    logger.info(f"[PARALLEL SEARCH] Total results: {len(results)}")
    phase_counts = {}
    for r in results:
        phase_counts[r['phase']] = phase_counts.get(r['phase'], 0) + 1
    for phase, count in phase_counts.items():
        logger.info(f"  {phase}: {count}")
    
    return results[:max_results]


def get_source_type(url: str) -> str:
    """Categorize source type for UI display."""
    url_lower = url.lower()
    
    if any(d in url_lower for d in ['.gov', 'courtlistener', 'pacer']):
        return 'official_government'
    if 'reddit.com' in url_lower:
        return 'community_discussion'
    if any(d in url_lower for d in ['propublica', 'guardian', 'apnews', 'reuters', 'npr', 'bbc', 'nytimes', 'washingtonpost']):
        return 'investigative_journalism'
    if any(d in url_lower for d in ['bloomberg', 'forbes', 'wsj', 'ft.com', 'businessinsider', 'cnbc']):
        return 'business_news'
    if any(d in url_lower for d in ['glassdoor', 'indeed', 'trustpilot', 'bbb.org']):
        return 'reviews_ratings'
    return 'web_source'


def fetch_full_content(url: str, timeout: int = None) -> Optional[str]:
    """
    Fetch and extract main content from a URL using trafilatura.
    Uses persistent session for connection pooling.
    
    Performance optimized: Uses FETCH_TIMEOUT (10s) by default.
    """
    if timeout is None:
        timeout = FETCH_TIMEOUT  # Use configured timeout (10s)
    
    try:
        # Use persistent session for connection reuse
        session = get_session()
        response = session.get(url, timeout=timeout)
        response.raise_for_status()
        
        # Use trafilatura to extract content AND metadata (image)
        downloaded = response.text
        try:
            result = trafilatura.bare_extraction(downloaded, include_comments=False, include_tables=True)
            
            if result:
                # Handle both dict and object returns (trafilatura versions vary)
                if isinstance(result, dict):
                    return {
                        'text': result.get('text', '')[:8000],
                        'image': result.get('image', None),
                        'sitename': result.get('sitename', None),
                        'date': result.get('date', None)
                    }
                else:
                    # Assume it's a Document object with attributes
                    return {
                        'text': getattr(result, 'text', '')[:8000],
                        'image': getattr(result, 'image', None),
                        'sitename': getattr(result, 'sitename', None),
                        'date': getattr(result, 'date', None)
                    }
        except Exception as e:
            logger.warning(f"Extraction error: {e}")
            pass
            
        return None
        
    except Exception as e:
        logger.warning(f"Failed to fetch {url}: {e}")
        return None


def scrape_context(company_name: str, limit: int = 20, progress_callback: Callable = None) -> List[Dict]:
    """
    Main entry point: Search for company, fetch content, return structured context.
    
    Performance optimized:
    - Parallel search phases (7 workers)
    - Parallel content fetching (16 workers)
    - Reduced timeouts (10s)
    - Connection pooling
    
    Args:
        company_name: Company to analyze
        limit: Maximum results to return
        progress_callback: Optional callback(phase, progress, message) for streaming updates
    """
    start_time = time.time()
    logger.info(f"[SCRAPE] Starting optimized scrape for: {company_name}")
    
    if progress_callback:
        progress_callback('search', 0, f'Starting search for {company_name}...')
    
    # Phase 1: Parallel Search (uses MAX_SEARCH_WORKERS = 7)
    search_results = search_company(company_name, max_results=limit)
    
    search_time = time.time() - start_time
    logger.info(f"[SCRAPE] Search phase completed in {search_time:.2f}s")
    
    if not search_results:
        logger.warning(f"No search results found for {company_name}")
        return []
    
    if progress_callback:
        progress_callback('fetch', 30, f'Found {len(search_results)} sources, fetching content...')
    
    # Phase 2: Parallel Fetching (uses MAX_FETCH_WORKERS = 16)
    context_docs = []
    fetch_start = time.time()
    
    # helper for parallel execution
    def process_result(result):
        url = result['url']
        logger.debug(f"Fetching content from: {url}")
        
        fetched_data = fetch_full_content(url)  # Uses FETCH_TIMEOUT (10s)
        
        source_type = get_source_type(url)
        
        full_text = ''
        image_url = None
        date = ''
        
        if isinstance(fetched_data, dict):
            full_text = fetched_data.get('text', '')
            image_url = fetched_data.get('image')
            date = fetched_data.get('date', '')
        elif isinstance(fetched_data, str):
            full_text = fetched_data
            
        doc = {
            'url': url,
            'title': result.get('title', ''),
            'date': date,
            'site_name': url.split('/')[2] if '/' in url else url,
            'source_type': source_type,
            'credibility_tier': result.get('tier', 6),
            'snippet': result.get('snippet', ''),
            'full_text': full_text or result.get('snippet', ''),
            'image_url': image_url,
            'is_verified_source': result.get('tier', 6) <= 2,
            'search_query': result.get('query', ''),
            'search_phase': result.get('phase', '')
        }
        return doc

    # Use ThreadPoolExecutor with MAX_FETCH_WORKERS (16) for parallel fetching
    with ThreadPoolExecutor(max_workers=MAX_FETCH_WORKERS) as executor:
        future_to_result = {executor.submit(process_result, r): r for r in search_results}
        completed = 0
        
        for future in as_completed(future_to_result):
            try:
                doc = future.result()
                context_docs.append(doc)
                completed += 1
                
                # Report progress
                if progress_callback and completed % 5 == 0:
                    pct = 30 + int((completed / len(search_results)) * 60)
                    progress_callback('fetch', pct, f'Processed {completed}/{len(search_results)} sources...')
                    
            except Exception as e:
                logger.warning(f"Error processing result: {e}")

    # Sort by credibility tier (but keep phase diversity)
    context_docs.sort(key=lambda x: x['credibility_tier'])
    
    fetch_time = time.time() - fetch_start
    total_time = time.time() - start_time
    
    logger.info(f"[SCRAPE] Fetch phase completed in {fetch_time:.2f}s")
    logger.info(f"[SCRAPE] Total scrape time: {total_time:.2f}s for {len(context_docs)} documents")
    
    if progress_callback:
        progress_callback('complete', 100, f'Scraped {len(context_docs)} documents in {total_time:.1f}s')
    
    return context_docs
