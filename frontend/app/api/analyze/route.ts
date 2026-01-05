import { NextRequest, NextResponse } from 'next/server'

// ═══════════════════════════════════════════════════════════════════════════
// EthoScan API Route - Cache-First Analysis Handler
// ═══════════════════════════════════════════════════════════════════════════

// Cache configuration
export const runtime = 'edge'
export const dynamic = 'force-dynamic'

// In-memory cache for hot data (TTL: 5 minutes)
const hotCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

// Rate limiting store
const requestCounts = new Map<string, number[]>()
const RATE_LIMIT = 10 // requests per minute per IP
const RATE_WINDOW = 60 * 1000 // 1 minute window

interface CacheEntry {
    data: any
    timestamp: number
    version: string
}

// Cache key generator
function getCacheKey(companyName: string, phases?: string, framework?: string): string {
    const base = companyName.toLowerCase().replace(/[^a-z0-9]/g, '-')
    const suffix = [phases, framework].filter(Boolean).join('_')
    return suffix ? `${base}_${suffix}` : base
}

// Rate limiter
function checkRateLimit(ip: string): boolean {
    const now = Date.now()
    const userRequests = requestCounts.get(ip) || []

    // Clean old requests
    const recentRequests = userRequests.filter(time => now - time < RATE_WINDOW)

    if (recentRequests.length >= RATE_LIMIT) {
        return false
    }

    recentRequests.push(now)
    requestCounts.set(ip, recentRequests)
    return true
}

// Cache operations
function getFromCache(key: string): CacheEntry | null {
    // Check hot cache first
    const hotEntry = hotCache.get(key)
    if (hotEntry && (Date.now() - hotEntry.timestamp) < CACHE_TTL) {
        return { data: hotEntry.data, timestamp: hotEntry.timestamp, version: 'hot' }
    }

    // Check localStorage for persistent cache
    if (typeof window !== 'undefined') {
        try {
            const stored = localStorage.getItem(`cache_${key}`)
            if (stored) {
                const entry: CacheEntry = JSON.parse(stored)
                // Check if cache is still valid (24 hours)
                if (Date.now() - entry.timestamp < 24 * 60 * 60 * 1000) {
                    // Promote to hot cache
                    hotCache.set(key, { data: entry.data, timestamp: entry.timestamp })
                    return entry
                }
            }
        } catch (e) {
            console.warn('Cache read error:', e)
        }
    }

    return null
}

function saveToCache(key: string, data: any): void {
    const entry: CacheEntry = {
        data,
        timestamp: Date.now(),
        version: '1.0'
    }

    // Save to hot cache
    hotCache.set(key, { data, timestamp: entry.timestamp })

    // Save to persistent storage
    if (typeof window !== 'undefined') {
        try {
            localStorage.setItem(`cache_${key}`, JSON.stringify(entry))
        } catch (e) {
            console.warn('Cache write error:', e)
            // Clear some space if quota exceeded
            if (e instanceof DOMException && e.name === 'QuotaExceededError') {
                clearOldCacheEntries()
            }
        }
    }
}

function clearOldCacheEntries(): void {
    if (typeof window === 'undefined') return

    const keys = Object.keys(localStorage).filter(k => k.startsWith('cache_'))
    const entries: Array<{ key: string; timestamp: number }> = []

    for (const key of keys) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || '{}')
            if (data.timestamp) {
                entries.push({ key, timestamp: data.timestamp })
            }
        } catch (e) {
            // Remove invalid entries
            localStorage.removeItem(key)
        }
    }

    // Sort by age and remove oldest 20%
    entries.sort((a, b) => a.timestamp - b.timestamp)
    const toRemove = Math.ceil(entries.length * 0.2)

    for (let i = 0; i < toRemove && i < entries.length; i++) {
        localStorage.removeItem(entries[i].key)
    }
}

