/**
 * Shared Rate Limiter with automatic memory cleanup
 * Prevents duplicate implementations across API routes
 */

interface RateLimitRecord {
    count: number;
    resetTime: number;
}

interface RateLimitResult {
    allowed: boolean;
    retryAfter?: number;
}

export class RateLimiter {
    private map: Map<string, RateLimitRecord> = new Map();
    private cleanupInterval: ReturnType<typeof setInterval> | null = null;
    private readonly windowMs: number;
    private readonly maxRequests: number;

    constructor(windowMs: number = 60000, maxRequests: number = 10) {
        this.windowMs = windowMs;
        this.maxRequests = maxRequests;
        this.startCleanup();
    }

    /**
     * Automatic cleanup every 5 minutes to prevent memory leak
     */
    private startCleanup(): void {
        if (this.cleanupInterval) return;

        this.cleanupInterval = setInterval(() => {
            const now = Date.now();
            for (const [key, record] of this.map.entries()) {
                if (now > record.resetTime) {
                    this.map.delete(key);
                }
            }
        }, 5 * 60 * 1000); // Clean every 5 minutes

        // Don't block process exit
        if (typeof this.cleanupInterval === 'object' && 'unref' in this.cleanupInterval) {
            (this.cleanupInterval as NodeJS.Timeout).unref();
        }
    }

    /**
     * Check if request is allowed for given identifier.
     * Optionally override the default maxRequests.
     */
    check(identifier: string, maxOverride?: number): RateLimitResult {
        const now = Date.now();
        const record = this.map.get(identifier);
        const currentMax = maxOverride ?? this.maxRequests;

        if (!record || now > record.resetTime) {
            this.map.set(identifier, { count: 1, resetTime: now + this.windowMs });
            return { allowed: true };
        }

        if (record.count >= currentMax) {
            return {
                allowed: false,
                retryAfter: Math.ceil((record.resetTime - now) / 1000)
            };
        }

        record.count++;
        return { allowed: true };
    }

    /**
     * Simple boolean check (backwards compatible)
     */
    isAllowed(identifier: string): boolean {
        return this.check(identifier).allowed;
    }

    /**
     * Get current count for an identifier
     */
    getCount(identifier: string): number {
        const record = this.map.get(identifier);
        if (!record || Date.now() > record.resetTime) return 0;
        return record.count;
    }

    /**
     * Clean up interval on shutdown
     */
    destroy(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
            this.cleanupInterval = null;
        }
        this.map.clear();
    }
}

// ============================================================
// Pre-configured rate limiters for different endpoints
// ============================================================

/** Search endpoint: 20 requests per minute per IP */
export const searchRateLimiter = new RateLimiter(60000, 20);

/** Analyze endpoint: 5 requests per minute per IP (more expensive) */
export const analyzeRateLimiter = new RateLimiter(60000, 5);

// ============================================================
// Utility functions
// ============================================================

/**
 * Extract client IP from Next.js request
 */
export function getClientIP(request: Request): string {
    const headers = request.headers;
    return headers.get('x-forwarded-for')?.split(',')[0]?.trim()
        || headers.get('x-real-ip')
        || 'unknown';
}

/**
 * Sanitize company name for security
 */
export function sanitizeCompanyName(name: string): string | null {
    if (!name || typeof name !== 'string') return null;

    const COMPANY_NAME_PATTERN = /^[a-zA-Z0-9\s.,&'()-]+$/;
    const MAX_LENGTH = 100;
    const MIN_LENGTH = 2;

    const trimmed = name.trim().replace(/\s+/g, ' ');

    if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
        return null;
    }

    if (!COMPANY_NAME_PATTERN.test(trimmed)) {
        return null;
    }

    // Block injection attempts
    const blocked = ['<', '>', ';', '|', '&', '$', '`', '\\', '\x00', '..'];
    for (const char of blocked) {
        if (trimmed.includes(char)) return null;
    }

    return trimmed;
}

/**
 * Create safe filename from company name
 */
export function sanitizeFilename(name: string): string {
    return name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_').substring(0, 50) || 'unknown';
}
