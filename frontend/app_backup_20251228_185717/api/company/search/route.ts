import { NextRequest, NextResponse } from 'next/server';
import path from 'path';

// ============================================================
// SECURITY: Input Validation & Sanitization
// ============================================================

const COMPANY_NAME_PATTERN = /^[a-zA-Z0-9\s.,&'()-]+$/;
const MAX_COMPANY_NAME_LENGTH = 100;
const MIN_COMPANY_NAME_LENGTH = 2;

// Rate limiting
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 20; // 20 searches per minute (more lenient for search)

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

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (record.count >= RATE_LIMIT_MAX) return false;
  record.count++;
  return true;
}

function getClientIP(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() 
    || request.headers.get('x-real-ip') 
    || 'unknown';
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = getClientIP(request);
    if (!checkRateLimit(clientIP)) {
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
