import { NextRequest, NextResponse } from 'next/server';
import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs/promises';

// ============================================================
// SECURITY: Input Validation & Sanitization
// ============================================================

const COMPANY_NAME_PATTERN = /^[a-zA-Z0-9\s.,&'()-]+$/;
const MAX_COMPANY_NAME_LENGTH = 100;
const MIN_COMPANY_NAME_LENGTH = 2;

// ============================================================
// MEMORY LEAK FIX #1: Rate limiting with automatic cleanup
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
  
  constructor(windowMs: number = 60000, maxRequests: number = 5) {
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
  
  check(ip: string): { allowed: boolean; retryAfter?: number } {
    const now = Date.now();
    const record = this.map.get(ip);
    
    if (!record || now > record.resetTime) {
      this.map.set(ip, { count: 1, resetTime: now + this.windowMs });
      return { allowed: true };
    }
    
    if (record.count >= this.maxRequests) {
      return { 
        allowed: false, 
        retryAfter: Math.ceil((record.resetTime - now) / 1000) 
      };
    }
    
    record.count++;
    return { allowed: true };
  }
}

// Single instance with automatic cleanup
const rateLimiter = new RateLimiter(60000, 5);

// ============================================================
// MEMORY LEAK FIX #2: Track active processes for cleanup
// ============================================================
const activeProcesses: Set<ChildProcess> = new Set();

// Cleanup on process exit
if (typeof process !== 'undefined') {
  const cleanup = () => {
    for (const proc of activeProcesses) {
      try {
        killProcessTree(proc);
      } catch {
        // Ignore errors during cleanup
      }
    }
    activeProcesses.clear();
  };
  
  process.on('exit', cleanup);
  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

// ============================================================
// MEMORY LEAK FIX #3: Proper Windows process termination
// ============================================================
function killProcessTree(proc: ChildProcess): void {
  if (!proc.pid) return;
  
  try {
    if (process.platform === 'win32') {
      // On Windows, use taskkill to kill the entire process tree
      // This prevents orphaned Python processes
      spawn('taskkill', ['/pid', proc.pid.toString(), '/f', '/t'], {
        detached: true,
        stdio: 'ignore'
      });
    } else {
      // On Unix, kill the process group
      try {
        process.kill(-proc.pid, 'SIGKILL');
      } catch {
        proc.kill('SIGKILL');
      }
    }
  } catch {
    // Fallback: try regular kill
    try {
      proc.kill('SIGKILL');
    } catch {
      // Process may already be dead
    }
  }
}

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
  
  // SECURITY: Rate limiting with automatic cleanup
  const rateCheck = rateLimiter.check(clientIP);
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
    
    // MEMORY LEAK FIX: Use detached: false and track the process
    const pythonProcess = spawn(venvPython, [
      'main.py',
      companyName,
      '--provider', 'groq',
      '--limit', '5'
    ], {
      cwd: srcDir,
      shell: false,
      detached: false, // Don't detach - we need to track it
      env: { ...process.env },
      windowsHide: true // Hide console window on Windows
    });

    // Track this process
    activeProcesses.add(pythonProcess);

    let stdout = '';
    let stderr = '';
    let isResolved = false;
    
    // Helper to resolve only once
    const resolveOnce = (response: NextResponse) => {
      if (isResolved) return;
      isResolved = true;
      
      // Remove from active processes
      activeProcesses.delete(pythonProcess);
      
      resolve(response);
    };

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
        resolveOnce(NextResponse.json({
          success: true,
          message: 'Analysis complete',
          output: stdout
        }));
      } else {
        resolveOnce(NextResponse.json(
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
      
      resolveOnce(NextResponse.json(
        { 
          success: false, 
          error: 'Failed to start analysis',
          details: error.message
        },
        { status: 500 }
      ));
    });

    // MEMORY LEAK FIX: Proper timeout with process tree termination
    const timeout = setTimeout(() => {
      // Kill entire process tree (important on Windows!)
      killProcessTree(pythonProcess);
      
      resolveOnce(NextResponse.json(
        { success: false, error: 'Analysis timed out after 3 minutes' },
        { status: 504 }
      ));
    }, 180000); // 3 minutes

    // Clear timeout if process completes normally
    pythonProcess.on('close', () => {
      clearTimeout(timeout);
    });
  });
}
