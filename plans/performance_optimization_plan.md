# EthoScan Search-Driven Report Generation System
## Performance Optimization Strategy

**Document Version:** 1.0  
**Date:** January 4, 2026  
**Status:** Ready for Review

---

## Executive Summary

The EthoScan search-driven report generation system is experiencing excessive latency due to multiple sequential operations in the analysis pipeline. This document outlines a comprehensive technical strategy to reduce execution time from the current ~60-180 seconds to a target of ~15-30 seconds for cache misses, and <2 seconds for cache hits.

### Key Metrics to Address

| Metric | Current | Target | Improvement |
|--------|---------|--------|-------------|
| Cache Hit Response | ~2-5s | <1s | 80% faster |
| Cache Miss Analysis | 60-180s | 15-30s | 75% faster |
| Frontend First Paint | ~3s | <1s | 70% faster |
| Perceived Load Time | 60s+ | 5-10s | 90% better UX |

---

## Current Architecture Analysis

### System Flow Diagram

```mermaid
graph TD
    A[User Search] --> B[Frontend - Next.js]
    B --> C[API Route - Validation]
    C --> D[Python Subprocess]
    D --> E[Multi-Phase Scraping]
    E --> F[Context Aggregation]
    F --> G[LLM Analysis - Groq]
    G --> H[Claim Verification]
    H --> I[Report Generation]
    I --> J[Firestore Cache]
    J --> K[Response to Frontend]
    
    style E fill:#ff6b6b,stroke:#fff,stroke-width:2px
    style G fill:#ff6b6b,stroke:#fff,stroke-width:2px
    style D fill:#ffa726,stroke:#fff,stroke-width:2px
```

### Identified Bottlenecks

1. **Search Phase (8 sequential phases)**: ~20-40 seconds
   - File: [`functions/src/scraper.py`](../functions/src/scraper.py:110)
   - Each phase executes ~4-8 queries sequentially
   - Rate limiting delays: 0.3-0.8s per query

2. **Content Scraping**: ~15-30 seconds
   - File: [`functions/src/scraper.py`](../functions/src/scraper.py:370)
   - 15-second timeout per URL
   - 8-worker thread pool (underutilized)

3. **LLM API Calls**: ~10-20 seconds
   - File: [`functions/src/llm_service.py`](../functions/src/llm_service.py:537)
   - 3 separate API calls: ethics analysis, card copy, report
   - Rate limiting wait times

4. **Database Queries**: ~1-3 seconds
   - File: [`firestore.indexes.json`](../firestore.indexes.json:49)
   - No composite indexes defined
   - Full collection scans

5. **Frontend Rendering**: ~2-4 seconds
   - File: [`frontend/app/company/[name]/page.tsx`](../frontend/app/company/[name]/page.tsx:1)
   - Heavy 3D Spline scene
   - No code splitting
   - Monolithic 1000+ line component

---

## Phase 1: Database Query Optimization & Indexing

### 1.1 Firestore Composite Indexes

Add the following indexes to [`firestore.indexes.json`](../firestore.indexes.json):

```json
{
  "indexes": [
    {
      "collectionGroup": "companies",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "sector", "order": "ASCENDING" },
        { "fieldPath": "overall_score", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "companies",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "last_updated", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "analysisCache",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "company_id", "order": "ASCENDING" },
        { "fieldPath": "timestamp", "order": "DESCENDING" }
      ]
    }
  ],
  "fieldOverrides": [
    {
      "collectionGroup": "companies",
      "fieldPath": "report_markdown",
      "indexes": []
    },
    {
      "collectionGroup": "companies",
      "fieldPath": "sources",
      "indexes": []
    }
  ]
}
```

### 1.2 Query Optimization Patterns

```typescript
// Current: Full document fetch
const doc = await getDoc(doc(db, 'companies', companyId));

// Optimized: Select only needed fields
const doc = await getDoc(doc(db, 'companies', companyId), {
  fieldMask: ['overall_score', 'ethics_breakdown', 'headline_verdict', 'sector']
});
```

### 1.3 Pagination for Large Results

