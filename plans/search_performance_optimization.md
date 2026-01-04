# 🚀 EthoScan Search Performance Optimization Plan

**Date:** January 4, 2026  
**Priority:** CRITICAL  
**Problem:** Search/report loading takes too long, causing poor UX

---

## 📊 Root Cause Analysis

### Current Flow (SLOW - 60-120+ seconds)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant CloudFunction
    participant Scraper
    participant LLM
    participant Firestore
    
    User->>Frontend: Search company
    Frontend->>Firestore: Check cache
    Firestore-->>Frontend: Not found
    Frontend->>CloudFunction: POST /api/analyze
    Note over CloudFunction,LLM: BLOCKING - User waits
    CloudFunction->>Scraper: scrape_context
    Note over Scraper: 10 phases x 5-14 queries each
    Note over Scraper: 50+ network calls
    Scraper-->>CloudFunction: context docs
    CloudFunction->>LLM: analyze_ethics
    Note over LLM: API call 1
    LLM-->>CloudFunction: assessment
    CloudFunction->>LLM: generate_card_copy
    Note over LLM: API call 2
    LLM-->>CloudFunction: card
    CloudFunction->>LLM: generate_report
    Note over LLM: API call 3
    LLM-->>CloudFunction: report
    CloudFunction->>Firestore: Save all
    Firestore-->>Frontend: Snapshot update
    Frontend-->>User: Show report
```

### Bottlenecks Identified

| Component | File | Issue | Impact |
|-----------|------|-------|--------|
| Scraper | `src/scraper.py:297-327` | 10 search phases run even for simple queries | ~30-60 sec |
| DuckDuckGo | `src/scraper.py:360-400` | Sequential searches within phases | ~20-40 sec |
| Content Fetch | `src/scraper.py:513-581` | Full page content fetched for each result | ~15-30 sec |
| LLM Analysis | `src/llm_service.py:679-757` | Full context compression + API call | ~10-20 sec |
| Card + Report | `src/main.py:209-231` | Two additional LLM calls | ~15-25 sec |
| **Total** | | | **60-120+ sec** |

---

## 🎯 Optimization Strategy

### Phase 1: Immediate Fixes (Reduces to ~15-30 sec)

#### 1.1 Fast Mode Default - Reduce Search Phases
**File:** `src/scraper.py`

Currently runs 10 phases. For initial load, run only 3 critical phases:
- `web_search` - General ethics/controversy search
- `journalism` - Verified news sources
- `government` - Official records

```python
# In search_company(), add fast_mode parameter
def search_company(company_name: str, max_results: int = 25, 
                   fast_mode: bool = True, ...):
    if fast_mode:
        # Only run critical phases for speed
        all_phases = [
            (web_queries[:5], "web_search", 4),
            (journalism_queries[:3], "journalism", 3),
            (gov_queries[:3], "government", 3),
        ]
```

#### 1.2 Skip Full Content Fetch Initially
**File:** `src/scraper.py`

Use snippet from search results instead of fetching full page:

```python
def scrape_context(company_name: str, limit: int = 20, 
                   fetch_full_content: bool = False, ...):
    # If not fetching full content, use search snippets
    if not fetch_full_content:
        for result in search_results:
            doc = {
                'url': result['url'],
                'title': result['title'],
                'snippet': result['snippet'],  # Use snippet directly
                'full_text': result['snippet'],  # Skip fetch
                ...
            }
```

#### 1.3 Skip Card and Report Generation
**File:** `functions/main.py`

Return assessment immediately, generate extras in background:

```python
# Return assessment immediately without card/report
result_data = {
    "id": company_id,
    "company_name": company_name,
    "ethics_data": assessment,
    "card_display": None,  # Generate later
    "report_markdown": None,  # Generate later
    "sources": context_docs[:10],  # Limit sources
    "_needs_enrichment": True,  # Flag for background job
}
```

### Phase 2: Progressive Loading (~5 sec initial display)

#### 2.1 Return Template Immediately
**File:** `functions/main.py`

```python
@https_fn.on_request(...)
def analyze_company(request):
    company_name = request.get_json().get('company_name')
    company_id = company_name.lower().replace(" ", "-")
    
    # STEP 1: Return template IMMEDIATELY (< 1 second)
    template = generate_quick_template(company_name)
    template['_status'] = 'analyzing'
    
    # Save template to Firestore immediately
    if db:
        doc_ref = db.collection('companies').document(company_id)
        doc_ref.set(template)
    
    # STEP 2: Trigger background analysis (non-blocking)
    # Use Cloud Tasks or Pub/Sub for async processing
    trigger_background_analysis(company_id, company_name)
    
    return jsonify(template), 202  # 202 Accepted
