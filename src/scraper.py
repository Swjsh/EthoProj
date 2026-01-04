"""
Evidence-Based Ethics Scraper - Reordered Priority

NEW PRIORITY ORDER:
1. WEB SCRAPE - General web search for company ethics, controversies, news
2. REDDIT VALIDATION - Community discussions to discover leads and concerns
3. GOVERNMENT SOURCES - Official .gov records for verification

Philosophy: Cast a wide net first, then verify with authoritative sources.
"""

import logging
import time
import random
from typing import List, Dict, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed
import trafilatura
import requests

logger = logging.getLogger(__name__)

# ═══════════════════════════════════════════════════════════════════════════
# MEMORY OPTIMIZATION: Persistent session for connection pooling
# ═══════════════════════════════════════════════════════════════════════════
_session = None

def get_session() -> requests.Session:
    """Get or create a persistent requests session for connection reuse."""
    global _session
    if _session is None:
        _session = requests.Session()
        _session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        })
        # Connection pooling settings
        adapter = requests.adapters.HTTPAdapter(
            pool_connections=10,
            pool_maxsize=20,
            max_retries=3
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
        except (OSError, IOError) as e:
            logger.debug(f"Error closing session: {e}")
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

# ═══════════════════════════════════════════════════════════════════════════
# JOURNALISM SOURCE MAPPING (matches frontend JournalismSourceModal.tsx)
# ═══════════════════════════════════════════════════════════════════════════
JOURNALISM_SOURCE_MAP = {
    # Independent Investigative
    'propublica': 'propublica.org',
    'intercept': 'theintercept.com',
    'reveal': 'revealnews.org',
    'icij': 'icij.org',
    'guardian_investigates': 'theguardian.com',
    # News - National
    'ap': 'apnews.com',
    'reuters': 'reuters.com',
    'npr': 'npr.org',
    'bbc': 'bbc.com',
    'nytimes': 'nytimes.com',
    'washpost': 'washingtonpost.com',
    'pbs': 'pbs.org',
    # News - Business
    'bloomberg': 'bloomberg.com',
    'wsj': 'wsj.com',
    'cnbc': 'cnbc.com',
    'forbes': 'forbes.com',
}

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


def search_company(company_name: str, max_results: int = 25, fast_mode: bool = True, enabled_phases: List[str] = None, journalism_sources: List[str] = None) -> List[Dict[str, str]]:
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
        # TARGETED QUERIES (User Requested)
        f'"{company_name}" political donations lobbying',
        f'"{company_name}" Trump donations',
        f'"{company_name}" PAC contributions',
        f'"{company_name}" environmental violations EPA fine',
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
    # Build journalism queries based on enabled sources
    # If journalism_sources is None or empty, use all sources
    enabled_journalism_domains = None
    if journalism_sources:
        if isinstance(journalism_sources, str):
            journalism_sources = [s.strip() for s in journalism_sources.split(',')]
        enabled_journalism_domains = [JOURNALISM_SOURCE_MAP[src] for src in journalism_sources if src in JOURNALISM_SOURCE_MAP]
        logger.info(f"Filtering journalism to sources: {enabled_journalism_domains}")
    
    # Define all possible journalism queries with their source domain
    all_journalism_queries = [
        ('propublica.org', f'site:propublica.org "{company_name}"'),
        ('theguardian.com', f'site:theguardian.com "{company_name}" ethics scandal'),
        ('apnews.com', f'site:apnews.com "{company_name}"'),
        ('reuters.com', f'site:reuters.com "{company_name}" lawsuit investigation'),
        ('npr.org', f'site:npr.org "{company_name}"'),
        ('bbc.com', f'site:bbc.com "{company_name}"'),
        ('nytimes.com', f'site:nytimes.com "{company_name}" ethics'),
        ('washingtonpost.com', f'site:washingtonpost.com "{company_name}" controversy'),
        ('theintercept.com', f'site:theintercept.com "{company_name}"'),
        ('revealnews.org', f'site:revealnews.org "{company_name}"'),
        ('icij.org', f'site:icij.org "{company_name}"'),
        ('bloomberg.com', f'site:bloomberg.com "{company_name}" ethics scandal'),
        ('wsj.com', f'site:wsj.com "{company_name}" ethics controversy'),
        ('cnbc.com', f'site:cnbc.com "{company_name}"'),
        ('forbes.com', f'site:forbes.com "{company_name}" ethical'),
        ('pbs.org', f'site:pbs.org "{company_name}"'),
    ]
    
    # Filter queries based on enabled sources
    if enabled_journalism_domains:
        journalism_queries = [q for (domain, q) in all_journalism_queries if domain in enabled_journalism_domains]
    else:
        journalism_queries = [q for (_, q) in all_journalism_queries]
    
    # Always include the generic investigative query
    journalism_queries.append(f'"{company_name}" investigation expose documentary')
    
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

    # ═══════════════════════════════════════════════════════════════════
    # PHASE 9: ENVIRONMENTAL IMPACT - Pollution, Sustainability, Greenwashing
    # ═══════════════════════════════════════════════════════════════════
    env_queries = [
        f'"{company_name}" environmental pollution toxic waste',
        f'"{company_name}" EPA violations fines settlements',
        f'"{company_name}" carbon footprint emissions report',
        f'"{company_name}" sustainability greenwashing criticism',
        f'"{company_name}" climate change impact lawsuit',
        f'site:epa.gov "{company_name}" violation',
        f'site:theguardian.com "{company_name}" environment',
    ]
    
    # Execute phases in NEW ORDER
    if fast_mode:
        # PERFORMANCE: Only run critical phases for speed
        all_phases = [
            (web_queries[:5], "web_search", 4),            
            (journalism_queries[:3], "journalism", 3),      
            (gov_queries[:3], "government", 3),             
        ]
        logger.info(f"FAST MODE ENABLED: Running only {len(all_phases)} critical search phases")
    else:
        all_phases = [
            (web_queries, "web_search", 6),            
            (reddit_queries, "reddit_community", 4),    
            (journalism_queries, "journalism", 6),      
            (gov_queries, "government", 6),             
            (influence_queries, "influence_lobbying", 4),
            (culture_queries, "workplace_culture", 4),   
            (sector_queries, "sector_benchmarking", 3),  
            (env_queries, "environmental_impact", 5),    
            # NEW TARGETED PHASES
            ([
                f'"{company_name}" CDP climate score water forest',
                f'"{company_name}" SBTi status science based targets',
                f'"{company_name}" B Corp certification score',
                f'"{company_name}" Just Capital ranking ethics',
                f'"{company_name}" KnowTheChain forced labor score',
                f'"{company_name}" S&P Global ESG score performance',
                f'site:wikirate.org "{company_name}"',
                f'site:climatetrace.org "{company_name}" emissions',
                f'site:goodjobsfirst.org "{company_name}" violation',
                f'site:opencorporates.com "{company_name}"',
                f'site:rankingdigitalrights.org "{company_name}"',
                f'site:asyousow.org "{company_name}"'
            ], "external_ratings", 6),
            ([
                f'"{company_name}" trademark bullying small business lawsuit',
                f'"{company_name}" cultural appropriation controversy heritage',
                f'"{company_name}" indigenous designs permission compensation',
                f'"{company_name}" intellectual property theft creator'
            ], "communities_culture", 4)
        ]
    
    # Filter phases if specified
    if enabled_phases:
        # Normalize enabled_phases to list of strings
        if isinstance(enabled_phases, str):
            enabled_phases = [p.strip() for p in enabled_phases.split(',')]
        
        all_phases = [p for p in all_phases if p[1] in enabled_phases]
        logger.info(f"Filtering search to phases: {enabled_phases}")

    
    results = []
    seen_urls = set()

    # ═══════════════════════════════════════════════════════════════════════════
    # MEMORY OPTIMIZATION: Parallel execution of search phases
    # ═══════════════════════════════════════════════════════════════════════════
    
    def process_phase(phase_data):
        """Execute a single search phase."""
        queries, phase_name, phase_limit = phase_data
        logger.info(f"=== PHASE STARTED: {phase_name.upper()} ===")
        phase_results = []
        local_seen_urls = set()
        
        # Create single DDGS instance for this phase
        try:
            ddgs = DDGS()
        except Exception as e:
            logger.error(f"Failed to create DDGS instance for phase {phase_name}: {e}")
            return []

        for query in queries:
            if len(phase_results) >= phase_limit:
                break

            logger.info(f"[{phase_name}] Searching: {query}")
            try:
                # Use cascading multi-backend search (Tavily -> Brave -> DuckDuckGo)
                from search_backends import cascading_search
                search_results = cascading_search(query, max_results=5)

                logger.info(f"[{phase_name}] Found {len(search_results)} results for {query[:30]}...")

                for r in search_results:
                    if len(phase_results) >= phase_limit:
                        break

                    # Unified format from search_backends.py
                    url = r.get('url', '')
                    title = r.get('title', '')
                    snippet = r.get('snippet', '')

                    if url and url not in local_seen_urls:
                        local_seen_urls.add(url)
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
                logger.warning(f"Search failed: {query} - {e}")

            time.sleep(random.uniform(0.1, 0.3))
            
        logger.info(f"=== PHASE DONE: {phase_name.upper()} ({len(phase_results)} results) ===")
        return phase_results

    # Run phases in parallel
    results = []
    seen_urls = set()
    
    # Use ThreadPoolExecutor to run phases concurrently
    # Max workers = number of phases to ensure max parallelism
    with ThreadPoolExecutor(max_workers=len(all_phases)) as executor:
        future_to_phase = {executor.submit(process_phase, phase): phase for phase in all_phases}
        
        for future in as_completed(future_to_phase):
            phase_data = future_to_phase[future]
            phase_name = phase_data[1]
            try:
                phase_res = future.result()
                
                # Merge results, checking global duplicates
                for r in phase_res:
                    if r['url'] not in seen_urls:
                        seen_urls.add(r['url'])
                        results.append(r)
                        
            except Exception as e:
                logger.error(f"Phase {phase_name} generated an exception: {e}")

    # Log summary
    logger.info(f"Total results: {len(results)}")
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


def fetch_full_content(url: str, timeout: int = 15) -> Optional[str]:
    """
    Fetch and extract main content from a URL using trafilatura.
    Uses persistent session for connection pooling.
    """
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
        except (AttributeError, TypeError) as e:
            logger.warning(f"Extraction error: {e}")
            
        return None
        
    except Exception as e:
        logger.warning(f"Failed to fetch {url}: {e}")
        return None


def scrape_context(company_name: str, limit: int = 20, fast_mode: bool = True, enabled_phases: List[str] = None, journalism_sources: List[str] = None) -> List[Dict]:
    """
    Main entry point: Search for company, fetch content, return structured context.
    """
    logger.info(f"Starting scrape for: {company_name} (Fast Mode: {fast_mode})")
    
    # Phase 1: Search
    search_results = search_company(company_name, max_results=limit, fast_mode=fast_mode, enabled_phases=enabled_phases, journalism_sources=journalism_sources)
    
    if not search_results:
        logger.warning(f"No search results found for {company_name}")
        return []
    
    # Phase 2: Fetch full content for each result (PARALLEL)
    context_docs = []
    
    def fetch_and_process(result):
        """Fetch and process a single URL (for parallel execution)."""
        url = result['url']
        
        # PERFORMANCE: Skip full content fetch in fast mode, use snippet instead
        if fast_mode:
            logger.debug(f"Fast mode: Skipping full fetch for {url}")
            return {
                'url': url,
                'title': result.get('title', ''),
                'date': '',
                'site_name': url.split('/')[2] if '/' in url else url,
                'source_type': get_source_type(url),
                'credibility_tier': result.get('tier', 6),
                'snippet': result.get('snippet', ''),
                'full_text': result.get('snippet', ''), # Use snippet as full text
                'image_url': None,
                'is_verified_source': result.get('tier', 6) <= 2,
                'search_query': result.get('query', ''),
                'search_phase': result.get('phase', '')
            }

        logger.info(f"Fetching content from: {url}")
        
        try:
            fetched_data = fetch_full_content(url)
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
        except Exception as e:
            logger.error(f"Error fetching {url}: {e}")
            # Return minimal doc on error
            return {
                'url': url,
                'title': result.get('title', ''),
                'date': '',
                'site_name': url.split('/')[2] if '/' in url else url,
                'source_type': 'unknown',
                'credibility_tier': result.get('tier', 6),
                'snippet': result.get('snippet', ''),
                'full_text': result.get('snippet', ''),
                'image_url': None,
                'is_verified_source': False,
                'search_query': result.get('query', ''),
                'search_phase': result.get('phase', '')
            }
    
    # Fetch URLs in parallel (max 10 concurrent workers for faster fetching)
    with ThreadPoolExecutor(max_workers=10) as executor:
        # Submit all fetch tasks
        future_to_result = {executor.submit(fetch_and_process, result): result for result in search_results}
        
        # Collect results as they complete
        for future in as_completed(future_to_result):
            try:
                doc = future.result(timeout=10)  # 10s timeout per URL
                if doc:
                    context_docs.append(doc)
            except Exception as e:
                result = future_to_result[future]
                logger.error(f"Failed to fetch {result['url']}: {e}")
    
    # Sort by credibility tier (but keep phase diversity)
    context_docs.sort(key=lambda x: x['credibility_tier'])
    
    logger.info(f"Scraped {len(context_docs)} documents for {company_name}")
    return context_docs