```typescript
// Implement cursor-based pagination
const query = collection(db, 'companies')
  .orderBy('last_updated', 'desc')
  .startAfter(lastDoc)
  .limit(20);
```

---

## Phase 2: Multi-tier Caching Implementation

### 2.1 Cache Architecture

```mermaid
graph LR
    A[Request] --> B{L1: In-Memory}
    B -->|Hit| C[Return]
    B -->|Miss| D{L2: File Cache}
    D -->|Hit| C
    D -->|Miss| E{L3: Firestore}
    E -->|Hit| C
    E -->|Miss| F[Generate Analysis]
    F --> G[Write to All Layers]
    G --> C
```

### 2.2 In-Memory Cache Layer - Python

Add to [`functions/src/cache_manager.py`](../functions/src/cache_manager.py):

```python
from functools import lru_cache
from cachetools import TTLCache
import threading

class MultiTierCacheManager:
    """
    Three-tier caching: Memory -> File -> Firestore
    """
    
    def __init__(self, memory_max_size: int = 100, memory_ttl: int = 3600):
        # L1: In-memory cache with 1-hour TTL
        self._memory_cache = TTLCache(maxsize=memory_max_size, ttl=memory_ttl)
        self._lock = threading.Lock()
        
        # L2: File-based cache (existing)
        self._file_cache = CacheManager(cache_dir="cache", ttl_days=30)
        
        # L3: Firestore (existing implementation)
        self._firestore = None  # Lazy initialized
    
    def get(self, company_name: str) -> Optional[Dict]:
        """Cascade through cache layers."""
        key = self._normalize_key(company_name)
        
        # L1: Check memory
        with self._lock:
            if key in self._memory_cache:
                return self._memory_cache[key]
        
        # L2: Check file cache
        file_result = self._file_cache.get(company_name)
        if file_result:
            self._memory_cache[key] = file_result
            return file_result
        
        # L3: Check Firestore
        firestore_result = self._get_from_firestore(company_name)
        if firestore_result:
            self._file_cache.save(company_name, firestore_result)
            self._memory_cache[key] = firestore_result
            return firestore_result
        
        return None
    
    def save(self, company_name: str, data: Dict):
        """Write to all cache layers."""
        key = self._normalize_key(company_name)
        
        # Write to all layers
        self._memory_cache[key] = data
        self._file_cache.save(company_name, data)
        self._save_to_firestore(company_name, data)
```

### 2.3 Frontend Cache with SWR Pattern

```typescript
// Add to frontend/lib/cache.ts
import useSWR from 'swr';

export function useCompanyData(companyId: string) {
  return useSWR(
    `/api/company/${companyId}/summary`,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 60000, // 1 minute
      fallbackData: getCachedData(companyId),
      onSuccess: (data) => setCachedData(companyId, data)
    }
  );
}
```

### 2.4 Stale-While-Revalidate Pattern

```python
def get_with_swr(self, company_name: str, max_stale_hours: int = 24) -> Tuple[Dict, bool]:
    """
    Returns cached data immediately, marks for background refresh if stale.
    
    Returns: (data, needs_refresh)
    """
    cached = self.get(company_name)
    
    if not cached:
        return None, True
    
    cache_age = time.time() - cached.get('_cache_timestamp', 0)
    is_stale = cache_age > (max_stale_hours * 3600)
    
    return cached, is_stale
```

---

## Phase 3: Asynchronous Processing Architecture

### 3.1 Background Job Queue

```mermaid
graph TD
    A[User Request] --> B[API Handler]
    B --> C{Cache Hit?}
    C -->|Yes| D[Return Cached Data]
    C -->|No| E[Queue Background Job]
    E --> F[Return Placeholder + Job ID]
    F --> G[SSE Connection]
    
    H[Background Worker] --> I[Process Analysis]
    I --> J[Update Firestore]
    J --> K[Notify via SSE]
    K --> G
```

### 3.2 Cloud Tasks Integration

