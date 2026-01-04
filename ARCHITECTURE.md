# Architecture Overview
This document serves as a critical, living template designed to equip agents with a rapid and comprehensive understanding of the codebase's architecture, enabling efficient navigation and effective contribution from day one. Update this document as the codebase evolves.

## 1. Project Structure
This section provides a comprehensive overview of the project's directory and file structure, categorised by architectural layer or major functional area.

```text
EthoScan/
├── .agent/                    # Agent-related configuration
├── .claude/                   # Claude AI configuration
├── .github/                   # GitHub Actions CI/CD workflows
├── .pytest_cache/             # Pytest cache directory
├── .venv/                     # Python virtual environment (root)
├── .git/                      # Git version control
├── 3ds/                       # 3D model assets
├── backup_spline_working/     # Working backup of 3D scene files
├── cache/                     # File-based cache storage (development)
├── docs/                      # Additional documentation
│   └── SPLINE_INTEGRATION_GUIDE.md
├── ethoscan-app/              # Legacy/alternative app directory
├── frontend/                  # Next.js Web Application
│   ├── app/                   # Next.js App Router
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home/landing page
│   │   ├── loading.tsx        # Global loading component
│   │   ├── company/[name]/    # Dynamic company pages
│   │   │   ├── page.tsx       # Company analytics dashboard
│   │   │   └── report/page.tsx # Full report view
│   │   ├── explore/page.tsx   # Explore page
│   │   └── api/               # API Routes (Next.js backend)
│   │       └── company/       # Company API endpoints
│   │           ├── search/route.ts      # POST - Search validation
│   │           └── [id]/
│   │               ├── analyze/route.ts  # POST - SSE streaming analysis
│   │               ├── report/route.ts   # GET - Markdown report
│   │               └── summary/route.ts  # GET - Cached summary
│   ├── components/            # React Components
│   │   ├── ui/                # Base UI components (Radix, shadcn/ui)
│   │   │   ├── card.tsx
│   │   │   ├── reveal-text.tsx
│   │   │   ├── splite.tsx     # Spline scene wrapper
│   │   │   └── spotlight.tsx
│   │   ├── visuals/           # Visual effects components
│   │   │   ├── SplineScene.tsx
│   │   │   ├── HeroParticle.tsx
│   │   │   ├── SpotlightCard.tsx
│   │   │   ├── DynamicBorderCard.tsx
│   │   │   ├── GlassPanel.tsx
│   │   │   ├── Spotlight.tsx
│   │   │   └── MascotHero.tsx
│   │   ├── search-bar.tsx
│   │   ├── company-logo.tsx
│   │   ├── company-tiles.tsx
│   │   ├── EnhancedOnboardingTour.tsx
│   │   ├── ReportLoadingScreen.tsx
│   │   ├── DeepDiveModal.tsx         # Research channel configuration
│   │   ├── SourceConfigModal.tsx
│   │   ├── JournalismSourceModal.tsx
│   │   └── FrameworkSelector.tsx     # Ethical framework selector
│   ├── context/               # React Context providers
│   │   └── AuthContext.tsx    # Firebase auth, user history management
│   ├── lib/                   # Utilities and helpers
│   │   ├── firebase.ts        # Firebase client initialization
│   │   ├── ethics.ts          # Ethics scoring utilities
│   │   ├── search-data.ts     # Research channel configs
│   │   └── utils.ts           # General utilities
│   ├── public/                # Static assets
│   │   └── *.splinecode       # Spline 3D scene files
│   ├── middleware.ts          # Global security headers middleware
│   ├── next.config.ts         # Next.js configuration
│   ├── tsconfig.json          # TypeScript configuration
│   ├── postcss.config.mjs     # PostCSS configuration
│   ├── eslint.config.mjs      # ESLint rules
│   ├── components.json        # Component library config (shadcn/ui)
│   ├── .env.local             # Environment variables (Firebase)
│   └── package.json           # Dependencies (Next.js, Tailwind, Firebase)
├── functions/                 # Firebase Cloud Functions (Python Backend)
│   ├── main.py                # Entry point for HTTP triggers
│   ├── requirements.txt       # Python dependencies for Cloud Functions
│   ├── src/                   # Symbolic link to shared modules
│   └── venv/                  # Virtual environment
├── logs/                      # Application output and cache
│   ├── {company}_context.json     # Scraped documents
│   ├── {company}_assessment.json  # Ethics assessment
│   ├── {company}_report.md        # Full markdown report
│   └── app.log                    # Application logs
├── md/                        # Markdown documentation files
│   └── ETHICS_APP_SPEC.md
├── src/                       # Core Python Business Logic (Shared/CLI)
│   ├── main.py                # CLI Entry point & orchestrator (248 lines)
│   ├── llm_service.py         # Groq API integration & token optimization (804 lines)
│   ├── scraper.py             # Web scraping logic (552 lines)
│   ├── search_backends.py     # Search backend implementations (264 lines)
│   ├── prompts.py             # LLM prompt templates (396 lines)
│   ├── verifier.py            # Claim verification against official sources (204 lines)
│   ├── security.py            # Input validation, rate limiting (496 lines)
│   ├── template_generator.py  # Assessment template generation (143 lines)
│   ├── cache_manager.py       # File-based caching system (134 lines)
│   └── __init__.py            # Package initialization
├── tests/                     # Python unit tests (pytest)
│   ├── test_main.py
│   ├── test_llm_service.py
│   └── test_scraper.py
├── vault/                     # Secure storage/cache
│   └── llm_cache/             # LLM response cache (24h TTL)
├── venv/                      # Alternative Python virtual environment
├── ARCHITECTURE.md            # This document
├── SECURITY.md                # Security documentation
├── SECURITY_AUDIT_REPORT.md   # Security audit results
├── TEST_REPORT.md             # Test results
├── firebase.json              # Firebase Hosting & Functions config
├── firestore.indexes.json     # Firestore composite indexes
├── firestore.rules            # Database security rules
├── .firebaserc                # Firebase CLI project config
├── Dockerfile                 # Container configuration
├── requirements.txt           # Root Python dependencies
└── package.json               # Root Node dependencies
```

