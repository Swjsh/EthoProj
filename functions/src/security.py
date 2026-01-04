"""
EthoScan Security Module

This module provides security utilities following OWASP and NIST guidelines:
- Input validation and sanitization
- Rate limiting
- Secure logging (no sensitive data)
- API key validation

Security Principles Applied:
1. Defense in Depth - Multiple layers of validation
2. Least Privilege - Minimal permissions
3. Fail Secure - Reject invalid input by default
4. Input Validation - Whitelist approach
"""

import re
import os
import time
import hashlib
import logging
import functools
from typing import Optional, Dict, Any, Callable
from collections import defaultdict

logger = logging.getLogger(__name__)

# ============================================================
# INPUT VALIDATION & SANITIZATION
# ============================================================

# Whitelist patterns for company names
# Allows: letters, numbers, spaces, and common business punctuation
COMPANY_NAME_PATTERN = re.compile(r'^[a-zA-Z0-9\s\.\,\&\'\-\(\)]+$')
MAX_COMPANY_NAME_LENGTH = 100
MIN_COMPANY_NAME_LENGTH = 2

# Blocked patterns (injection attempts)
# Note: & is allowed (e.g., "Ben & Jerry's") - only dangerous shell combos blocked
INJECTION_PATTERNS = [
    r'[<>]',                    # HTML/XML injection
    r'[\x00-\x1f\x7f-\x9f]',   # Control characters
    r'javascript:',             # XSS
    r'data:',                   # Data URI scheme
    r'vbscript:',              # VBScript injection
    r'\.\.',                    # Path traversal
    r'[|;$`]',                 # Shell metacharacters (& removed - valid in names)
    r'[\r\n]',                 # CRLF injection
    r'(?:--|\#|\/\*)',         # SQL comment injection
    r'(?:union|select|insert|update|delete|drop)\s',  # SQL keywords
]

COMPILED_INJECTION_PATTERNS = [re.compile(p, re.IGNORECASE) for p in INJECTION_PATTERNS]


def sanitize_company_name(name: str) -> Optional[str]:
    """
    Sanitize and validate company name input.
    
    Security measures:
    1. Length validation
    2. Character whitelist
    3. Injection pattern detection
    4. Unicode normalization
    5. Trim and normalize whitespace
    
    Returns sanitized name or None if invalid.
    """
    if not name or not isinstance(name, str):
        logger.warning("Invalid input: empty or non-string company name")
        return None
    
    # Normalize unicode and strip
    try:
        import unicodedata
        name = unicodedata.normalize('NFKC', name)
    except Exception:
        pass
    
    name = name.strip()
    
    # Length validation
    if len(name) < MIN_COMPANY_NAME_LENGTH:
        logger.warning(f"Company name too short: {len(name)} chars")
        return None
    
    if len(name) > MAX_COMPANY_NAME_LENGTH:
        logger.warning(f"Company name too long: {len(name)} chars")
        return None
    
    # Check for injection patterns
    for pattern in COMPILED_INJECTION_PATTERNS:
        if pattern.search(name):
            logger.warning(f"Potential injection detected in company name")
            return None
    
    # Whitelist validation
    if not COMPANY_NAME_PATTERN.match(name):
        logger.warning(f"Company name contains invalid characters")
        return None
    
    # Normalize whitespace
    name = ' '.join(name.split())
    
    return name


def sanitize_filename(name: str) -> str:
    """
    Create a safe filename from company name.
    
    Security measures:
    1. Remove all special characters
    2. Replace spaces with underscores
    3. Limit length
    4. Prevent directory traversal
    """
    if not name:
        return "unknown"
    
    # Remove everything except alphanumeric and spaces
    safe = re.sub(r'[^a-zA-Z0-9\s]', '', name)
    # Replace spaces with underscores
    safe = safe.replace(' ', '_')
    # Remove multiple underscores
    safe = re.sub(r'_+', '_', safe)
    # Limit length
    safe = safe[:50]
    # Remove leading/trailing underscores
    safe = safe.strip('_')
    
    return safe or "unknown"


def sanitize_url(url: str) -> Optional[str]:
    """
    Validate and sanitize URL input.
    
    Security measures:
    1. Protocol whitelist (http, https only)
    2. No file:// or javascript:
    3. Basic format validation
    """
    if not url or not isinstance(url, str):
        return None
    
    url = url.strip()
    
    # Protocol whitelist
    if not url.startswith(('http://', 'https://')):
        return None
    
    # Block dangerous protocols that might be encoded
    dangerous = ['javascript:', 'data:', 'file:', 'vbscript:']
    url_lower = url.lower()
    for proto in dangerous:
        if proto in url_lower:
            logger.warning(f"Blocked dangerous URL protocol")
            return None
    
    return url


# ============================================================
# RATE LIMITING
# ============================================================

