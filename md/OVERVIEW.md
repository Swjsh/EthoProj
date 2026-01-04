# Project Overview: EthoScan - Company Ethics Explorer

## Current Status
**Phase:** Production-Ready with Security Hardening
**Last Updated:** January 3, 2026
**Workspace:** `C:\Users\jackw\Desktop\EthoScan`
**Security Audit:** ✅ PASSED (see SECURITY.md)
**TestSprite Scan:** 🔄 IN PROGRESS - 19 test cases executing (see TESTSPRITE_SCAN_RESULTS.md)

---

## Quick Start

```powershell
# Activate virtual environment
.\.venv\Scripts\Activate.ps1

# Run CLI analysis (mock mode - no API key needed)
python src/main.py "Patagonia" --provider mock

# Run with real LLM (requires GROQ_API_KEY in .env)
python src/main.py "Nike" --provider groq
```

---

## Environment Status (Verified Dec 28, 2025)

| Component | Status | Details |
|-----------|--------|---------|
| Python | ✅ Ready | 3.13.9 (venv) |
| Dependencies | ✅ Installed | 77 packages |
| Core Modules | ✅ Working | scraper, llm_service, verifier, prompts, security |
| Mock Provider | ✅ Functional | For testing without API keys |
| Frontend | ✅ Exists | Next.js app in `/frontend` |
| **Security** | ✅ **Hardened** | Input validation, rate limiting, secure logging |

---

## Security Features

| Feature | Implementation | Status |
|---------|---------------|--------|
| Input Sanitization | Whitelist regex, injection blocking | ✅ Active |
| Rate Limiting | Per-IP, per-minute/hour/day | ✅ Active |
| API Key Protection | Environment variables only, never in code | ✅ Active |
| Secure Logging | Automatic PII/key redaction | ✅ Active |
| Security Headers | CSP, X-Frame-Options, HSTS-ready | ✅ Active |
| Command Injection | shell=false, sanitized subprocess args | ✅ Mitigated |
| Path Traversal | Filename sanitization | ✅ Mitigated |

**Full documentation:** See `SECURITY.md` in project root.

---

## Architecture

```
EthoScan/
├── src/                    # Python backend
│   ├── main.py            # CLI entry point
│   ├── scraper.py         # Multi-phase web scraping
│   ├── llm_service.py     # LLM provider abstraction
│   ├── prompts.py         # Ethics analysis prompts
│   ├── verifier.py        # Claim verification system
│   ├── security.py        # Security utilities (NEW)
│   └── template_generator.py  # Fallback templates
├── frontend/              # Next.js frontend
│   ├── app/              # App router pages
│   │   ├── page.tsx      # Home/search
│   │   ├── company/[name]/ # Company results
│   │   └── api/          # API routes
│   └── package.json
├── logs/                  # Generated assessments
├── md/                    # Documentation
├── tests/                 # Unit tests
└── requirements.txt       # Python dependencies
```

---

## Modules

### 1. Scraping Service (`src/scraper.py`)
Multi-phase evidence collection system with source credibility tiers.

**Search Phases (in order):**
1. **Broad Web Search** - Cast wide net for ethics issues
2. **Reddit/Community** - Discover concerns and leads
3. **Investigative Journalism** - ProPublica, Guardian, Reuters, etc.
4. **Legal/Cultural** - Lawsuits, IP disputes, cultural issues
5. **Government Sources** - FTC, SEC, DOL, EPA, OSHA (.gov verification)

**Key Functions:**
- `search_company(name, max_results)` → List of search result dicts
- `fetch_full_content(url)` → Extracted article text (up to 8000 chars)
- `scrape_context(name, limit)` → Full context documents with metadata
- `get_source_tier(url)` → Credibility tier (1=gov, 2=wire, 3=major news, etc.)

**Source Credibility Tiers:**
| Tier | Type | Examples |
|------|------|----------|
| 1 | Government | ftc.gov, sec.gov, dol.gov |
| 2 | Wire Services | Reuters, AP News |
| 3 | Major News | NYT, BBC, Guardian |
| 4 | Trade/Specialty | Industry publications |
| 5 | Community | Reddit, forums |
| 6 | Other | Blogs, unknown sources |

### 2. LLM Service (`src/llm_service.py`)
Provider-agnostic LLM interface with structured output.

**Providers:**
- `mock` - Testing without API (returns template data)
- `anthropic` - Claude 3.5 Sonnet (recommended)
- `openai` - GPT-4 (supported)

**Methods:**
- `analyze_ethics(company, context)` → Structured JSON assessment
- `generate_card_copy(assessment)` → UI card text
- `generate_report(company, assessment, context)` → Markdown report

### 3. Verifier (`src/verifier.py`)
Cross-references claims against authoritative sources.

**Key Function:**
- `verify_company_claims(company, context_docs)` → Verification results

**Verification Sources:**
- Government databases (.gov sites)
- Court records (CourtListener)
- News archives
- Official company statements

