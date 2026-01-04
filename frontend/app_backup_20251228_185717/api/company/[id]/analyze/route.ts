import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs/promises';

// ============================================================
// SECURITY: Input Validation & Sanitization
// ============================================================

const COMPANY_NAME_PATTERN = /^[a-zA-Z0-9\s.,&'()-]+$/;
const MAX_COMPANY_NAME_LENGTH = 100;
const MIN_COMPANY_NAME_LENGTH = 2;

// Rate limiting (in-memory for single instance, use Redis for production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX = 5; // 5 requests per minute per IP

function sanitizeCompanyName(name: string): string | null {
  if (!name || typeof name !== 'string') return null;
  
  // Trim and normalize whitespace
  const trimmed = name.trim().replace(/\s+/g, ' ');
  
  // Length validation
  if (trimmed.length < MIN_COMPANY_NAME_LENGTH || trimmed.length > MAX_COMPANY_NAME_LENGTH) {
    return null;
  }
  
  // Whitelist validation - only allow safe characters
  if (!COMPANY_NAME_PATTERN.test(trimmed)) {
    return null;
  }
  
  // Block obvious injection attempts
  const blocked = ['<', '>', ';', '|', '&', '$', '`', '\\', '\x00', '..'];
  for (const char of blocked) {
    if (trimmed.includes(char)) return null;
  }
  
  return trimmed;
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return { allowed: true };
  }
  
  if (record.count >= RATE_LIMIT_MAX) {
    return { 
      allowed: false, 
      retryAfter: Math.ceil((record.resetTime - now) / 1000) 
    };
  }
  
  record.count++;
  return { allowed: true };
}

function getClientIP(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() 
    || request.headers.get('x-real-ip') 
    || 'unknown';
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const timestamp = new Date().toISOString();
  const clientIP = getClientIP(request);
  
  // SECURITY: Rate limiting
  const rateCheck = checkRateLimit(clientIP);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Rate limit exceeded. Please try again later.',
        retryAfter: rateCheck.retryAfter
      },
      { 
        status: 429,
        headers: { 'Retry-After': String(rateCheck.retryAfter) }
      }
    );
  }
  
  // SECURITY: Sanitize company name from URL parameter
  const rawName = id.replace(/_/g, ' ');
  const companyName = sanitizeCompanyName(rawName);
  
  if (!companyName) {
    return NextResponse.json(
      { 
        success: false, 
        error: 'Invalid company name. Use only letters, numbers, and basic punctuation.' 
      },
      { status: 400 }
    );
  }
  
  // Log to file (no sensitive data)
  const logsDir = path.join(process.cwd(), '..', 'logs');
  const apiLogPath = path.join(logsDir, 'api_requests.log');
  
  // SECURITY: Don't log full company name in case of injection attempts
  const logEntry = `[${timestamp}] ANALYZE REQUEST from ${clientIP}: ${companyName.substring(0, 50)}\n`;
  await fs.appendFile(apiLogPath, logEntry).catch(() => {});

  return new Promise<NextResponse>((resolve) => {
    const srcDir = path.join(process.cwd(), '..', 'src');
    const venvPython = path.join(process.cwd(), '..', 'venv', 'Scripts', 'python.exe');
    
    // Run the Python CLI with groq provider
    const pythonProcess = spawn(venvPython, [
      'main.py',
      companyName,
      '--provider', 'groq',
      '--limit', '5'
    ], {
      cwd: srcDir,
      shell: false,
      env: { ...process.env }
    });

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', async (code) => {
      const resultLog = `[${new Date().toISOString()}] ANALYZE RESULT: ${companyName} - code: ${code}\nSTDOUT: ${stdout.slice(0, 500)}\nSTDERR: ${stderr.slice(0, 500)}\n---\n`;
      await fs.appendFile(apiLogPath, resultLog).catch(() => {});
      
      if (code === 0) {
        resolve(NextResponse.json({
          success: true,
          message: 'Analysis complete',
          output: stdout
        }));
      } else {
        resolve(NextResponse.json(
          { 
            success: false, 
            error: 'Analysis failed',
            details: stderr || stdout,
            code: code
          },
          { status: 500 }
        ));
      }
    });

    pythonProcess.on('error', async (error) => {
      const errorLog = `[${new Date().toISOString()}] ANALYZE ERROR: ${companyName} - ${error.message}\n---\n`;
      await fs.appendFile(apiLogPath, errorLog).catch(() => {});
      
      resolve(NextResponse.json(
        { 
          success: false, 
          error: 'Failed to start analysis',
          details: error.message
        },
        { status: 500 }
      ));
    });

    // Timeout after 180 seconds (3 minutes)
    setTimeout(() => {
      pythonProcess.kill();
      resolve(NextResponse.json(
        { success: false, error: 'Analysis timed out' },
        { status: 504 }
      ));
    }, 180000);
  });
}