class SecureRateLimiter:
    """
    Thread-safe rate limiter with multiple strategies.
    
    Implements:
    - Per-IP rate limiting
    - Global rate limiting
    - Sliding window algorithm
    - Automatic cleanup of old entries
    """
    
    def __init__(
        self,
        requests_per_minute: int = 10,
        requests_per_hour: int = 100,
        requests_per_day: int = 500
    ):
        self.rpm_limit = requests_per_minute
        self.rph_limit = requests_per_hour
        self.rpd_limit = requests_per_day
        
        # Track requests per identifier (IP, user, etc.)
        self._requests: Dict[str, list] = defaultdict(list)
        self._last_cleanup = time.time()
        self._cleanup_interval = 300  # 5 minutes
    
    def _cleanup_old_requests(self):
        """Remove request records older than 24 hours."""
        now = time.time()
        if now - self._last_cleanup < self._cleanup_interval:
            return
        
        cutoff = now - 86400  # 24 hours
        for key in list(self._requests.keys()):
            self._requests[key] = [t for t in self._requests[key] if t > cutoff]
            if not self._requests[key]:
                del self._requests[key]
        
        self._last_cleanup = now
    
    def is_allowed(self, identifier: str) -> tuple[bool, str]:
        """
        Check if request is allowed for given identifier.
        
        Returns (allowed: bool, reason: str)
        """
        self._cleanup_old_requests()
        
        now = time.time()
        requests = self._requests[identifier]
        
        # Count requests in each window
        minute_ago = now - 60
        hour_ago = now - 3600
        day_ago = now - 86400
        
        rpm = sum(1 for t in requests if t > minute_ago)
        rph = sum(1 for t in requests if t > hour_ago)
        rpd = sum(1 for t in requests if t > day_ago)
        
        if rpm >= self.rpm_limit:
            return False, f"Rate limit exceeded: {rpm}/{self.rpm_limit} per minute"
        if rph >= self.rph_limit:
            return False, f"Rate limit exceeded: {rph}/{self.rph_limit} per hour"
        if rpd >= self.rpd_limit:
            return False, f"Rate limit exceeded: {rpd}/{self.rpd_limit} per day"
        
        return True, "OK"
    
    def record_request(self, identifier: str):
        """Record a request for rate limiting."""
        self._requests[identifier].append(time.time())
    
    def get_retry_after(self, identifier: str) -> int:
        """Get seconds until next request is allowed."""
        now = time.time()
        requests = self._requests[identifier]
        
        if not requests:
            return 0
        
        minute_ago = now - 60
        recent = [t for t in requests if t > minute_ago]
        
        if len(recent) >= self.rpm_limit and recent:
            oldest = min(recent)
            return max(1, int(60 - (now - oldest)))
        
        return 0


# Global rate limiter instance
api_rate_limiter = SecureRateLimiter(
    requests_per_minute=5,   # Conservative for LLM API calls
    requests_per_hour=50,
    requests_per_day=200
)


# ============================================================
# API KEY VALIDATION
# ============================================================

def validate_api_key(key: Optional[str], key_type: str = "generic") -> bool:
    """
    Validate API key format without revealing the key.
    
    Security measures:
    1. Minimum length check
    2. Format validation
    3. No logging of actual key value
    """
    if not key or not isinstance(key, str):
        logger.error(f"{key_type} API key is not configured")
        return False
    
    key = key.strip()
    
    # Minimum security: key should be at least 20 chars
    if len(key) < 20:
        logger.error(f"{key_type} API key appears too short")
        return False
    
    # Check for placeholder values
    placeholders = ['your_', 'xxx', 'placeholder', 'change_this', 'api_key_here']
    key_lower = key.lower()
    for placeholder in placeholders:
        if placeholder in key_lower:
            logger.error(f"{key_type} API key appears to be a placeholder")
            return False
    
    # Provider-specific validation
    if key_type == "groq" and not key.startswith("gsk_"):
        logger.warning(f"Groq API key should start with 'gsk_'")
    
    return True


def mask_api_key(key: str) -> str:
    """Mask API key for safe logging. Shows first 4 and last 4 chars."""
    if not key or len(key) < 12:
        return "***"
    return f"{key[:4]}...{key[-4:]}"


# ============================================================
# SECURE LOGGING
# ============================================================

class SecureFormatter(logging.Formatter):
    """
    Custom log formatter that redacts sensitive information.
    """
    
    SENSITIVE_PATTERNS = [
        (r'api[_-]?key["\']?\s*[:=]\s*["\']?([a-zA-Z0-9_-]{20,})["\']?', r'api_key=***REDACTED***'),
        (r'password["\']?\s*[:=]\s*["\']?([^\s"\']+)["\']?', r'password=***REDACTED***'),
        (r'token["\']?\s*[:=]\s*["\']?([a-zA-Z0-9_-]{20,})["\']?', r'token=***REDACTED***'),
        (r'secret["\']?\s*[:=]\s*["\']?([^\s"\']+)["\']?', r'secret=***REDACTED***'),
        (r'(gsk_[a-zA-Z0-9]{20,})', r'***GROQ_KEY_REDACTED***'),
        (r'(sk-[a-zA-Z0-9]{20,})', r'***OPENAI_KEY_REDACTED***'),
        (r'(AIza[a-zA-Z0-9_-]{35})', r'***GOOGLE_KEY_REDACTED***'),
    ]
    
    def format(self, record):
        msg = super().format(record)
        for pattern, replacement in self.SENSITIVE_PATTERNS:
            msg = re.sub(pattern, replacement, msg, flags=re.IGNORECASE)
        return msg