### 4. Template Generator (`src/template_generator.py`)
Fallback when no context is found or for quick responses.

**Key Function:**
- `generate_template_assessment(company)` → Default assessment dict

### 5. CLI Orchestrator (`src/main.py`)
Main entry point tying everything together.

**Workflow:**
1. Accept company name via CLI
2. Call `scrape_context()` for evidence gathering
3. Run `verify_company_claims()` for fact-checking
4. Call LLM `analyze_ethics()` for assessment
5. Generate card copy and full report
6. Save all artifacts to `logs/`

**CLI Usage:**
```bash
python src/main.py "Company Name" --provider [mock|anthropic|openai]
```

### 6. Frontend (`frontend/`)
Next.js 14 application with App Router.

**Pages:**
- `/` - Home page with company search
- `/company/[name]` - Company results with ethics card
- `/company/[name]/report` - Full detailed report

**API Routes:**
- `POST /api/company/search` - Search for companies
- `GET /api/company/[id]/summary` - Get ethics summary
- `GET /api/company/[id]/analyze` - Run full analysis
- `GET /api/company/[id]/report` - Get detailed report

---

## Output Artifacts

All analysis outputs are saved to `logs/`:

| File Pattern | Content |
|--------------|---------|
| `{company}_context.json` | Raw scraped context documents |
| `{company}_verification.json` | Claim verification results |
| `{company}_assessment.json` | Structured ethics assessment |
| `{company}_report.md` | Full markdown report |

---

## Ethics Assessment Schema

```json
{
  "company_name": "string",
  "sector": "string",
  "overall_ethics_rating": "Positive|Mostly Positive|Mixed|Mostly Negative|Negative",
  "ethics_confidence": "High|Medium|Low",
  "ethics_tags": ["string"],
  "headline_verdict": "string",
  "short_summary": "string",
  "ethics_breakdown": {
    "customers": { "rating": "string", "summary": "string" },
    "workers": { "rating": "string", "summary": "string" },
    "communities_culture": { "rating": "string", "summary": "string" },
    "environment": { "rating": "string", "summary": "string" },
    "governance": { "rating": "string", "summary": "string" }
  },
  "key_evidence_bullets": ["string"],
  "sources": [{ "title": "string", "url": "string", "tier": 1-6 }]
}
```

---

## Development Commands

```powershell
# Backend
.\.venv\Scripts\Activate.ps1
python src/main.py "Company" --provider mock    # Test run
pytest tests/ -v                                 # Run tests

# Frontend
cd frontend
npm install
npm run dev                                      # Start dev server (localhost:3000)

# Security Audit
pip install safety bandit
safety check                                     # Check for vulnerable deps
bandit -r src/                                   # Security linting
```

---

## Completed Companies (in logs/)

- Amazon, Apple, Ghost_Company, Nestle, Nike
- Patagonia, Shein, Starbucks, Tesla
- UGG, Walmart

---

## Testing & Quality Assurance

### TestSprite Automated Test Suite (Jan 3, 2026)
**Status:** 🔄 EXECUTING - 19 comprehensive test cases

**Test Coverage:**
- ✅ **Functional:** Company search, analysis, reporting (6 cases)
- ✅ **Security:** Input validation, rate limiting, secure logging (3 cases)
- ✅ **UI/UX:** 3D performance, mobile optimization, theme switching (4 cases)
- ✅ **Error Handling:** Validation, timeouts, fallback UI (3 cases)
- ✅ **Backend:** CLI multi-provider, claim verification, caching (3 cases)

**Priority Distribution:**
- 8 High Priority cases (core functionality, security)
- 10 Medium Priority cases (UX enhancements, optimization)
- 1 Critical Path case (company search validation)

**Results Location:** `TESTSPRITE_SCAN_RESULTS.md` (see for full test plan)

### Next Test Phases Recommended
1. **Phase 2:** Performance & Load Testing (throughput, latency, capacity)
2. **Phase 3:** Integration Testing (provider switching, external APIs)
3. **Phase 4:** Accessibility & Compliance (WCAG, keyboard nav)
4. **Phase 5:** Security Deep Dive (OWASP Top 10, penetration testing)
5. **Phase 6:** Browser Compatibility (Chrome, Firefox, Safari, mobile)

---

## Next Steps

1. [🔄] TestSprite: Monitor automated test execution and gather results
2. [ ] Fix any failing test cases identified by TestSprite
3. [ ] Implement Phase 2 performance & load testing
4. [ ] Add user authentication for saved searches
5. [ ] Deploy to production (Vercel + Railway/Fly.io)
6. [ ] Implement Phase 3-6 testing phases based on priority

---

## Notes

- The scraper uses DuckDuckGo Search (free, no API key required)
- Rate limiting is built-in to avoid getting blocked
- Source credibility tiers help weight evidence quality
- Mock provider allows full testing without LLM costs