## 2. High-Level System Diagram

```mermaid
graph TD
    User[User] <-->|HTTPS| Frontend[Frontend (Next.js/Firebase Hosting)]
    Frontend <-->|REST API| Backend[Cloud Functions (Python)]
    Backend <-->|Read/Write| DB[(Firestore)]
    Backend <-->|Analysis| LLM[Groq API (Llama 3)]
    Backend <-->|Scrape| Web[Public Web Sources]
```

## 3. Core Components

### 3.1. Frontend

**Name:** EthoScan Web App

**Description:** The main user interface for EthoScan, allowing users to search for companies, view ethical analysis reports, and interact with the data. It features a modern, responsive design with 3D visualization, animated components, and real-time streaming analysis.

**Technologies:**
- **Framework:** Next.js 16 (React 19, React DOM 19)
- **Styling:** Tailwind CSS 4, Radix UI (20+ primitives), Lucide React (Icons)
- **Animations:** Framer Motion 12
- **3D Visualization:** Spline (@splinetool/react-spline, @splinetool/runtime)
- **Forms:** React Hook Form, Zod validation
- **State Management:** Context API (AuthContext), LocalStorage, Firestore
- **Backend Integration:** Firebase (Auth, Firestore), EventSource (SSE)
- **Analytics:** Vercel Analytics
- **Hosting:** Firebase Hosting

**Key Pages:**
- `/` - Landing page with hero section and Spline 3D scene
- `/company/[name]` - Company analytics dashboard with streaming analysis
- `/company/[name]/report` - Full markdown report view
- `/explore` - Exploration interface

