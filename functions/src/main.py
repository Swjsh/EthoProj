import logging
import os
import sys
import argparse
import json
from dotenv import load_dotenv

# Fix Windows console encoding for emoji support
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

# Load environment variables from .env file (override system env)
load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'), override=True)

from scraper import scrape_context
from llm_service import LLMService
from verifier import verify_company_claims
from template_generator import generate_template_assessment, save_template_assessment, has_full_analysis
from security import (
    sanitize_company_name, 
    sanitize_filename, 
    validate_environment,
    setup_secure_logging,
    api_rate_limiter,
    generate_request_id
)

from cache_manager import CacheManager
from cache_optimizer import CacheOptimizer

# Use project root logs directory (best practice)
LOGS_DIR = os.path.join(os.path.dirname(__file__), '..', 'logs')
os.makedirs(LOGS_DIR, exist_ok=True)

# Configure secure logging (redacts API keys and sensitive data)
setup_secure_logging(os.path.join(LOGS_DIR, 'app.log'))

logger = logging.getLogger(__name__)

# Global cache optimizer instance
cache_optimizer = None

def get_cache_optimizer():
    """Get or create cache optimizer instance"""
    global cache_optimizer
    if cache_optimizer is None:
        cache_optimizer = CacheOptimizer()
    return cache_optimizer

