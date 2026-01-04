"""
EthoScan API Server
Wraps the existing Python analysis modules as a REST API
"""
import os
import sys
import json
import logging
from typing import Optional
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from scraper import scrape_context
from llm_service import LLMService
from verifier import verify_company_claims
from template_generator import generate_template_assessment
from security import sanitize_company_name
from cache_manager import CacheManager

app = FastAPI(
    title="EthoScan API",
    version="1.0.0",
    description="Corporate Ethics Analysis API"
)

# CORS for Vercel frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://frontend-rouge-five-97.vercel.app",
        "https://ethoscan.com",
        "https://*.vercel.app",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

cache_manager = CacheManager(cache_dir="cache")


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok", "service": "ethoscan-api", "version": "1.0.0"}


@app.get("/api/company/{company}/summary")
async def get_company_summary(company: str):
    """Get cached summary or check if analysis exists"""
    sanitized = sanitize_company_name(company)
    if not sanitized:
        raise HTTPException(status_code=400, detail="Invalid company name")
    
    cached = cache_manager.get(sanitized)
    if cached:
        return {
            "exists": True,
            "rating": cached.get("overall_ethics_rating"),
            "headline": cached.get("headline_verdict"),
            "score": cached.get("overall_score"),
            "cached": True
        }
    
    return {"exists": False, "cached": False}


@app.get("/api/company/{company}/analyze")
async def analyze_company(
    company: str,
    force: bool = False,
    phases: Optional[str] = None,
    journalism_sources: Optional[str] = None,
    framework: str = "balanced"
):
    """Stream analysis progress using SSE"""
    
    sanitized = sanitize_company_name(company)
    if not sanitized:
        raise HTTPException(status_code=400, detail="Invalid company name")
    
    logger.info(f"Starting analysis for: {sanitized}")
    
    async def generate():
        try:
            # Check cache first
            if not force:
                cached = cache_manager.get(sanitized)
                if cached:
                    logger.info(f"Cache hit for: {sanitized}")
                    yield f"data: {json.dumps({'type': 'progress', 'step': 'cache', 'message': 'Found cached analysis'})}\n\n"
                    yield f"data: {json.dumps({'type': 'complete', 'data': cached})}\n\n"
                    return
            
            # Step 1: Scrape
            yield f"data: {json.dumps({'type': 'progress', 'step': 'scraping', 'message': 'Gathering intelligence from multiple sources...'})}\n\n"
            
            context = scrape_context(
                sanitized, 
                limit=3, 
                enabled_phases=phases,
                journalism_sources=journalism_sources
            )
            
            if not context:
                logger.warning(f"No context found for: {sanitized}")
                template = generate_template_assessment(sanitized)
                yield f"data: {json.dumps({'type': 'progress', 'step': 'template', 'message': 'Limited data found, generating template...'})}\n\n"
                yield f"data: {json.dumps({'type': 'complete', 'data': template})}\n\n"
                return
            
            yield f"data: {json.dumps({'type': 'progress', 'step': 'scraped', 'message': f'Found {len(context)} sources'})}\n\n"
            
            # Step 2: Verify claims
            yield f"data: {json.dumps({'type': 'progress', 'step': 'verifying', 'message': 'Verifying claims against official sources...'})}\n\n"
            verification = verify_company_claims(sanitized, context)
            
            v_score = verification.get('verification_score', 0)
            yield f"data: {json.dumps({'type': 'progress', 'step': 'verified', 'message': f'Verification score: {v_score}/100'})}\n\n"
            
            # Step 3: LLM Analysis
            yield f"data: {json.dumps({'type': 'progress', 'step': 'analyzing', 'message': 'AI ethics analysis in progress...'})}\n\n"
            
            llm = LLMService(provider="groq")
            assessment = llm.analyze_ethics(sanitized, context, framework=framework)
            
            # Enrich with verification data
            assessment['verification_score'] = verification.get('verification_score', 0)
            assessment['official_sources_count'] = len(verification.get('official_sources', []))
            assessment['is_template'] = False
            assessment['analysis_type'] = 'full'
            
            # Cache the result
            cache_manager.save(sanitized, assessment, metadata={
                "framework": framework,
                "context_count": len(context)
            })
            
            logger.info(f"Analysis complete for: {sanitized}")
            yield f"data: {json.dumps({'type': 'complete', 'data': assessment})}\n\n"
            
        except Exception as e:
            logger.error(f"Analysis error for {sanitized}: {str(e)}")
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
    
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Disable nginx buffering
        }
    )


@app.post("/api/company/{company}/analyze")
async def analyze_company_post(
    company: str,
    force: bool = False,
    phases: Optional[str] = None,
    journalism_sources: Optional[str] = None,
    framework: str = "balanced"
):
    """POST version of analyze (same as GET)"""
    return await analyze_company(company, force, phases, journalism_sources, framework)


# Request model for /api/analyze endpoint
class AnalyzeRequest(BaseModel):
    company_name: str


@app.post("/api/analyze")
async def analyze_company_direct(
    request: AnalyzeRequest,
    force: bool = False,
    phases: Optional[str] = None,
    journalism_sources: Optional[str] = None,
    framework: str = "balanced"
):
    """Direct analyze endpoint that accepts company_name in body and returns JSON (not SSE)"""
    sanitized = sanitize_company_name(request.company_name)
    if not sanitized:
        raise HTTPException(status_code=400, detail="Invalid company name")
    
    logger.info(f"Starting analysis for: {sanitized}")
    
    try:
        # Check cache first
        if not force:
            cached = cache_manager.get(sanitized)
            if cached:
                logger.info(f"Cache hit for: {sanitized}")
                return cached
        
        # Step 1: Scrape
        logger.info(f"Scraping context for: {sanitized}")
        context = scrape_context(
            sanitized,
            limit=3,
            enabled_phases=phases,
            journalism_sources=journalism_sources
        )
        
        if not context:
            logger.warning(f"No context found for: {sanitized}")
            template = generate_template_assessment(sanitized)
            return template
        
        logger.info(f"Found {len(context)} sources for: {sanitized}")
        
        # Step 2: Verify claims
        logger.info(f"Verifying claims for: {sanitized}")
        verification = verify_company_claims(sanitized, context)
        
        # Step 3: LLM Analysis
        logger.info(f"Running LLM analysis for: {sanitized}")
        llm = LLMService(provider="groq")
        assessment = llm.analyze_ethics(sanitized, context, framework=framework)
        
        # Enrich with verification data
        assessment['verification_score'] = verification.get('verification_score', 0)
        assessment['official_sources_count'] = len(verification.get('official_sources', []))
        assessment['is_template'] = False
        assessment['analysis_type'] = 'full'
        
        # Cache the result
        cache_manager.save(sanitized, assessment, metadata={
            "framework": framework,
            "context_count": len(context)
        })
        
        logger.info(f"Analysis complete for: {sanitized}")
        return assessment
        
    except Exception as e:
        logger.error(f"Analysis error for {sanitized}: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc)}
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