**API Routes (Next.js Backend):**
1. **POST /api/company/search**
   - Input validation & sanitization
   - Rate limiting (20 req/min per IP)
   - Returns: `{ id, name, status, score?, sector? }`

2. **POST /api/company/[id]/analyze**
   - Server-Sent Events (SSE) streaming response
   - Spawns Python subprocess (`python main.py`)
   - Process cleanup with memory leak fixes
   - Rate limiting (5 req/min per IP)
   - Query params: `force`, `phases`, `journalism_sources`, `framework`

3. **GET /api/company/[id]/report**
   - Returns markdown report from file system
   - Includes source URLs from context files

4. **GET /api/company/[id]/summary**
   - Returns cached JSON assessment

**Component Architecture:**
- **Modal Components:** DeepDiveModal, SourceConfigModal, JournalismSourceModal, FrameworkSelector
- **Visual Components:** SplineScene, HeroParticle, SpotlightCard, DynamicBorderCard, GlassPanel
- **UI Components:** Card, RevealText, Spotlight (Radix + custom)
- **Feature Components:** SearchBar, CompanyLogo, CompanyTiles, ReportLoadingScreen, EnhancedOnboardingTour

**State Management:**
- **AuthContext:** User auth, guest mode, history management (Firestore sync)
- **LocalStorage Keys:**
  - `ethoscan_framework` - Selected ethical framework
  - `ethoscan_phases` - Enabled research phases
  - `ethoscan_journalism_sources` - Selected journalism sources
  - `ethoscan_recent_searches` - Search history
  - `ethoscan_history` - Company analysis history

### 3.2. Backend Services

#### 3.2.1. Analysis API (Cloud Functions)

**Name:** EthoScan Analysis Engine

**Description:** Serverless Python functions that handle the core business logic: scraping company data, running LLM analysis, and caching results. It serves as the bridge between the frontend and the AI/Data layer.

**Technologies:** 
- **Runtime:** Python 3.11 (Firebase Functions)
- **Core Libraries:** `firebase-functions`, `google-cloud-firestore`
- **Logic:** Custom modules (`llm_service`, `scraper`) imported from `src/`

**Deployment:** Google Cloud Functions (via Firebase)

#### 3.2.2. CLI / Core Logic (`src/`)

**Name:** EthoScan Core

**Description:** Shared Python modules containing the heavy lifting for ethics analysis. Can be run standalone via CLI for testing/local usage or imported by Cloud Functions. Implements intelligent web scraping, LLM-based analysis, claim verification, and comprehensive security measures.

**Technologies:** Python 3.11, Groq SDK, DuckDuckGo Search, Trafilatura, Pydantic

**Core Modules:**

| Module | Lines | Purpose |
|--------|-------|---------|
| `main.py` | 248 | CLI orchestrator - coordinates entire analysis workflow |
| `llm_service.py` | 804 | Groq API integration, dual-key load balancing, token optimization, response caching |
| `scraper.py` | 552 | Web scraping from multiple sources (DuckDuckGo, Reddit, .gov sites) |
| `search_backends.py` | 264 | Pluggable search backend implementations |
| `prompts.py` | 396 | LLM prompt templates for ethics analysis (GOOD PERSON framework) |
| `verifier.py` | 204 | Claim verification against official sources (SEC, FTC, DOJ, etc.) |
| `security.py` | 496 | Input validation, injection prevention, rate limiting, secure logging |
| `template_generator.py` | 143 | Assessment template generation for testing |
| `cache_manager.py` | 134 | File-based caching with TTL management (30-day default) |

**CLI Arguments:**
- `company` - Company name to analyze
- `--limit` - Limit number of search results
- `--provider` - LLM provider selection
- `--force` - Force re-analysis (bypass cache)
- `--fast` - Fast mode (reduced depth)
- `--template-only` - Generate template without API calls
- `--phases` - Specific research phases to run
- `--journalism-sources` - Journalism sources to include
- `--framework` - Ethical framework (balanced, labor, environment, governance)

