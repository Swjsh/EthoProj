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
        const backendUrl = process.env.BACKEND_API_URL || 'https://your-backend-function.com'

        // Construct backend request
        const backendParams = new URLSearchParams()
        if (phases) backendParams.append('phases', phases)
        if (framework) backendParams.append('framework', framework)

        const backendResponse = await fetch(`${backendUrl}/analyze?${backendParams.toString()}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Client-IP': clientIP as string,
                'X-Cache-Key': cacheKey
            },
            body: JSON.stringify({ company_name })
        })

        if (!backendResponse.ok) {
            const errorData = await backendResponse.json().catch(() => ({}))
            return NextResponse.json(
                { error: errorData.error || `Backend error: ${backendResponse.statusText}` },
                { status: backendResponse.status }
            )
        }

        const data = await backendResponse.json()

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