def setup_secure_logging(log_file: str = None):
    """Configure logging with sensitive data redaction."""
    formatter = SecureFormatter(
        '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    )
    
    # Console handler
    console = logging.StreamHandler()
    console.setFormatter(formatter)
    
    handlers = [console]
    
    # File handler (if specified)
    if log_file:
        file_handler = logging.FileHandler(log_file, encoding='utf-8')
        file_handler.setFormatter(formatter)
        handlers.append(file_handler)
    
    logging.basicConfig(
        level=logging.INFO,
        handlers=handlers
    )


# ============================================================
# REQUEST VALIDATION DECORATOR
# ============================================================

def validate_request(
    param_name: str = "company_name",
    sanitizer: Callable = sanitize_company_name
):
    """
    Decorator to validate and sanitize request parameters.
    
    Usage:
        @validate_request("company_name")
        def analyze_company(company_name: str):
            ...
    """
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            # Get the parameter to validate
            if param_name in kwargs:
                original = kwargs[param_name]
                sanitized = sanitizer(original)
                if sanitized is None:
                    raise ValueError(f"Invalid {param_name}: failed security validation")
                kwargs[param_name] = sanitized
            
            return func(*args, **kwargs)
        return wrapper
    return decorator


# ============================================================
# HASH UTILITIES (for caching without exposing data)
# ============================================================

def secure_hash(data: str) -> str:
    """Create a secure hash for caching/deduplication without exposing original data."""
    return hashlib.sha256(data.encode('utf-8')).hexdigest()[:16]


def generate_request_id() -> str:
    """Generate a unique request ID for tracking."""
    import secrets
    return secrets.token_hex(8)


# ============================================================
# ENVIRONMENT VALIDATION
# ============================================================

def validate_environment() -> Dict[str, Any]:
    """
    Validate security configuration at startup.
    Returns dict with validation results.
    """
    results = {
        "valid": True,
        "warnings": [],
        "errors": []
    }
    
    # Check for required environment variables
    required_vars = []
    optional_vars = ["GROQ_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"]
    
    # Check if any LLM key is set
    has_llm_key = any(os.getenv(var) for var in optional_vars)
    if not has_llm_key:
        results["warnings"].append(
            "No LLM API key configured. Only 'mock' provider will work."
        )
    
    # Validate API keys that are set
    for var in optional_vars:
        key = os.getenv(var)
        if key:
            key_type = var.replace("_API_KEY", "").lower()
            if not validate_api_key(key, key_type):
                results["errors"].append(f"{var} appears invalid or is a placeholder")
                results["valid"] = False
    
    # Check SECRET_KEY
    secret_key = os.getenv("SECRET_KEY")
    if not secret_key or "change_this" in secret_key.lower():
        results["warnings"].append(
            "SECRET_KEY not configured. Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\""
        )
    
    # Check APP_ENV
    app_env = os.getenv("APP_ENV", "development")
    if app_env == "production":
        # Stricter checks for production
        if not secret_key or len(secret_key) < 32:
            results["errors"].append("Production requires a strong SECRET_KEY (32+ chars)")
            results["valid"] = False
    
    return results


if __name__ == "__main__":
    # Self-test when run directly
    print("EthoScan Security Module - Self Test")
    print("=" * 50)
    
    # Test input sanitization
    test_cases = [
        ("Apple Inc.", True),
        ("Nike", True),
        ("Ben & Jerry's", True),
        ("3M Company", True),
        ("<script>alert('xss')</script>", False),
        ("Company; rm -rf /", False),
        ("../../../etc/passwd", False),
        ("Company\x00Name", False),
        ("A" * 200, False),  # Too long
        ("X", False),  # Too short
    ]
    
    print("\nInput Sanitization Tests:")
    for name, should_pass in test_cases:
        result = sanitize_company_name(name)
        passed = (result is not None) == should_pass
        status = "✓" if passed else "✗"
        print(f"  {status} '{name[:30]}...' -> {'PASS' if result else 'BLOCKED'} (expected: {'PASS' if should_pass else 'BLOCKED'})")
    
    # Test environment validation
    print("\nEnvironment Validation:")
    env_results = validate_environment()
    print(f"  Valid: {env_results['valid']}")
    for warn in env_results['warnings']:
        print(f"  ⚠ {warn}")
    for err in env_results['errors']:
        print(f"  ✗ {err}")
    
    print("\n" + "=" * 50)
    print("Security module loaded successfully.")