**Data Flow:**
1. Input validation & sanitization ([security.py:1-496](c:\Users\jackw\Desktop\EthoScan\src\security.py))
2. Cache check (30-day TTL via [cache_manager.py:1-134](c:\Users\jackw\Desktop\EthoScan\src\cache_manager.py))
3. Web scraping from multiple sources ([scraper.py:1-552](c:\Users\jackw\Desktop\EthoScan\src\scraper.py))
4. Context compression & LLM analysis ([llm_service.py:1-804](c:\Users\jackw\Desktop\EthoScan\src\llm_service.py))
5. Claim verification ([verifier.py:1-204](c:\Users\jackw\Desktop\EthoScan\src\verifier.py))
6. Report generation & caching
7. Output to `logs/` directory

**Output Files:**
- `{company}_context.json` - Scraped documents with metadata
- `{company}_assessment.json` - Complete ethics assessment
- `{company}_report.md` - Full markdown report
- `app.log` - Application logs with secure redaction

**LLM Configuration:**
- **Primary Model:** `llama-3.3-70b-versatile` (30 RPM, best quality)
- **Fallback Model:** `llama-3.1-8b-instant` (high throughput)
- **Caching:** 24-hour TTL for LLM responses
- **Load Balancing:** Dual-key rotation for rate limit management
- **Token Optimization:** Context compression to reduce API costs

## 4. Data Stores

### 4.1. Primary Database

**Name:** EthoScan Knowledge Base

**Type:** Google Firestore (NoSQL)

**Purpose:** Caches analysis reports to reduce latency and API costs. Stores company profiles, generated ethical assessments, and report metadata.

**Key Collections:**
- `companies`: Stores the full analysis result for a given company (keyed by slug).

### 4.2. Local Cache

**Name:** File System Cache

**Type:** JSON Files (`logs/`)

**Purpose:** Used primarily in CLI/Local mode to cache LLM responses and scraped data (`vault/llm_cache`), and to store execution logs.

## 5. Data Intelligence & Rating System

### 5.1. "Good Person" Scoring Framework
Our scoring system answers deeply human questions, not just corporate compliance checkboxes. It penalizes harm to people and the planet above all else.

**Base Score:** 100
**Deductions:** Based on VERIFIED SEVERITY of findings.

| Category | Severity Deduction | "Unforgivable" Caps |
|----------|--------------------|---------------------|
| **Human Rights** | -40 to -80 | Child Labor, Forced Labor (Cap: 20-30/100) |
| **Environment** | -20 to -40 | Active Disasters (Cap: 35/100) |
| **Labor Rights** | -15 to -30 | Wage Theft, Union Busting |
| **Governance** | -10 to -20 | Tax Evasion, Bribery |
| **Consumer/IP** | -5 to -15 | Trademark Bullying, Privacy |

**Evidence Hierarchy:**
1.  **Tier 1 (Official Record):** .gov sites, court rulings (100% Verified)
2.  **Tier 2 (Enforcement):** Regulatory fines, settlements (Strong Evidence)
3.  **Tier 3 (Investigative):** ProPublica, Reuters, major outlets (Credible)
4.  **Tier 4 (Community):** Reddit, forums, social media (Leads Only - unverified)

### 5.2. Intelligence Sources
We aggregate data from 5 primary channels. The following list includes **Active** and **Planned** sources designed for high-efficiency and low API cost.

#### 5.2.1. Web Search & News (Discovery)
*Primary discovery engine for recent events and general sentiment.*
-   **Active:**
    -   Google Search / News
    -   Bing / Bing News
    -   DuckDuckGo (Primary Scraper)
-   **Planned Expansion:**
    -   **Wikipedia "Controversies" Sections:** High-density, cited summaries of ethical issues.
    -   **Google News (Targeted):** Specific queries like `site:guardian.com "{company}" labor` for targeted discovery.