def main():
    parser = argparse.ArgumentParser(description="Company Ethics Explorer CLI")
    parser.add_argument("company", help="Name of the company to analyze")
    parser.add_argument("--limit", type=int, default=3, help="Number of articles to scrape (default 3 for rate limits)")
    parser.add_argument("--provider", default="groq", help="LLM Provider (mock, groq)")
    parser.add_argument("--force", action="store_true", help="Force re-analysis even if cached")
    parser.add_argument("--template-only", action="store_true", help="Only generate template (no API calls)")
    args = parser.parse_args()
    
    # SECURITY: Validate environment at startup
    env_check = validate_environment()
    if env_check['errors']:
        for err in env_check['errors']:
            print(f"[SECURITY ERROR] {err}")
        
        # FIX: Fallback to mock instead of crashing if the provider is not already mock
        if args.provider != "mock":
            print("[INFO] ⚠️ Security validation failed for API keys. Falling back to 'mock' provider.")
            print("[INFO] You can use the app safely in mock mode.")
            args.provider = "mock"
            # Do not exit, allow the app to run in mock mode
            # sys.exit(1)
            
    for warn in env_check['warnings']:
        logger.warning(f"Security warning: {warn}")
    
    # SECURITY: Sanitize and validate company name input
    sanitized_company = sanitize_company_name(args.company)
    if not sanitized_company:
        print(f"[SECURITY] Invalid company name. Names must be 2-100 alphanumeric characters.")
        print(f"[SECURITY] Special characters like <>;&| are not allowed.")
        sys.exit(1)
    
    # Generate request ID for tracking
    request_id = generate_request_id()
    logger.info(f"[{request_id}] Starting analysis for: {sanitized_company}")
    
    # SECURITY: Use sanitized filename (prevents path traversal)
    safe_name = sanitize_filename(sanitized_company)
    
    # Check for existing FULL assessment (not template)
    assessment_file = os.path.join(LOGS_DIR, f"{safe_name}_assessment.json")
    template_file = os.path.join(LOGS_DIR, f"{safe_name}_template.json")

    # CACHE: Check for cached result
    cache_manager = CacheManager()
    cache_optimizer = get_cache_optimizer()
    
    if not args.force and not args.template_only:
        cached_result = cache_manager.get(sanitized_company)
        if cached_result:
            print(f"[CACHE] ⚡ Found cached analysis for '{sanitized_company}'")
            
            # Record cache hit metrics
            cache_path = cache_manager._get_cache_path(sanitized_company)
            if cache_path.exists():
                load_time = 0.1  # Approximate
                size_bytes = cache_path.stat().st_size
                cache_optimizer.record_access(sanitized_company, hit=True, load_time=load_time, size_bytes=size_bytes)
            
            # Write to logs dir so frontend can read it
            with open(assessment_file, 'w', encoding='utf-8') as f:
                json.dump(cached_result, f, indent=2, ensure_ascii=False)
            
            print(f"[OK] Rating: {cached_result.get('overall_ethics_rating', 'Unknown')}")
            print(f"     Headline: {cached_result.get('headline_verdict', 'N/A')[:80]}...")
            
            # Trigger background cache warming for related companies
            if len(args.company) > 3:  # Only for substantial company names
                cache_optimizer.smart_warm_cache([args.company])
            
            return

    if os.path.exists(assessment_file) and not args.force:
        with open(assessment_file, 'r', encoding='utf-8') as f:
            assessment = json.load(f)
        
        # Check if it's a full analysis (not template)
        if not assessment.get('is_template', False):
            print(f"[CACHE] Full analysis exists in logs for '{sanitized_company}'")
            print(f"        Use --force to re-analyze")
            print(f"[OK] Rating: {assessment.get('overall_ethics_rating', 'Unknown')}")
            print(f"     Headline: {assessment.get('headline_verdict', 'N/A')[:80]}...")
            return
        else:
            print(f"[TEMPLATE] Found template for '{args.company}', running full analysis...")
    
    # Template-only mode for instant results
    if args.template_only:
        print(f"[TEMPLATE] Generating quick template for '{args.company}'...")
        assessment = generate_template_assessment(args.company)
        save_template_assessment(args.company, assessment)
        
        # Also save to main assessment file for API to find
        with open(assessment_file, 'w', encoding='utf-8') as f:
            json.dump(assessment, f, indent=2, ensure_ascii=False)
        
        print(f"[OK] Template saved. Rating: {assessment.get('overall_ethics_rating')}")
        print(f"     ⚠️ This is a basic template. Run without --template-only for full analysis.")
        return
    
    try:
        # Step 1: Scrape Context (this doesn't use API tokens)
        print(f"[SEARCH] Searching and scraping information for '{args.company}'...")
        context = scrape_context(args.company, limit=args.limit)
        
        if not context:
            logger.warning("No context found, generating template...")
            print("[WARN] No articles found. Generating template report...")
            assessment = generate_template_assessment(args.company)
            with open(assessment_file, 'w', encoding='utf-8') as f:
                json.dump(assessment, f, indent=2, ensure_ascii=False)
            print(f"[OK] Template saved. Try again later for full analysis.")
            return

        # Save Context
        context_file = os.path.join(LOGS_DIR, f"{safe_name}_context.json")
        with open(context_file, 'w', encoding='utf-8') as f:
            json.dump(context, f, indent=2, ensure_ascii=False)
        print(f"[OK] Scraped {len(context)} articles. Saved to {context_file}")

        # Step 1.5: Verify Claims from Reddit & Official Sources (no API tokens)
        print("[VERIFY] Verifying claims against official sources (.gov, courts)...")
        verification = verify_company_claims(args.company, context)
        
        verification_file = os.path.join(LOGS_DIR, f"{safe_name}_verification.json")
        with open(verification_file, 'w', encoding='utf-8') as f:
            json.dump(verification, f, indent=2, ensure_ascii=False)
        print(f"[OK] Verification score: {verification['verification_score']}/100")
        print(f"     Official sources found: {len(verification['official_sources'])}")

        # Step 2: Try LLM Analysis (with rate limit protection)
        print(f"[LLM] Initializing LLM Service ({args.provider})...")
        llm = LLMService(provider=args.provider)

        # Step 3: Analyze Ethics (THIS uses API tokens - may fail on rate limit)
        print("[ANALYZE] Analyzing ethics...")
        try:
            assessment = llm.analyze_ethics(args.company, context)
            
            # Mark as full analysis (not template)
            assessment['is_template'] = False
            assessment['analysis_type'] = 'full'
            
            # Add verification data
            assessment['verification_score'] = verification['verification_score']
            assessment['official_sources_count'] = len(verification['official_sources'])
            assessment['verified_claims'] = verification.get('verified_claims', [])

            # CACHE: Save successful analysis
            cache_manager.save(sanitized_company, assessment, metadata={
                "provider": args.provider,
                "context_count": len(context),
                "verification_score": verification['verification_score']
            })
            
            # Record cache metrics
            cache_path = cache_manager._get_cache_path(sanitized_company)
            if cache_path.exists():
                size_bytes = cache_path.stat().st_size
                cache_optimizer.record_access(sanitized_company, hit=False, load_time=0, size_bytes=size_bytes)
            
            # Trigger smart cache warming for popular companies
            # If this company has high verification score, it might be popular
            if verification['verification_score'] > 70:
                cache_optimizer.smart_warm_cache([sanitized_company])
            
        except Exception as llm_error:
            error_str = str(llm_error).lower()
            if 'rate' in error_str or '429' in error_str or '413' in error_str or 'limit' in error_str:
                print(f"[RATE LIMITED] ⚠️ API rate limited. Generating template instead...")
                logger.warning(f"Rate limited, falling back to template: {llm_error}")
                
                # Generate template with context we scraped
                assessment = generate_template_assessment(args.company, context)
                assessment['verification_score'] = verification['verification_score']
                assessment['official_sources_count'] = len(verification['official_sources'])
                assessment['rate_limit_note'] = "Full analysis unavailable due to rate limits. Try again in a few minutes."
            else:
                raise  # Re-raise if not rate limit error
        
        # Save Assessment
        with open(assessment_file, 'w', encoding='utf-8') as f:
            json.dump(assessment, f, indent=2, ensure_ascii=False)
        
        is_full = not assessment.get('is_template', False)
        print(f"[OK] {'✅ Full' if is_full else '⚠️ Template'} assessment saved to {assessment_file}")

        # Only generate card copy and report if we got a full analysis
        if is_full:
            # Step 4: Generate Card Copy
            print("[CARD] Generating card copy...")
            try:
                card_copy = llm.generate_card_copy(assessment)
                print(f"\n--- ETHICS CARD ---\nLabel: {card_copy.get('card_label')}\nBody: {card_copy.get('card_body')}\n-------------------\n")
            except Exception as e:
                print(f"[SKIP] Card copy skipped (rate limit)")
                logger.warning(f"Card copy failed: {e}")

            # Step 5: Generate Report (optional, skip if rate limited)
            print("[REPORT] Generating detailed report...")
            try:
                report = llm.generate_report(args.company, assessment, context)
                report_file = os.path.join(LOGS_DIR, f"{safe_name}_report.md")
                with open(report_file, 'w', encoding='utf-8') as f:
                    f.write(report)
                print(f"[OK] Report saved to {report_file}")
            except Exception as e:
                print(f"[SKIP] Report skipped (rate limit) - assessment still saved")
                logger.warning(f"Report generation failed: {e}")
        else:
            print("[INFO] Template generated. Run again later for full report.")
        
    except Exception as e:
        logger.error(f"An error occurred: {e}")
        print(f"[ERROR] {e}")
        
        # Last resort: save a template so the app doesn't crash
        print("[FALLBACK] Saving basic template to prevent crash...")
        assessment = generate_template_assessment(args.company)
        assessment['error_note'] = str(e)
        with open(assessment_file, 'w', encoding='utf-8') as f:
            json.dump(assessment, f, indent=2, ensure_ascii=False)
        print(f"[OK] Fallback template saved. App will not crash.")

if __name__ == "__main__":
    main()
