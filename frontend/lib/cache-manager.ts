/**
 * Cache Manager for EthoScan
 * Handles cache operations, invalidation, and cleanup
 */

export interface CacheEntry {
    data: any
    timestamp: number
    version: string
    metadata?: Record<string, any>
}

export interface CacheStats {
    totalEntries: number
    totalSize: number
    oldestEntry: number | null
    newestEntry: number | null
    hitRate: number
}

// Cache configuration
const CACHE_CONFIG = {
    TTL: {
        HOT: 5 * 60 * 1000,      // 5 minutes for hot cache
        WARM: 60 * 60 * 1000,    // 1 hour for warm cache
        COLD: 24 * 60 * 60 * 1000 // 24 hours for cold cache
    },
    MAX_ENTRIES: 50,
    CLEANUP_INTERVAL: 60 * 60 * 1000 // 1 hour
}

// Global cache stats
let cacheStats: CacheStats = {
    totalEntries: 0,
    totalSize: 0,
    oldestEntry: null,
    newestEntry: null,
    hitRate: 0
}

let hits = 0
let misses = 0

/**
 * Generate cache key from company name and options
 */
export function generateCacheKey(
    companyName: string,
    options?: { phases?: string; framework?: string }
): string {
    const base = companyName.toLowerCase().replace(/[^a-z0-9]/g, '-')
    const suffix = [options?.phases, options?.framework]
        .filter(Boolean)
        .join('_')
    return suffix ? `${base}_${suffix}` : base
}

/**
 * Get cache entry with age check
 */
export function getCache(key: string): CacheEntry | null {
    try {
        const stored = localStorage.getItem(`cache_${key}`)
        if (!stored) {
            misses++
            return null
        }

        const entry: CacheEntry = JSON.parse(stored)
        const age = Date.now() - entry.timestamp

        // Determine TTL based on age
        let ttl = CACHE_CONFIG.TTL.COLD
        if (age < CACHE_CONFIG.TTL.HOT) {
            ttl = CACHE_CONFIG.TTL.HOT
        } else if (age < CACHE_CONFIG.TTL.WARM) {
            ttl = CACHE_CONFIG.TTL.WARM
        }

        // Check if expired
        if (age > ttl) {
            misses++
            return null
        }

        hits++
        return entry

    } catch (e) {
        console.warn('Cache read error:', e)
        misses++
        return null
    }
}

/**
 * Save to cache with metadata
 */
export function setCache(
    key: string,
    data: any,
    metadata?: Record<string, any>
): boolean {
    try {
        const entry: CacheEntry = {
            data,
            timestamp: Date.now(),
            version: '1.0',
            metadata
        }

        localStorage.setItem(`cache_${key}`, JSON.stringify(entry))
        updateStats()
        return true

    } catch (e) {
        console.warn('Cache write error:', e)

        // If quota exceeded, clean up and retry
        if (e instanceof DOMException && e.name === 'QuotaExceededError') {
            cleanupOldEntries()
            try {
                const entry: CacheEntry = {
                    data,
                    timestamp: Date.now(),
                    version: '1.0',
                    metadata
                }
                localStorage.setItem(`cache_${key}`, JSON.stringify(entry))
                return true
            } catch (e2) {
                return false
            }
        }
        return false
    }
}

/**
 * Invalidate specific cache entry
 */
export function invalidateCache(key: string): boolean {
    try {
        localStorage.removeItem(`cache_${key}`)
        updateStats()
        return true
    } catch (e) {
        console.warn('Cache invalidation error:', e)
        return false
    }
}

/**
 * Clear all cache entries
 */
export function clearAllCache(): boolean {
    try {
        const keys = Object.keys(localStorage).filter(k => k.startsWith('cache_'))
        keys.forEach(key => localStorage.removeItem(key))

        // Reset stats
        hits = 0
        misses = 0
        updateStats()

        console.log(`[CACHE] Cleared ${keys.length} entries`)
        return true
    } catch (e) {
        console.error('Cache clear error:', e)
        return false
    }
}

/**
 * Clean up old cache entries
 */