#### 5.2.2. Workplace Culture (Labor)
*Real employee voices and wage data.*
-   **Active:**
    -   Glassdoor (Reviews)
    -   Blind (Tech focus)
    -   Levels.fyi (Compensation context)
    -   LinkedIn / Indeed Jobs
    -   **KnowTheChain** (Forced labor benchmarks)
    -   **Sweatfree Communities** (Supply chain data)
    -   **OSHA Enforcement Data** (via targeted search)
-   **Planned Expansion:**
    -   **WARN Act Notices:** State-level database of mass layoffs (Free/scrapable).

#### 5.2.3. Environmental Impact (Planet)
*Emissions, violations, and sustainability.*
-   **Active:**
    -   EPA ECHO (Enforcement & Compliance History Online)
    -   CDP (Carbon Disclosure Project) - via reports
    -   GRI Database
    -   **Climate TRACE** (Emissions data)
-   **Planned Expansion:**
    -   **World Benchmarking Alliance:** Nature and social benchmarks.
    -   **As You Sow:** "Invest Your Values" and "Excessive CEO Pay" datasets.

#### 5.2.4. Governance & Lobbying (Power)
*Who they buy and how they rule.*
-   **Active:**
    -   OpenSecrets (Lobbying spend)
    -   Senate/House Clerk (Disclosures)
    -   FARA (Foreign Agent Registration)
    -   **Good Jobs First (Violation Tracker)** (Corporate misconduct)
    -   **OpenCorporates** (Legal structure/Subsidiaries)
    -   **Ranking Digital Rights** (Tech privacy/freedom)
-   **Planned Expansion:**
    -   **LittleSis:** Oligrapher database of power networks (Free API).

#### 5.2.5. Community & Culture (Sentiment)
*Real consumer stories and small business impact.*
-   **Active:**
    -   Reddit (Discussions/Comments)
    -   Hacker News
    -   Twitter/X (Sentiment)
-   **Planned Expansion:**
    -   **Better Business Bureau (BBB):** Consumer complaints pattern analysis.
    -   **Trustpilot:** Aggregated verification of consumer harm.

## 6. External Integrations / APIs

| Service | Purpose | Integration Method | Details |
|---------|---------|-------------------|---------|
| **Groq API** | Accelerated LLM inference (Llama 3 models) | Python SDK (`groq`), wrapped in `LLMService` | Dual-key load balancing, 30 RPM limit, 24h response cache |
| **DuckDuckGo Search** | Web search for company information | `duckduckgo-search` package | Primary search backend, rate-limited |
| **Reddit** | Community discussions & validation | Web scraping with `trafilatura` | Reddit threads for real-world perspectives |
| **Government Sites** | Regulatory verification | Web scraping (.gov domains) | SEC, FTC, EPA, DOJ, OSHA records |
| **Firebase Auth** | User authentication | Firebase Client SDK | Google Sign-In, guest mode support |
| **Firestore** | NoSQL database | `google-cloud-firestore` | User history, cached assessments |
| **Spline** | 3D visualization | `@splinetool/react-spline` | Interactive 3D scenes (robot_v2.splinecode) |
| **Vercel Analytics** | Usage analytics | Vercel SDK | Frontend performance tracking |

## 6. Deployment & Infrastructure

**Cloud Provider:** Google Cloud Platform (GCP) / Firebase

**Key Services Used:**
- **Firebase Hosting:** Serves the Next.js frontend.
- **Firebase Cloud Functions:** Hosts the Python backend.
- **Firestore:** Database.

**CI/CD Pipeline:** GitHub Actions (implied by `.github` folder).

**Monitoring & Logging:** Cloud Logging (accessible via `logging` module in Python).

## 7. Security Considerations

### 7.1. Frontend Security