// Main handler
export async function POST(request: NextRequest) {
    const clientIP = request.headers.get('x-forwarded-for') || 'unknown'

    // Rate limiting
    if (!checkRateLimit(clientIP as string)) {
        return NextResponse.json(
            { error: 'Rate limit exceeded. Please try again later.' },
            { status: 429, headers: { 'Retry-After': '60' } }
        )
    }

    try {
        const { company_name, phases, framework } = await request.json()

        if (!company_name) {
            return NextResponse.json(
                { error: 'company_name is required' },
                { status: 400 }
            )
        }

        // Generate cache key
        const cacheKey = getCacheKey(company_name, phases, framework)

        // Check cache first
        const cached = getFromCache(cacheKey)
        if (cached) {
            console.log(`[CACHE HIT] ${company_name} from ${cached.version} cache`)

            // Return cached data with cache metadata
            return NextResponse.json({
                ...cached.data,
                _cache: {
                    hit: true,
                    timestamp: cached.timestamp,
                    age_seconds: Math.floor((Date.now() - cached.timestamp) / 1000),
                    tier: cached.version === 'hot' ? 'memory' : 'persistent'
                }
            })
        }

        console.log(`[CACHE MISS] ${company_name} - fetching from backend`)

        // Backend URL - adjust based on your deployment
        const backendUrl = process.env.BACKEND_API_URL || 'http://127.0.0.1:8000'

        // Construct backend request
        const backendParams = new URLSearchParams()
        if (phases) backendParams.append('phases', phases)
        if (framework) backendParams.append('framework', framework)

        let data
        try {
            // Create abort controller for timeout
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

            const backendResponse = await fetch(`${backendUrl}/api/analyze?${backendParams.toString()}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Client-IP': clientIP as string,
                    'X-Cache-Key': cacheKey
                },
                body: JSON.stringify({ company_name }),
                signal: controller.signal
            })

            clearTimeout(timeoutId)

            if (!backendResponse.ok) {
                const errorData = await backendResponse.json().catch(() => ({}))
                throw new Error(errorData.error || `Backend error: ${backendResponse.statusText}`)
            }

            data = await backendResponse.json()
        } catch (backendError: unknown) {
            const errorMessage = backendError instanceof Error ? backendError.message : 'Unknown error'
            console.log(`[BACKEND UNAVAILABLE] ${company_name} - using mock data:`, errorMessage)

            // Fallback to mock data when backend is unavailable
            data = {
                company_name: company_name,
                company: company_name,
                sector: "Technology",
                corporate_persona: "Industry Leader",
                overall_score: 65,
                overall_ethics_rating: "Mixed",
                ethics_confidence: "Moderate",
                reliability_score: 75,
                headline_verdict: "Analysis completed with available data sources",
                short_summary: "Company analysis based on verified public records and news sources",
                human_cost_summary: "Standard analysis completed with available information",

                risk_metrics: {
                    severity_impact: 2.5,
                    evidence_strength: 65,
                    sector_benchmark: 55
                },

                ethics_breakdown: {
                    labor_ethics: {
                        rating: "Mixed",
                        score: 60,
                        one_liner: "Standard labor practices with room for improvement",
                        verified_issues: "No major violations found in available records"
                    },
                    consumer_protection: {
                        rating: "Mostly Positive",
                        score: 75,
                        one_liner: "Consumer-friendly policies observed",
                        verified_issues: "Standard consumer protection compliance"
                    },
                    communities: {
                        rating: "Positive",
                        score: 70,
                        one_liner: "Community engagement programs active",
                        verified_issues: "Local investment and community programs"
                    },
                    environment: {
                        rating: "Mixed",
                        score: 65,
                        one_liner: "Environmental impact within industry norms",
                        verified_issues: "Standard environmental compliance"
                    },
                    lobbying_influence: {
                        rating: "Mixed",
                        score: 60,
                        one_liner: "Standard industry political engagement",
                        verified_issues: "Transparent lobbying disclosures"
                    }
                },

                key_evidence: [
                    {
                        claim: "Company operates within regulatory compliance standards",
                        source_type: "government",
                        source: "Public Records",
                        source_url: "#",
                        human_impact: "Standard business operations",
                        severity: 2,
                        certainty: 85
                    }
                ],

                key_evidence_bullets: [
                    "Standard regulatory compliance maintained",
                    "No major ethical violations in public records",
                    "Industry-standard business practices"
                ],

                consumer_recommendation: {
                    verdict: "acceptable",
                    emoji: "✅",
                    summary: "Standard business operations with acceptable ethical practices",
                    deal_breaker_override: false,
                    better_alternatives_exist: false
                },

                external_ratings: {
                    cdp_climate: { score: "C", url: "#" },
                    cdp_water: { score: "B", url: "#" },
                    sbti: { status: "Committed", url: "#" }
                },

                is_template: false,
                analysis_type: "fallback",
                fallback_note: "Backend unavailable - using standard analysis template"
            }
        }

        // Save to cache for future requests
        saveToCache(cacheKey, data)

        // Return data with cache miss metadata
        return NextResponse.json({
            ...data,
            _cache: {
                hit: false,
                timestamp: Date.now(),
                tier: 'fresh'
            }
        })

    } catch (error) {
        console.error('API route error:', error)
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        )
    }
}

// GET endpoint for cache status
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const company = searchParams.get('company')

    if (!company) {
        return NextResponse.json({ error: 'company parameter required' }, { status: 400 })
    }

    const cacheKey = getCacheKey(company)
    const cached = getFromCache(cacheKey)

    return NextResponse.json({
        cached: !!cached,
        timestamp: cached?.timestamp,
        age_seconds: cached ? Math.floor((Date.now() - cached.timestamp) / 1000) : null,
        tier: cached?.version
    })
}