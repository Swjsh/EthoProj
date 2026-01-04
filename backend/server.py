import os
import sys
import logging
from flask import Flask, request, jsonify
from flask_cors import CORS

# Configure Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Add src to sys.path
# We assume this runs in a container where 'src' is copied to the root or relative
current_dir = os.path.dirname(os.path.abspath(__file__))
if os.path.exists(os.path.join(current_dir, 'src')):
    sys.path.insert(0, os.path.join(current_dir))
else:
    # Fallback if src is in parent (local dev)
    sys.path.insert(0, os.path.join(current_dir, '..', 'functions'))

try:
    from src.scraper import scrape_context
    from src.llm_service import LLMService
except ImportError as e:
    logger.error(f"Failed to import modules: {e}")
    sys.exit(1)

# Initialize Flask
app = Flask(__name__)
# Enable CORS for all routes (refine for production)
CORS(app)

# Initialize Firestore
try:
    from google.cloud import firestore
    # In Hetzner, this requires GOOGLE_APPLICATION_CREDENTIALS json file
    if os.environ.get("GOOGLE_APPLICATION_CREDENTIALS"):
        db = firestore.Client()
    else:
        logger.warning("GOOGLE_APPLICATION_CREDENTIALS not found. Firestore disabled.")
        db = None
except Exception as e:
    logger.warning(f"Could not connect to Firestore: {e}")
    db = None

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy"}), 200

@app.route('/analyze', methods=['POST'])
def analyze_company():
    """
    Analyze a company. Expects JSON: { "company_name": "Name" }
    """
    try:
        data = request.get_json(silent=True) or {}
        company_name = data.get('company_name') or request.args.get('company')
        
        if not company_name:
            return jsonify({"error": "Missing 'company_name' parameter"}), 400

        logger.info(f"Received request for: {company_name}")

        # Check API Key
        api_key = os.environ.get("GROQ_API_KEY")
        if not api_key:
            return jsonify({"error": "Server misconfiguration: Groq API Key missing"}), 500

        # Check Firestore Cache
        company_id = company_name.lower().replace(" ", "-")
        if db:
            doc_ref = db.collection('companies').document(company_id)
            doc = doc_ref.get()
            if doc.exists:
                logger.info("Cache HIT")
                return jsonify(doc.to_dict()), 200

        logger.info("Cache MISS - Generating...")
        
        # Scrape
        logger.info("Starting scrape (FAST MODE)...")
        context_docs = scrape_context(company_name, limit=10, fast_mode=True)
        
        # LLM Analysis
        logger.info("Starting LLM analysis...")
        llm = LLMService(provider="groq", api_key=api_key)
        assessment = llm.analyze_ethics(company_name, context_docs)
        
        # PERFORMANCE: Skip card copy and report generation for initial load
        card_copy = {
            "card_label": assessment.get("overall_ethics_rating", "Analyzing"),
            "card_body": assessment.get("headline_verdict", "Analysis complete.")
        }
        report_md = f"# Ethics Report: {company_name}\n\nFull report generation skipped for performance. Please refresh to generate."

        result_data = {
            "id": company_id,
            "company_name": company_name,
            "ethics_data": assessment,
            "card_display": card_copy,
            "report_markdown": report_md,
            "sources": context_docs,
            "last_updated": firestore.SERVER_TIMESTAMP if db else "NOW"
        }

        if db:
            doc_ref.set(result_data)
            # Jsonify can't handle SERVER_TIMESTAMP, simplify for response
            result_data['last_updated'] = "Just Now"
            
        return jsonify(result_data), 200

    except Exception as e:
        logger.error(f"Error: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', port=port)