**HTTP Security Headers ([middleware.ts:1-80](c:\Users\jackw\Desktop\EthoScan\frontend\middleware.ts)):**
- **Content-Security-Policy (CSP):** Strict policy allowing Spline, Vercel analytics, Firebase
- **Strict-Transport-Security (HSTS):** 1-year max-age with includeSubDomains
- **X-Frame-Options:** DENY (prevents clickjacking)
- **X-Content-Type-Options:** nosniff
- **Referrer-Policy:** strict-origin-when-cross-origin
- **Permissions-Policy:** Restrictive feature permissions

**Rate Limiting:**
- In-memory rate limiter with automatic cleanup
- `/api/company/search`: 20 requests/min per IP
- `/api/company/[id]/analyze`: 5 requests/min per IP
- 429 responses with Retry-After headers

**Input Validation:**
- Whitelist-based validation for company names
- Length checks (2-100 characters)
- Pattern blocking: `<>;&|$\x00` and other dangerous chars
- Request sanitization before subprocess spawning

### 7.2. Backend Security ([security.py:1-496](c:\Users\jackw\Desktop\EthoScan\src\security.py))

**Input Sanitization:**
- Whitelist approach (alphanumeric + safe punctuation)
- Injection pattern detection (XSS, SQL, shell injection)
- Path traversal prevention
- URL validation with length limits

**Rate Limiting:**
- `SmartRateLimiter` class with sliding window
- Per-client tracking with automatic cleanup
- Configurable limits and windows

**Secure Logging:**
- Automatic redaction of API keys and sensitive data
- Regex-based pattern matching for secrets
- Safe error messages without internal details

**Environment Validation:**
- Required environment variable checks
- API key format validation
- Configuration validation on startup

**Process Security:**
- Subprocess cleanup to prevent resource leaks
- Timeout enforcement (5-minute max)
- Memory limit monitoring
- Signal handling for graceful shutdown

### 7.3. Authentication & Authorization

**Authentication:**
- Firebase Auth with Google Sign-In
- Guest mode support (localStorage-based)
- Session management via Firebase SDK

**Authorization:**
- Firestore security rules ([firestore.rules:1-20](c:\Users\jackw\Desktop\EthoScan\firestore.rules))
- Currently open for development (expires 2026-01-29)
- User-scoped data access patterns

**API Key Management:**
- Environment variables for sensitive keys
- `GROQ_API_KEY` - Primary Groq API key
- `GROQ_API_KEY_2` - Fallback for load balancing
- Firebase config in `.env.local` (frontend)

**Data Encryption:**
- Firebase encryption at rest and in transit (HTTPS)
- No plaintext storage of sensitive data
- Secure token handling in auth flow

## 8. Development & Testing Environment

**Local Setup Instructions:**
1. Install Python dependencies: `pip install -r requirements.txt` (or via `venv`).
2. Install Frontend dependencies: `cd frontend && npm install`.
3. Run Backend: `python src/main.py [company]` or use Firebase Emulators.
4. Run Frontend: `cd frontend && npm run dev`.

**Testing Strategy:**
- **Framework:** pytest with `.pytest_cache`
- **Test Files:**
  - `tests/test_main.py` - Main workflow testing
  - `tests/test_llm_service.py` - LLM service tests
  - `tests/test_scraper.py` - Scraper functionality tests
- **Mocking:** All external dependencies mocked (no real API calls)
- **Coverage:** Core workflow, LLM integration, scraping, report generation

**Development Tools:**
- **Linting:** ESLint (frontend), Python linters
- **Type Checking:** TypeScript strict mode
- **Version Control:** Git with `.gitignore` for secrets
- **IDE Support:** VSCode recommended with extensions

## 9. Key Architectural Patterns

### 9.1. Frontend Patterns

**Component Architecture:**
- Functional components with React Hooks
- Client-side rendering for interactive features (`'use client'`)
- Server-side rendering for pages
- Modular UI components (Radix primitives + custom wrappers)
- Composition over inheritance