```python
# functions/src/task_queue.py
from google.cloud import tasks_v2
import json

def queue_analysis_job(company_name: str, priority: str = 'normal') -> str:
    """Queue a company analysis as a background task."""
    client = tasks_v2.CloudTasksClient()
    
    task = {
        'http_request': {
            'http_method': 'POST',
            'url': f'{FUNCTION_URL}/analyze_background',
            'headers': {'Content-Type': 'application/json'},
            'body': json.dumps({
                'company_name': company_name,
                'priority': priority
            }).encode()
        }
    }
    
    parent = client.queue_path(PROJECT_ID, LOCATION, 'analysis-queue')
    response = client.create_task(parent=parent, task=task)
    
    return response.name.split('/')[-1]  # Return task ID
```

### 3.3 SSE Streaming Implementation

Update [`frontend/app_backup_20251228_185717/api/company/[id]/analyze/route.ts`](../frontend/app_backup_20251228_185717/api/company/[id]/analyze/route.ts):

```typescript
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // Create readable stream for SSE
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      
      const sendEvent = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      
      // Initial status
      sendEvent('status', { phase: 'starting', progress: 0 });
      
      // Progress callback for Python process
      const onProgress = (phase: string, progress: number, partialData?: unknown) => {
        sendEvent('progress', { phase, progress, data: partialData });
      };
      
      try {
        // Run analysis with progress callbacks
        const result = await runAnalysis(id, onProgress);
        sendEvent('complete', result);
      } catch (error) {
        sendEvent('error', { message: error.message });
      } finally {
        controller.close();
      }
    }
  });
  
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    }
  });
}
```

---

## Phase 4: Search Pipeline Optimization

### 4.1 Parallel Search Phases

Update [`functions/src/scraper.py`](../functions/src/scraper.py:229):

```python
import asyncio
from concurrent.futures import ThreadPoolExecutor, as_completed

async def parallel_search_company(company_name: str, max_results: int = 25) -> List[Dict]:
    """
    Execute all search phases in parallel instead of sequential.
    """
    all_phases = [
        (web_queries, "web_search", 6),
        (reddit_queries, "reddit_community", 4),
        (journalism_queries, "journalism", 6),
        (gov_queries, "government", 6),
        (influence_queries, "influence_lobbying", 4),
        (culture_queries, "workplace_culture", 4),
        (sector_queries, "sector_benchmarking", 3),
    ]
    
    results = []
    seen_urls = set()
    
    # Execute phases in parallel
    with ThreadPoolExecutor(max_workers=7) as executor:
        futures = {
            executor.submit(execute_phase, queries, phase_name, limit, company_name): phase_name
            for queries, phase_name, limit in all_phases
        }
        
        for future in as_completed(futures):
            phase_name = futures[future]
            try:
                phase_results = future.result()
                for r in phase_results:
                    if r['url'] not in seen_urls:
                        seen_urls.add(r['url'])
                        results.append(r)
            except Exception as e:
                logger.warning(f"Phase {phase_name} failed: {e}")
    
    return results[:max_results]

def execute_phase(queries: List[str], phase_name: str, limit: int, company_name: str) -> List[Dict]:
    """Execute a single search phase."""
    results = []
    ddgs = DDGS()
    
    for query in queries:
        if len(results) >= limit:
            break
        
        try:
            search_results = cascading_search(query.format(company_name=company_name), max_results=5)
            results.extend(search_results)
        except Exception as e:
            logger.warning(f"Query failed: {query[:50]}... - {e}")
        
        time.sleep(random.uniform(0.1, 0.3))  # Reduced delay
    
    return results[:limit]
```

### 4.2 Early Termination Strategy

```python
class AdaptiveSearcher:
    """Stop searching when sufficient high-quality results found."""
    
    def __init__(self, min_tier1_sources: int = 2, min_total_sources: int = 10):
        self.min_tier1 = min_tier1_sources
        self.min_total = min_total_sources
        self.tier1_count = 0
        self.total_count = 0
    
    def should_continue(self) -> bool:
        """Check if we have enough evidence to proceed."""
        if self.tier1_count >= self.min_tier1 and self.total_count >= self.min_total:
            return False
        return True
    
    def add_result(self, result: Dict):
        self.total_count += 1
        if result.get('tier', 6) <= 2:
            self.tier1_count += 1
```

