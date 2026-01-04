import { NextRequest, NextResponse } from 'next/server';
import path from 'path';

// ============================================================
// SECURITY: Input Validation & Sanitization
// ============================================================

const COMPANY_NAME_PATTERN = /^[a-zA-Z0-9\s.,&'()-]+$/;
const MAX_COMPANY_NAME_LENGTH = 100;
const MIN_COMPANY_NAME_LENGTH = 2;

// ============================================================
// MEMORY LEAK FIX: Rate limiting with automatic cleanup
// ============================================================
interface RateLimitRecord {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private map: Map<string, RateLimitRecord> = new Map();
  private cleanupInterval: NodeJS.Timeout | null = null;
  private readonly windowMs: number;
  private readonly maxRequests: number;
  
  constructor(windowMs: number = 60000, maxRequests: number = 20) {
    this.windowMs = windowMs;
    this.maxRequests = maxRequests;
    this.startCleanup();
  }
  
  // Automatic cleanup every 5 minutes to prevent memory leak
  private startCleanup() {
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
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }
  
  check(ip: string): boolean {
    const now = Date.now();
    const record = this.map.get(ip);
    
    if (!record || now > record.resetTime) {
      this.map.set(ip, { count: 1, resetTime: now + this.windowMs });
      return true;
    }
    
    if (record.count >= this.maxRequests) {
      return false;
    }
    
    record.count++;
    return true;
  }
}

// Single instance with automatic cleanup
const rateLimiter = new RateLimiter(60000, 20);

function sanitizeCompanyName(name: string): string | null {
  if (!name || typeof name !== 'string') return null;
  
  const trimmed = name.trim().replace(/\s+/g, ' ');
  
  if (trimmed.length < MIN_COMPANY_NAME_LENGTH || trimmed.length > MAX_COMPANY_NAME_LENGTH) {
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

function sanitizeFilename(name: string): string {
  // Remove everything except alphanumeric and spaces, replace spaces with underscores
  return name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_').substring(0, 50) || 'unknown';
}

function getClientIP(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() 
    || request.headers.get('x-real-ip') 
    || 'unknown';
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting with automatic cleanup
    const clientIP = getClientIP(request);
    if (!rateLimiter.check(clientIP)) {
      return NextResponse.json(
        { error: 'Too many requests. Please slow down.' },
        { status: 429 }
      );
    }
    
    const body = await request.json();
    const { query } = body;

    // SECURITY: Validate and sanitize input
    const companyName = sanitizeCompanyName(query);
    
    if (!companyName) {
      return NextResponse.json(
        { error: 'Invalid query. Use only letters, numbers, and basic punctuation.' },
        { status: 400 }
      );
    }

    // SECURITY: Create safe filename (prevents path traversal)
    const safeName = sanitizeFilename(companyName);

    // Check if we have existing analysis
    const logsDir = path.join(process.cwd(), '..', 'logs');
    const assessmentPath = path.join(logsDir, `${safeName}_assessment.json`);

    const fs = await import('fs/promises');
    
    try {
      await fs.access(assessmentPath);
      // Assessment exists - load the score
      const data = await fs.readFile(assessmentPath, 'utf-8');
      const assessment = JSON.parse(data);
      return NextResponse.json({
        id: safeName,
        name: companyName,
        status: 'analyzed',
        score: assessment.overall_ethics_rating,
        sector: assessment.sector
      });
    } catch {
      // No existing assessment
      return NextResponse.json({
        id: safeName,
        name: companyName,
        status: 'new'
      });
    }
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