**Data Flow:**
1. **Search Flow:** UI → `/api/company/search` → Validation → Status response
2. **Analysis Flow:** UI → `/api/company/[id]/analyze` → SSE stream → Real-time updates → Cache to logs
3. **Report Flow:** UI → `/api/company/[id]/report` → Read markdown → Render
4. **Auth Flow:** UI → Firebase Auth → AuthContext → Firestore sync

**State Management:**
- Context API for global state (AuthContext)
- LocalStorage for user preferences and history
- Firestore for persistent user data (when authenticated)
- EventSource for streaming server updates

### 9.2. Backend Patterns

**Modular Architecture:**
- Separation of concerns: scraping, analysis, verification, caching
- Dependency injection for testability
- Strategy pattern for search backends
- Template method pattern in analysis workflow

**Error Handling:**
- Graceful fallbacks (mock provider if no API key)
- Process cleanup on errors with context managers
- Rate limit responses with retry guidance
- User-friendly error messages without internal details

**Performance Optimizations:**
- **Multi-level Caching:**
  - LLM responses (24h TTL in `vault/llm_cache`)
  - Full assessments (30d TTL in `logs/`)
  - Firestore cache for production
- **Context Compression:** Reduce token usage in prompts
- **Connection Pooling:** HTTP session reuse in scraper
- **Token Efficiency:** Smart context selection for LLM calls
- **Streaming:** Server-Sent Events for real-time progress

**Resilience:**
- Dual-key load balancing for API rate limits
- Automatic fallback to faster models
- Retry logic with exponential backoff
- Circuit breaker pattern for external services

### 9.3. Data Flow Architecture

**Request Processing Pipeline:**
```
User Input
  ↓
Input Validation & Sanitization
  ↓
Rate Limit Check
  ↓
Cache Check (30d TTL)
  ↓ (cache miss)
Multi-Source Scraping (DuckDuckGo, Reddit, .gov)
  ↓
Context Aggregation & Compression
  ↓
LLM Analysis (with 24h cache)
  ↓
Claim Verification
  ↓
Report Generation
  ↓
Cache Storage (Firestore + File System)
  ↓
Response to Client
```

**Security Layers:**
1. Frontend input validation
2. API route validation
3. Backend sanitization
4. Rate limiting (multiple tiers)
5. Process isolation
6. Secure logging with redaction

## 10. Future Considerations / Roadmap

**Implemented:**
- ✅ `SmartRateLimiter` for Groq Free Tier limits
- ✅ Multi-source verification (Reddit, .gov sites)
- ✅ Dual-key load balancing
- ✅ Comprehensive security headers
- ✅ User authentication with guest mode
- ✅3D visualization with Spline
- ✅ Real-time streaming analysis
- ✅ Onboarding tour for new users

**Planned Enhancements:**
- 🔄 **Scalability:** Transition to robust scraping API for higher volume
- 🔄 **Auth Improvements:** Enhanced user account features, save custom reports
- 🔄 **Analytics Dashboard:** Admin panel for usage metrics
- 🔄 **Multi-language Support:** Internationalization (i18n)
- 🔄 **Advanced Filtering:** More granular ethical framework options
- 🔄 **Export Features:** PDF export, API for third-party integrations
- 🔄 **Real-time Alerts:** Webhook notifications for new findings
- 🔄 **Collaborative Features:** Share reports, team workspaces

## 11. Environment Variables

### 11.1. Frontend (.env.local)

| Variable | Purpose | Example |
|----------|---------|---------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API key | `AIzaSy...` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | `ethoscan.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID | `ethoscan` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | `ethoscan.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender | `123456789` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID | `1:123:web:abc` |

### 11.2. Backend (.env)