```

#### 2.2 Background Analysis Worker
**New File:** `functions/worker.py`

```python
def background_analyze(company_id: str, company_name: str):
    """Runs in background, updates Firestore progressively."""
    doc_ref = db.collection('companies').document(company_id)
    
    # Phase 1: Quick scrape
    doc_ref.update({'_status': 'scraping', '_progress': 20})
    context = scrape_context(company_name, fast_mode=True)
    
    # Phase 2: LLM Analysis
    doc_ref.update({'_status': 'analyzing', '_progress': 50})
    assessment = llm.analyze_ethics(company_name, context)
    
    # Phase 3: Save partial result
    doc_ref.update({
        'ethics_data': assessment,
        '_status': 'complete',
        '_progress': 100
    })
```

### Phase 3: Architecture Improvements

#### 3.1 Pre-cache Popular Companies
Create a script to pre-analyze top 100 companies:

```python
# scripts/precache_companies.py
POPULAR_COMPANIES = [
    "Nike", "Apple", "Amazon", "Target", "Walmart",
    "Tesla", "Google", "Microsoft", "Meta", "Starbucks",
    # ... top 100
]

for company in POPULAR_COMPANIES:
    analyze_and_cache(company)
```

#### 3.2 Search Result Caching
**File:** `src/scraper.py`

Cache DuckDuckGo results for 24 hours:

```python
import hashlib
from cache_manager import CacheManager

SEARCH_CACHE = CacheManager(cache_dir="cache/search", ttl_days=1)

def search_company_cached(query: str):
    cache_key = hashlib.md5(query.encode()).hexdigest()
    
    cached = SEARCH_CACHE.get(cache_key)
    if cached:
        return cached
    
    results = ddgs.text(query, max_results=5)
    SEARCH_CACHE.save(cache_key, results)
    return results
```

---

## 📋 Implementation Checklist

### Quick Wins (Do Now - 30 min each)
- [ ] Add `fast_mode=True` default to `search_company()`
- [ ] Reduce default phases from 10 to 3 critical ones
- [ ] Skip `fetch_full_content()` for initial load
- [ ] Remove card_copy and report generation from main flow
- [ ] Add `--fast` flag to CLI as default

### Progressive Loading (1-2 hours)
- [ ] Create `generate_quick_template()` function
- [ ] Return 202 status with template immediately
- [ ] Add `_status` and `_progress` fields to Firestore docs
- [ ] Update frontend to show progress bar using `_progress`

### Background Processing (2-4 hours)
- [ ] Set up Cloud Tasks or Cloud Pub/Sub
- [ ] Create background worker function
- [ ] Implement progressive Firestore updates
- [ ] Add retry logic for failed analyses

### Caching Improvements (1-2 hours)
- [ ] Implement search result caching
- [ ] Pre-cache top 50 companies
- [ ] Add cache warming cron job

---

## 🎯 Expected Results

| Metric | Before | After Phase 1 | After Phase 2 |
|--------|--------|---------------|---------------|
| Initial Display | 60-120 sec | 15-30 sec | < 3 sec |
| Full Analysis | 60-120 sec | 30-45 sec | 30-45 sec (background) |
| Cached Load | < 1 sec | < 1 sec | < 1 sec |
| User Perceived Wait | 60-120 sec | 15-30 sec | 0 sec (template shown) |

---

## 🔧 Code Changes Summary

### File: `src/scraper.py`

```python
# Line ~133: Add fast_mode parameter
def search_company(company_name: str, max_results: int = 25, 
                   fast_mode: bool = True,
                   enabled_phases: List[str] = None, ...):
    
    # Line ~297: Conditional phase selection
    if fast_mode:
        all_phases = [
            (web_queries[:5], "web_search", 4),
            (journalism_queries[:3], "journalism", 3),
            (gov_queries[:3], "government", 3),
        ]
    else:
        # Full 10-phase analysis
        all_phases = [...]
```

### File: `functions/main.py`

```python
# Line ~40: Add immediate template response
@https_fn.on_request(...)
def analyze_company(request):
    # ... parse request
    
    # Return template immediately
    template = generate_quick_template(company_name)
    if db:
        doc_ref.set(template)
    
    # Async: trigger full analysis
    # ... Cloud Tasks enqueue
    
    return jsonify(template), 202
```

### File: `frontend/app/company/[name]/page.tsx`

```typescript
// Line ~180: Handle progressive status
onSnapshot(doc(db, 'companies', companyId), (docSnap) => {
    if (docSnap.exists()) {
        const docData = docSnap.data();
        
        if (docData._status === 'analyzing') {
            // Show progress bar
            setProgress(docData._progress || 0);
            setAnalyzing(true);
        } else {
            // Show full report
            setData(docData);
            setLoading(false);
            setAnalyzing(false);
        }
    }
});
```

---

## ⚡ Quick Start - Fastest Fix

To immediately improve performance, make these 3 changes:

1. **`src/scraper.py:297`** - Comment out phases 4-10 (keep only web, journalism, gov)
2. **`src/scraper.py:513`** - Skip `fetch_full_content()`, use snippets only
3. **`functions/main.py:95-98`** - Remove `generate_card_copy()` and `generate_report()` calls

This alone reduces load time from 60-120 sec to ~15-30 sec.
