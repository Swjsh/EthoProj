# EthoScan Security Documentation

**Version:** 1.0  
**Last Updated:** December 28, 2025  
**Security Contact:** [Your IT Team]

---

## Executive Summary

EthoScan implements defense-in-depth security following **OWASP Top 10**, **NIST Cybersecurity Framework**, and industry best practices. This document outlines security controls, architecture decisions, and compliance measures.

---

## Table of Contents

1. [Security Architecture](#security-architecture)
2. [Authentication & Authorization](#authentication--authorization)
3. [Input Validation](#input-validation)
4. [API Security](#api-security)
5. [Data Protection](#data-protection)
6. [Secrets Management](#secrets-management)
7. [Rate Limiting & DoS Protection](#rate-limiting--dos-protection)
8. [Logging & Monitoring](#logging--monitoring)
9. [Dependency Security](#dependency-security)
10. [Security Checklist](#security-checklist)
11. [Incident Response](#incident-response)

---

## Security Architecture

### Defense in Depth Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    LAYER 1: NETWORK                         │
│  • Security Headers (CSP, HSTS, X-Frame-Options)            │
│  • Rate Limiting (per-IP, per-endpoint)                     │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                  LAYER 2: APPLICATION                       │
│  • Input Validation (whitelist approach)                    │
│  • Output Encoding                                          │
│  • Parameterized Queries                                    │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                    LAYER 3: DATA                            │
│  • Environment Variables for Secrets                        │
│  • Secure Logging (sensitive data redaction)                │
│  • File Path Sanitization                                   │
└─────────────────────────────────────────────────────────────┘
```

### Component Security

| Component | Technology | Security Controls |
|-----------|------------|-------------------|
| Frontend | Next.js 14 | CSP, XSS Protection, CSRF tokens |
| API Routes | Next.js API | Input validation, rate limiting |
| Backend | Python 3.13 | Input sanitization, secure subprocess |
| LLM Service | Groq API | API key from env, token limits |
| Scraper | DuckDuckGo | Rate limiting, URL validation |

---

## Authentication & Authorization

### Current State
- **Authentication:** Not implemented (single-user local application)
- **Authorization:** File-system based (logs directory)

### Production Recommendations
```typescript
// Implement NextAuth.js for production
// See: https://next-auth.js.org/

// Required additions:
// 1. User authentication (OAuth, credentials)
// 2. Session management (JWT with rotation)
// 3. Role-based access control
// 4. API key authentication for programmatic access
```

---

## Input Validation

### Validation Rules

All user input is validated using a **whitelist approach**:

```python
# src/security.py - Company Name Validation

COMPANY_NAME_PATTERN = re.compile(r'^[a-zA-Z0-9\s\.\,\&\'\-\(\)]+$')
MAX_COMPANY_NAME_LENGTH = 100
MIN_COMPANY_NAME_LENGTH = 2

# Blocked patterns (injection prevention)
INJECTION_PATTERNS = [
    r'[<>]',                    # HTML/XML injection
    r'[\x00-\x1f\x7f-\x9f]',   # Control characters
    r'javascript:',             # XSS
    r'[|;&$`]',                # Shell metacharacters
    r'\.\.',                    # Path traversal
    r'(?:union|select|insert)', # SQL injection
]
```

### Validation Points

| Input | Location | Validation |
|-------|----------|------------|
| Company Name | CLI args | `sanitize_company_name()` |
| Company Name | API route | TypeScript validation + Python |
| URL Parameter | `/company/[id]` | Regex whitelist |
| File Path | Log writing | `sanitize_filename()` |
| External URLs | Scraper | Protocol whitelist (http/https only) |

### Example: Blocked Inputs

```
❌ <script>alert('xss')</script>  → HTML injection
❌ Company; rm -rf /               → Command injection
❌ ../../../etc/passwd             → Path traversal
❌ Company\x00Name                 → Null byte injection
❌ ' OR '1'='1                     → SQL injection
```

---

## API Security

### Security Headers (next.config.ts)

```typescript
headers: [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "default-src 'self'..." },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=()...' },
]
```

### API Endpoint Security

| Endpoint | Method | Rate Limit | Auth Required |
|----------|--------|------------|---------------|
| `/api/company/search` | POST | 20/min | No |
| `/api/company/[id]/analyze` | POST | 5/min | No |
| `/api/company/[id]/summary` | GET | 30/min | No |
| `/api/company/[id]/report` | GET | 30/min | No |

### Subprocess Security

The frontend spawns Python processes. Security controls:

```typescript
// SECURITY: shell: false prevents command injection
const pythonProcess = spawn(venvPython, [
  'main.py',
  companyName,  // Already sanitized
  '--provider', 'groq',
  '--limit', '5'
], {
  cwd: srcDir,
  shell: false,  // CRITICAL: Prevents shell injection
  env: { ...process.env }
});
```

---

## Data Protection

### Sensitive Data Handling

| Data Type | Storage | Protection |
|-----------|---------|------------|
| API Keys | Environment variables | Never in code or logs |
| User Queries | Memory only | Not persisted |
| Analysis Results | JSON files | Local filesystem |
| Logs | Text files | Sensitive data redacted |

### Secure Logging

```python
# src/security.py - SecureFormatter

class SecureFormatter(logging.Formatter):
    SENSITIVE_PATTERNS = [
        (r'api[_-]?key["\']?\s*[:=]\s*["\']?([a-zA-Z0-9_-]{20,})', 
         r'api_key=***REDACTED***'),
        (r'(gsk_[a-zA-Z0-9]{20,})', r'***GROQ_KEY_REDACTED***'),
        (r'(sk-[a-zA-Z0-9]{20,})', r'***OPENAI_KEY_REDACTED***'),
    ]
```

### File System Security

```python
# Path traversal prevention
def sanitize_filename(name: str) -> str:
    safe = re.sub(r'[^a-zA-Z0-9\s]', '', name)
    safe = safe.replace(' ', '_')[:50]
    return safe or "unknown"

# All file operations use sanitized paths
assessment_file = os.path.join(LOGS_DIR, f"{safe_name}_assessment.json")
```

---

## Secrets Management

### Environment Variables

```bash
# .env (NEVER commit to version control)
GROQ_API_KEY=gsk_xxxxxxxxxxxxx
SECRET_KEY=64_char_random_hex_string
APP_ENV=development
```

### API Key Validation

```python
# src/security.py
def validate_api_key(key: str, key_type: str) -> bool:
    # Minimum length check
    if len(key) < 20:
        return False
    
    # Placeholder detection
    placeholders = ['your_', 'xxx', 'placeholder', 'change_this']
    if any(p in key.lower() for p in placeholders):
        return False
    
    return True
```

### Git Security

```gitignore
# .gitignore - Secrets protection
.env
.env.local
.env*.local
vault/
*.key
*.pem
```

---

## Rate Limiting & DoS Protection

### Multi-Tier Rate Limiting

```
┌─────────────────────────────────────────────────────────────┐
│                  RATE LIMIT TIERS                           │
├─────────────────────────────────────────────────────────────┤
│  Per-IP Limits (Frontend API)                               │
│  • Search: 20 requests/minute                               │
│  • Analyze: 5 requests/minute                               │
│  • Summary: 30 requests/minute                              │
├─────────────────────────────────────────────────────────────┤
│  Global Limits (LLM API)                                    │
│  • RPM: 25 requests/minute                                  │
│  • RPD: 900 requests/day                                    │
│  • Tokens: 100K/day (primary), 500K/day (fallback)          │
└─────────────────────────────────────────────────────────────┘
```

### Implementation

```python
# src/security.py - SecureRateLimiter
class SecureRateLimiter:
    def is_allowed(self, identifier: str) -> tuple[bool, str]:
        rpm = sum(1 for t in requests if t > minute_ago)
        rph = sum(1 for t in requests if t > hour_ago)
        rpd = sum(1 for t in requests if t > day_ago)
        
        if rpm >= self.rpm_limit:
            return False, "Rate limit exceeded"
        # ... additional checks
```

### Automatic Model Fallback

```python
# src/llm_service.py - Token conservation
def should_use_fallback(self) -> bool:
    # Switch to cheaper model at 80% token usage
    return self.daily_tokens > 80000
```

---

## Logging & Monitoring

### Log Files

| File | Contents | Retention |
|------|----------|-----------|
| `logs/app.log` | Application events | 30 days |
| `logs/api_requests.log` | API access logs | 7 days |
| `logs/rate_limiter_state.json` | Rate limit state | Session |

### Log Format

```
2025-12-28 10:30:45 - main - INFO - [abc123] Starting analysis for: Nike
2025-12-28 10:30:46 - security - WARNING - Rate limit warning for IP: 192.168.x.x
2025-12-28 10:30:47 - llm_service - INFO - API key: gsk_...7FMS (REDACTED)
```

### Security Events to Monitor

- [ ] Failed input validation attempts
- [ ] Rate limit violations
- [ ] API key validation failures
- [ ] Unusual request patterns

---

## Dependency Security

### Automated Scanning

```bash
# Run security audit
pip install safety bandit

# Check for vulnerable dependencies
safety check -r requirements.txt

# Static security analysis
bandit -r src/ -f json -o security_report.json
```

### Current Dependencies (Security-Critical)

| Package | Version | Purpose | CVE Status |
|---------|---------|---------|------------|
| cryptography | >=41.0.7 | Crypto primitives | Clean |
| certifi | >=2023.11.17 | CA certificates | Clean |
| pydantic | >=2.5.0 | Data validation | Clean |
| requests | >=2.31.0 | HTTP client | Clean |

### Update Policy

- **Critical CVEs:** Patch within 24 hours
- **High CVEs:** Patch within 7 days
- **Medium/Low CVEs:** Next release cycle

---

## Security Checklist

### Pre-Deployment

- [x] Remove all hardcoded credentials
- [x] Implement input validation on all endpoints
- [x] Add security headers to Next.js config
- [x] Configure rate limiting
- [x] Set up secure logging
- [x] Create .gitignore for sensitive files
- [x] Document security architecture

### Production Deployment

- [ ] Enable HTTPS only (HSTS header)
- [ ] Configure WAF rules
- [ ] Set up monitoring/alerting
- [ ] Implement authentication
- [ ] Add API key rotation
- [ ] Configure backup encryption
- [ ] Perform penetration testing

---

## Incident Response

### Security Issue Reporting

1. **DO NOT** commit fixes that reveal the vulnerability
2. Document the issue privately
3. Assess impact and affected data
4. Develop and test fix in isolated environment
5. Deploy fix and monitor

### Contact

- **Security Issues:** security@[yourdomain].com
- **Bug Reports:** GitHub Issues (non-security only)

---

## Compliance Notes

### Standards Alignment

| Standard | Status | Notes |
|----------|--------|-------|
| OWASP Top 10 | Partial | Input validation, injection prevention |
| NIST CSF | Partial | Identify, Protect, Detect implemented |
| GDPR | N/A | No PII collected |
| SOC 2 | N/A | Not applicable for local tool |

---

## Appendix: Security Testing Commands

```bash
# Run all security checks
cd /path/to/EthoScan

# Python security scan
python -m bandit -r src/ -ll

# Dependency vulnerability check
python -m safety check

# Test input validation
python -c "from src.security import sanitize_company_name; print(sanitize_company_name('<script>alert(1)</script>'))"
# Output: None (blocked)

# Verify environment
python -c "from src.security import validate_environment; print(validate_environment())"
```

---

*This document should be reviewed and updated quarterly or after any security incident.*