### 4.3 Connection Pooling Optimization

Update [`functions/src/scraper.py`](../functions/src/scraper.py:29):

```python
def get_session() -> requests.Session:
    """Get or create an optimized persistent session."""
    global _session
    if _session is None:
        _session = requests.Session()
        _session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive'
        })
        
        # Optimized connection pooling
        adapter = requests.adapters.HTTPAdapter(
            pool_connections=20,  # Increased from 10
            pool_maxsize=50,      # Increased from 20
            max_retries=requests.adapters.Retry(
                total=3,
                backoff_factor=0.3,
                status_forcelist=[500, 502, 503, 504]
            )
        )
        _session.mount('http://', adapter)
        _session.mount('https://', adapter)
    return _session
```

---

## Phase 5: LLM API Call Optimization

### 5.1 Consolidated LLM Request

Update [`functions/src/llm_service.py`](../functions/src/llm_service.py:537):

```python
def analyze_all(self, company_name: str, context_docs: List[Dict]) -> Dict:
    """
    OPTIMIZED: Single API call for all analysis instead of 3 separate calls.
    """
    # Check cache first
    context_hash = get_context_hash(context_docs)
    cache_key = get_cache_key(company_name, context_hash, "full_analysis")
    
    cached = load_cached_response(cache_key)
    if cached:
        return cached
    
    # Compress context
    truncated_docs = compress_context(context_docs, max_chars=20000)
    context_json = json.dumps(truncated_docs, indent=2)
    
    # Combined prompt for all outputs
    combined_prompt = COMBINED_ANALYSIS_PROMPT.format(
        company_name=company_name,
        context_json=context_json
    )
    
    response = self._call_provider(COMBINED_SYSTEM_PROMPT, combined_prompt)
    
    try:
        result = json.loads(response)
        # Result contains: ethics_assessment, card_copy, report_summary
        save_cached_response(cache_key, result)
        return result
    except json.JSONDecodeError:
        # Fallback to separate calls if JSON parse fails
        return self._fallback_separate_calls(company_name, context_docs)
```

### 5.2 Combined Prompt Template

Add to [`functions/src/prompts.py`](../functions/src/prompts.py):

```python
COMBINED_SYSTEM_PROMPT = """You are an expert corporate ethics analyst. Analyze the provided context and return a comprehensive JSON response containing:
1. Full ethics assessment with scores
2. Consumer-friendly card copy
3. Executive summary for the report

Return ONLY valid JSON matching the specified schema."""

COMBINED_ANALYSIS_PROMPT = """
Analyze {company_name} based on this evidence:

{context_json}

Return JSON with this exact structure:
{{
  "ethics_assessment": {{
    "company_name": "{company_name}",
    "overall_score": <0-100>,
    "overall_ethics_rating": "<Positive|Mostly Positive|Mixed|Mostly Negative|Negative>",
    "ethics_breakdown": {{ ... }},
    "key_evidence": [ ... ],
    "consumer_recommendation": {{ ... }}
  }},
  "card_copy": {{
    "card_label": "<short ethical label>",
    "card_body": "<2-sentence consumer summary>"
  }},
  "report_highlights": {{
    "headline": "<compelling one-line summary>",
    "key_points": ["<point1>", "<point2>", "<point3>"]
  }}
}}
"""
```

### 5.3 Response Streaming for LLM

```python
def analyze_ethics_streaming(self, company_name: str, context_docs: List[Dict], callback: Callable):
    """Stream partial responses for faster perceived performance."""
    
    truncated_docs = compress_context(context_docs, max_chars=20000)
    context_json = json.dumps(truncated_docs, indent=2)
    
    # Use streaming API
    stream = self.groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": ETHICS_SUMMARY_SYSTEM},
            {"role": "user", "content": ETHICS_SUMMARY_USER.format(
                company_name=company_name,
                context_json=context_json
            )}
        ],
        temperature=0.7,
        max_tokens=4096,
        stream=True
    )
    
    full_response = ""
    for chunk in stream:
        if chunk.choices[0].delta.content:
            content = chunk.choices[0].delta.content
            full_response += content
            callback(content)
    
    return json.loads(full_response)
```

