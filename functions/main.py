import os
import json
import logging
import functions_framework
from google.cloud import firestore
from flask import Request, jsonify

# Connect to Firestore
try:
    db = firestore.Client()
except Exception as e:
    logging.warning(f"Could not connect to Firestore (might be local): {e}")
    db = None

import sys
# Add src to sys.path so that src.llm_service can find prompts.py
current_dir = os.path.dirname(os.path.abspath(__file__))
src_path = os.path.join(current_dir, 'src')
if src_path not in sys.path:
    sys.path.insert(0, src_path)

try:
    from src.scraper import scrape_context
    from src.llm_service import LLMService
except ImportError as e:
    logging.warning(f"Direct import failed, trying fallback: {e}")
    from scraper import scrape_context
    from llm_service import LLMService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

from firebase_functions import https_fn, options

@https_fn.on_request(
    cors=options.CorsOptions(cors_origins="*", cors_methods=["get", "post", "options"]),
    timeout_sec=300, # 5 minutes
    memory=options.MemoryOption.GB_1
)
def analyze_company(request: https_fn.Request) -> https_fn.Response:
    """
    HTTP Cloud Function to analyze a company.
    """
    # 2. Parse Request
    try:
        # Note: request.get_json(silent=True) works fine on https_fn.Request
        request_json = request.get_json(silent=True)
        query_args = request.args
        
        company_name = None
        if request_json and 'company_name' in request_json:
            company_name = request_json['company_name']
        elif query_args and 'company' in query_args:
            company_name = query_args['company']
            
        if not company_name:
            return (jsonify({"error": "Missing 'company_name' parameter"}), 400, headers)
    except Exception as e:
        return (jsonify({"error": f"Invalid request: {str(e)}"}), 400, headers)

    logger.info(f"Received request for: {company_name}")

    # 3. Check Firestore Cache
    company_id = company_name.lower().replace(" ", "-") # Simple slug
    
    if db:
        doc_ref = db.collection('companies').document(company_id)
        doc = doc_ref.get()
        if doc.exists:
            data = doc.to_dict()
            logger.info("Cache HIT in Firestore")
            return (jsonify(data), 200, headers)
    
    logger.info("Cache MISS - Generating Report...")

    # 4. Generate Data (Scrape + LLM)
    try:
        # Check API Key
        api_key = os.environ.get("GROQ_API_KEY")
        if not api_key:
            return (jsonify({"error": "Server misconfiguration: Groq API Key missing"}), 500, headers)

        # Scrape
        logger.info("Starting scrape (FAST MODE)...")
        context_docs = scrape_context(company_name, limit=10, fast_mode=True)
        
        # LLM Analysis
        logger.info("Starting LLM analysis...")
        llm = LLMService(provider="groq", api_key=api_key)
        
        # Ethics Assessment (JSON)
        assessment = llm.analyze_ethics(company_name, context_docs)
        
        # PERFORMANCE: Skip card copy and report generation for initial load
        # These can be generated on-demand or in background
        card_copy = {
            "card_label": assessment.get("overall_ethics_rating", "Analyzing"),
            "card_body": assessment.get("headline_verdict", "Analysis complete.")
        }
        report_md = f"# Ethics Report: {company_name}\n\nFull report generation skipped for performance. Please refresh to generate."

        # Construct Final Object
        result_data = {
            "id": company_id,
            "company_name": company_name,
            "ethics_data": assessment,
            "card_display": card_copy,
            "report_markdown": report_md,
            "sources": context_docs,
            "last_updated": firestore.SERVER_TIMESTAMP if db else "NOW"
        }

        # 5. Save to Firestore
        if db:
            doc_ref.set(result_data)
            logger.info("Saved to Firestore")
            
            # Convert timestamp for JSON response
            result_data['last_updated'] = "Just Now"

        return (jsonify(result_data), 200, headers)

    except Exception as e:
        logger.error(f"Error processing {company_name}: {e}")
        return (jsonify({"error": str(e)}), 500, headers)