| Variable | Purpose | Required |
|----------|---------|----------|
| `GROQ_API_KEY` | Primary Groq API key | Yes |
| `GROQ_API_KEY_2` | Fallback Groq API key for load balancing | No (recommended) |
| `FUNCTION_TARGET` | Cloud Function detection flag | Auto-set |
| `FIREBASE_CONFIG` | Firebase config (Cloud Functions) | Auto-set |

## 12. Configuration Files Reference

| File | Purpose | Key Settings |
|------|---------|--------------|
| [firebase.json](c:\Users\jackw\Desktop\EthoScan\firebase.json) | Firebase hosting & functions config | Hosting rewrites, function source |
| [firestore.rules](c:\Users\jackw\Desktop\EthoScan\firestore.rules) | Database security rules | Access control patterns |
| [firestore.indexes.json](c:\Users\jackw\Desktop\EthoScan\firestore.indexes.json) | Firestore composite indexes | Query optimization |
| [next.config.ts](c:\Users\jackw\Desktop\EthoScan\frontend\next.config.ts) | Next.js build & headers | Security headers, redirects |
| [tsconfig.json](c:\Users\jackw\Desktop\EthoScan\frontend\tsconfig.json) | TypeScript compilation | Path aliases, strict mode |
| [postcss.config.mjs](c:\Users\jackw\Desktop\EthoScan\frontend\postcss.config.mjs) | CSS processing | Tailwind integration |
| [components.json](c:\Users\jackw\Desktop\EthoScan\frontend\components.json) | Component library config | shadcn/ui settings |
| [.firebaserc](c:\Users\jackw\Desktop\EthoScan\.firebaserc) | Firebase CLI project config | Project aliases |
| [Dockerfile](c:\Users\jackw\Desktop\EthoScan\Dockerfile) | Container configuration | Python environment |

## 13. Project Identification

**Project Name:** EthoScan (`ethoscan`)

**Description:** AI-powered corporate ethics analysis platform combining web scraping, LLM analysis, and 3D visualization to provide transparent, evidence-based assessments of company ethical practices.

**Repository URL:** https://github.com/Swjsh/EthoScan.git

**Primary Contact/Team:** Swjsh (GitHub)

**Tech Stack Summary:**
- **Frontend:** Next.js 16, React 19, Tailwind CSS 4, Spline 3D
- **Backend:** Python 3.11, Firebase Cloud Functions, Groq API (Llama 3)
- **Database:** Google Firestore
- **Infrastructure:** Google Cloud Platform / Firebase
- **Key Features:** Real-time streaming analysis, multi-source verification, interactive 3D visualization, guest mode support

**Date of Last Update:** 2026-01-02

---

## Quick Reference: File Locations

### Frontend Key Files
- **Pages:** `frontend/app/page.tsx`, `frontend/app/company/[name]/page.tsx`
- **API Routes:** `frontend/app/api/company/*/route.ts`
- **Components:** `frontend/components/`
- **Context:** `frontend/context/AuthContext.tsx`
- **Utils:** `frontend/lib/`
- **Middleware:** `frontend/middleware.ts`

### Backend Key Files
- **CLI Entry:** `src/main.py`
- **LLM Service:** `src/llm_service.py`
- **Scraper:** `src/scraper.py`
- **Security:** `src/security.py`
- **Prompts:** `src/prompts.py`
- **Cloud Function:** `functions/main.py`

### Configuration Files
- **Firebase:** `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.firebaserc`
- **Next.js:** `frontend/next.config.ts`, `frontend/middleware.ts`
- **TypeScript:** `frontend/tsconfig.json`
- **Python:** `requirements.txt`, `functions/requirements.txt`

### Documentation
- **Architecture:** `ARCHITECTURE.md` (this file)
- **Security:** `SECURITY.md`, `SECURITY_AUDIT_REPORT.md`
- **Testing:** `TEST_REPORT.md`
- **Specs:** `md/ETHICS_APP_SPEC.md`
- **Integration:** `docs/SPLINE_INTEGRATION_GUIDE.md`