---

## Phase 6: Frontend Performance Improvements

### 6.1 Component Code Splitting

Refactor [`frontend/app/company/[name]/page.tsx`](../frontend/app/company/[name]/page.tsx) into smaller modules:

```typescript
// frontend/app/company/[name]/page.tsx - Refactored
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Lazy load heavy components
const HeroParticle = dynamic(() => import('@/components/visuals/HeroParticle'), {
  loading: () => <div className="fixed inset-0 bg-slate-950" />,
  ssr: false
});

const ExternalRatingsSection = dynamic(
  () => import('./components/ExternalRatingsSection'),
  { loading: () => <RatingsSkeleton /> }
);

const RiskAssessmentSection = dynamic(
  () => import('./components/RiskAssessmentSection'),
  { loading: () => <RiskSkeleton /> }
);

const IntelligencePillars = dynamic(
  () => import('./components/IntelligencePillars'),
  { loading: () => <PillarsSkeleton /> }
);

export default function CompanyPage() {
  // ... minimal synchronous code ...
  
  return (
    <div className="min-h-screen bg-slate-950">
      <Suspense fallback={<HeaderSkeleton />}>
        <CompanyHeader data={data} />
      </Suspense>
      
      <main>
        <Suspense fallback={<DashboardSkeleton />}>
          <ExecutiveDashboard data={data} />
        </Suspense>
        
        <Suspense fallback={<PillarsSkeleton />}>
          <IntelligencePillars data={data} />
        </Suspense>
        
        <Suspense fallback={<RatingsSkeleton />}>
          <ExternalRatingsSection data={data} />
        </Suspense>
      </main>
    </div>
  );
}
```

### 6.2 React Memoization

```typescript
// Memoize expensive computations
const categoryData = useMemo(() => {
  if (!data?.ethics_breakdown) return [];
  
  return Object.entries(data.ethics_breakdown).map(([apiKey, breakdown]) => {
    const catKey = categoryMapping[apiKey] || apiKey;
    const config = categoryConfig[catKey];
    return {
      key: catKey,
      config,
      score: breakdown.score || ratingToScore(breakdown.rating),
      rating: breakdown.rating,
      details: breakdown.one_liner || breakdown.verified_issues || ''
    };
  }).filter(item => item.config);
}, [data?.ethics_breakdown]);

// Memoize child components
const MemoizedPillarCard = React.memo(PillarCard, (prev, next) => 
  prev.data.score === next.data.score && prev.data.rating === next.data.rating
);
```

### 6.3 Image Optimization

```typescript
// Use Next.js Image component with optimization
import Image from 'next/image';

<Image
  src={item._displayImage}
  alt={item.claim}
  fill
  sizes="(max-width: 768px) 100vw, 50vw"
  className="object-cover transition-transform duration-1000 group-hover:scale-110"
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  priority={idx === 0}
  loading={idx === 0 ? 'eager' : 'lazy'}
/>
```

### 6.4 Skeleton UI States

```typescript
// frontend/components/skeletons/CompanySkeleton.tsx
export function DashboardSkeleton() {
  return (
    <div className="glass-card rounded-[2rem] border border-white/10 bg-slate-950/40 mb-10 animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 divide-y md:divide-x divide-white/5">
        {/* Consumer Verdict Skeleton */}
        <div className="col-span-2 p-8 flex items-start gap-6">
          <div className="w-12 h-12 rounded-full bg-slate-700" />
          <div className="flex-1">
            <div className="h-4 w-24 bg-slate-700 rounded mb-2" />
            <div className="h-8 w-48 bg-slate-700 rounded mb-3" />
            <div className="h-4 w-full bg-slate-700 rounded" />
          </div>
        </div>
        
        {/* Pillar Skeletons */}
        <div className="col-span-3 grid grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 flex flex-col items-center">
              <div className="h-3 w-12 bg-slate-700 rounded mb-4" />
              <div className="h-8 w-8 bg-slate-700 rounded mb-2" />
              <div className="h-3 w-16 bg-slate-700 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

### 6.5 Prefetching Strategy

```typescript
// Prefetch likely next actions
import { useRouter } from 'next/navigation';