export function cleanupOldEntries(): number {
    try {
        const keys = Object.keys(localStorage).filter(k => k.startsWith('cache_'))
        const entries: Array<{ key: string; timestamp: number; size: number }> = []

        let totalSize = 0

        for (const key of keys) {
            try {
                const data = localStorage.getItem(key)
                if (data) {
                    const size = new Blob([data]).size
                    totalSize += size

                    const entry = JSON.parse(data)
                    if (entry.timestamp) {
                        entries.push({ key, timestamp: entry.timestamp, size })
                    }
                }
            } catch (e) {
                // Remove invalid entries
                localStorage.removeItem(key)
            }
        }

        // Sort by age (oldest first)
        entries.sort((a, b) => a.timestamp - b.timestamp)

        // Remove entries if we have too many or total size is too large
        const sizeLimit = 5 * 1024 * 1024 // 5MB limit
        let removed = 0

        while (entries.length > CACHE_CONFIG.MAX_ENTRIES || totalSize > sizeLimit) {
            const oldest = entries.shift()
            if (oldest) {
                localStorage.removeItem(oldest.key)
                totalSize -= oldest.size
                removed++
            } else {
                break
            }
        }

        if (removed > 0) {
            console.log(`[CACHE CLEANUP] Removed ${removed} old entries`)
        }

        updateStats()
        return removed

    } catch (e) {
        console.warn('Cache cleanup error:', e)
        return 0
    }
}

/**
 * Update cache statistics
 */
function updateStats(): void {
    try {
        const keys = Object.keys(localStorage).filter(k => k.startsWith('cache_'))
        const entries: CacheEntry[] = []
        let totalSize = 0

        for (const key of keys) {
            const data = localStorage.getItem(key)
            if (data) {
                totalSize += new Blob([data]).size
                try {
                    const entry: CacheEntry = JSON.parse(data)
                    entries.push(entry)
                } catch (e) {
                    // Skip invalid entries
                }
            }
        }

        const timestamps = entries.map(e => e.timestamp)
        const oldest = timestamps.length > 0 ? Math.min(...timestamps) : null
        const newest = timestamps.length > 0 ? Math.max(...timestamps) : null

        const totalRequests = hits + misses
        const hitRate = totalRequests > 0 ? (hits / totalRequests) * 100 : 0

        cacheStats = {
            totalEntries: entries.length,
            totalSize,
            oldestEntry: oldest,
            newestEntry: newest,
            hitRate
        }
    } catch (e) {
        console.warn('Stats update error:', e)
    }
}

/**
 * Get cache statistics
 */
export function getCacheStats(): CacheStats {
    updateStats()
    return { ...cacheStats }
}

/**
 * Pre-warm cache for multiple companies
 */
export async function preWarmCache(
    companies: Array<{ name: string; phases?: string; framework?: string }>,
    onProgress?: (completed: number, total: number) => void
): Promise<number> {
    let warmed = 0

    for (let i = 0; i < companies.length; i++) {
        const company = companies[i]
        const key = generateCacheKey(company.name, {
            phases: company.phases,
            framework: company.framework
        })

        // Check if already cached and fresh
        const existing = getCache(key)
        if (existing) {
            continue
        }

        try {
            // Trigger cache warming via API
            const params = new URLSearchParams()
            if (company.phases) params.append('phases', company.phases)
            if (company.framework && company.framework !== 'balanced') {
                params.append('framework', company.framework)
            }

            const response = await fetch(`/api/analyze?${params.toString()}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ company_name: company.name }),
                priority: 'low'
            })

            if (response.ok) {
                const data = await response.json()
                setCache(key, data, { warmed: true })
                warmed++
            }
        } catch (e) {
            // Silent fail for cache warming
            console.log(`[PRE-WARM] Failed for ${company.name}`)
        }

        if (onProgress) {
            onProgress(i + 1, companies.length)
        }
    }

    return warmed
}

/**
 * Export cache data for backup/restore
 */
export function exportCache(): Record<string, CacheEntry> {
    const exportData: Record<string, CacheEntry> = {}

    const keys = Object.keys(localStorage).filter(k => k.startsWith('cache_'))
    for (const key of keys) {
        const data = localStorage.getItem(key)
        if (data) {
            try {
                const entry: CacheEntry = JSON.parse(data)
                exportData[key] = entry
            } catch (e) {
                // Skip invalid entries
            }
        }
    }

    return exportData
}

/**
 * Import cache data
 */
export function importCache(data: Record<string, CacheEntry>): number {
    let imported = 0

    for (const [key, entry] of Object.entries(data)) {
        try {
            localStorage.setItem(key, JSON.stringify(entry))
            imported++
        } catch (e) {
            console.warn(`Failed to import cache entry ${key}:`, e)
        }
    }

    updateStats()
    return imported
}

// Auto-cleanup on module load
if (typeof window !== 'undefined') {
    // Run cleanup every hour
    setInterval(() => {
        cleanupOldEntries()
    }, CACHE_CONFIG.CLEANUP_INTERVAL)

    // Initial stats update
    updateStats()
}