useEffect(() => {
  // Prefetch full report page
  router.prefetch(`/company/${companyName}/report`);
  
  // Prefetch related companies (same sector)
  if (data?.sector) {
    relatedCompanies.forEach(company => {
      router.prefetch(`/company/${company}`);
    });
  }
}, [data?.sector, companyName]);
```

---

## Implementation Roadmap

### Phase 1: Quick Wins - Target: 1-2 Days
- [ ] Add Firestore composite indexes
- [ ] Implement in-memory Python cache with TTLCache
- [ ] Add React.memo to expensive components
- [ ] Implement skeleton loading states
- [ ] Reduce search timeout from 15s to 10s

### Phase 2: Core Optimizations - Target: 3-5 Days
- [ ] Parallelize search phases
- [ ] Consolidate LLM API calls
- [ ] Implement SSE streaming
- [ ] Add SWR pattern to frontend
- [ ] Increase ThreadPoolExecutor workers

### Phase 3: Advanced Architecture - Target: 1-2 Weeks
- [ ] Cloud Tasks background queue
- [ ] Pre-populate Fortune 500 cache
- [ ] CDN caching configuration
- [ ] Full connection pooling optimization
- [ ] Query result pagination

### Phase 4: Frontend Polish - Target: 3-5 Days
- [ ] Component code splitting
- [ ] Next.js Image optimization
- [ ] Bundle analysis and tree-shaking
- [ ] Prefetching implementation
- [ ] Performance monitoring setup

---

## Monitoring & Verification

### Key Performance Indicators

```typescript
// Add to frontend for monitoring
import { track } from '@vercel/analytics';

// Track analysis performance
const startTime = performance.now();
// ... analysis completes
const duration = performance.now() - startTime;

track('analysis_complete', {
  company: companyName,
  duration_ms: duration,
  cache_hit: data._cache_hit,
  source_count: data.sources?.length || 0
});
```

### Backend Logging

```python
# Add detailed performance logging
import time

class PerformanceTracker:
    def __init__(self, operation: str):
        self.operation = operation
        self.start = time.time()
        self.checkpoints = []
    
    def checkpoint(self, name: str):
        elapsed = time.time() - self.start
        self.checkpoints.append((name, elapsed))
        logger.info(f"[PERF] {self.operation} - {name}: {elapsed:.2f}s")
    
    def finish(self):
        total = time.time() - self.start
        logger.info(f"[PERF] {self.operation} completed in {total:.2f}s")
        return {
            'operation': self.operation,
            'total_seconds': total,
            'checkpoints': dict(self.checkpoints)
        }
```

---

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Cache invalidation complexity | Medium | Implement TTL + version-based invalidation |
| Parallel search rate limiting | High | Implement adaptive rate limiting per backend |
| LLM API cost increase | Medium | Monitor token usage, implement cost caps |
| Frontend bundle size increase | Low | Aggressive code splitting, tree-shaking |
| Firestore cold starts | Medium | Keep-warm functions, connection pooling |

---

## Success Criteria

1. **Cache Hit Response**: < 1 second (from 2-5s)
2. **Cache Miss Analysis**: < 30 seconds (from 60-180s)
3. **Frontend First Paint**: < 1 second (from 3s)
4. **Time to Interactive**: < 3 seconds (from 5s+)
5. **User Satisfaction**: Perceived immediate response

---

## Next Steps

1. Review and approve this optimization plan
2. Prioritize phases based on business needs
3. Set up performance monitoring baseline
4. Begin Phase 1 implementation
5. Measure impact after each phase

---

*Document prepared by: EthoScan Architecture Team*
*For questions: Review with engineering lead before implementation*
