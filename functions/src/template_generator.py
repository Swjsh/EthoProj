"""
Template Generator - Creates instant basic reports without API calls.
Used when rate limited or for quick previews.
Full analysis (via LLM) is always preferred and will replace templates.
"""

import json
import os
import logging
from typing import Dict, List, Any

logger = logging.getLogger(__name__)

# Known company templates with basic public knowledge
# These use the new "GOOD PERSON" ethical scoring with deal breakers
KNOWN_TEMPLATES = {
    "walmart": {
        "sector": "Retail",
        "overall_ethics_rating": "Mostly Negative",
        "overall_score": 35,
        "corporate_persona": "The Scale Optimizer",
        "ethics_tags": ["Low Wages", "Anti-Union", "Supplier Pressure", "Healthcare Avoidance"],
        "headline_verdict": "World's largest retailer faces persistent criticism for low wages, anti-union practices, and impact on small businesses.",
        "human_cost_summary": "Workers earning poverty wages qualify for government assistance. Small businesses destroyed in communities where Walmart enters. Families unable to afford healthcare due to inadequate benefits.",
        "consumer_recommendation": {
            "verdict": "find_alternatives",
            "emoji": "⚠️",
            "summary": "Pattern of worker exploitation and small business destruction. Support local alternatives when possible.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [],
    },
    "target": {
        "sector": "Retail",
        "overall_ethics_rating": "Mixed",
        "overall_score": 52,
        "corporate_persona": "The Progressive Retailer",
        "ethics_tags": ["LGBTQ Support", "Living Wage Progress", "Supply Chain Issues"],
        "headline_verdict": "Target balances progressive social positions with ongoing supply chain and labor concerns.",
        "human_cost_summary": "Some progress on worker wages compared to competitors. Supply chain transparency remains limited with potential labor issues overseas.",
        "consumer_recommendation": {
            "verdict": "caution",
            "emoji": "⚠️",
            "summary": "Better than some big-box alternatives, but room for improvement on supply chain transparency.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [],
    },
    "mcdonalds": {
        "sector": "Fast Food",
        "overall_ethics_rating": "Mostly Negative",
        "overall_score": 32,
        "corporate_persona": "The Franchise Profiteer",
        "ethics_tags": ["Franchise Exploitation", "Health Crisis", "Environmental Impact", "Low Wages"],
        "headline_verdict": "Fast food giant criticized for health impacts, franchise model exploitation, and environmental footprint.",
        "human_cost_summary": "Workers earn poverty wages while company profits billions. Franchisees squeezed by corporate fees. Public health burden from obesity-linked products.",
        "consumer_recommendation": {
            "verdict": "find_alternatives",
            "emoji": "⚠️",
            "summary": "Systematic worker exploitation through franchise model. Significant health and environmental harms.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [],
    },
    "coca-cola": {
        "sector": "Beverages",
        "overall_ethics_rating": "Negative",
        "overall_score": 25,
        "corporate_persona": "The Water Privatizer",
        "ethics_tags": ["Water Exploitation", "Plastic Pollution", "Health Crisis", "Union Violence"],
        "headline_verdict": "Beverage giant linked to water exploitation, plastic pollution, and historical union violence in Colombia.",
        "human_cost_summary": "Communities in drought-stricken areas lost water access to Coca-Cola plants. Union organizers at Colombian plants were murdered with alleged company involvement. Millions impacted by plastic pollution.",
        "consumer_recommendation": {
            "verdict": "avoid",
            "emoji": "🚫",
            "summary": "Pattern of water exploitation, labor violence allegations, and massive environmental harm. Strong reasons to avoid.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [
            {"type": "worker_deaths", "evidence": "Multiple union organizers killed at Colombian bottling plants", "score_cap": 30}
        ],
    },
    "nestle": {
        "sector": "Food & Beverage",
        "overall_ethics_rating": "Negative",
        "overall_score": 18,
        "corporate_persona": "The Unaccountable Conglomerate",
        "ethics_tags": ["Child Labor", "Water Exploitation", "Baby Formula Marketing", "Deforestation"],
        "headline_verdict": "One of the world's most boycotted companies with decades of ethical scandals including baby formula controversy, child labor in cocoa farms, and water privatization.",
        "human_cost_summary": "Infants died from aggressive baby formula marketing in developing countries. Children as young as 6 work on cocoa farms supplying Nestle. Communities lost water access as Nestle extracted during droughts.",
        "consumer_recommendation": {
            "verdict": "avoid",
            "emoji": "🚫",
            "summary": "DEAL BREAKER: Documented child labor in cocoa supply chain. At least 50 years of documented ethical scandals with minimal accountability.",
            "deal_breaker_override": True,
            "better_alternatives_exist": True
        },
        "external_ratings": {
            "cdp_climate": { "score": "C-", "url": "https://www.cdp.net/en/responses/556" },
            "cdp_water": { "score": "D", "url": "https://www.cdp.net/en/responses/556" },
            "sbti": { "status": "Committed", "url": "https://sciencebasedtargets.org/companies-taking-action" },
            "know_the_chain": { "score": 32, "url": "https://knowthechain.org/benchmarks/food-beverage-2023/" },
            "chrb": { "score": 28.5, "url": "https://www.worldbenchmarkingalliance.org/benchmarks/2023-corporate-human-rights-benchmark-food-ag/" },
            "b_corp": { "score": 0, "url": "https://www.bcorporation.net/en-us/find-a-b-corp/" },
            "just_capital": { "rank": 650, "url": "https://justcapital.com/rankings/" }
        },
        "ethical_deal_breakers": [
            {"type": "child_labor", "evidence": "Ongoing child labor in cocoa farms in Ivory Coast and Ghana since 2001", "source_tier": 2, "score_cap": 30, "human_impact": "Children as young as 6 denied education, doing dangerous farm work"},
            {"type": "consumer_deaths", "evidence": "1974 baby formula scandal - aggressive marketing led to infant deaths in developing countries", "source_tier": 3, "score_cap": 25, "human_impact": "Infants died from unsafe formula preparation pushed by Nestle marketing"}
        ],
    },
    "google": {
        "sector": "Technology",
        "overall_ethics_rating": "Mixed",
        "overall_score": 48,
        "corporate_persona": "The Data Harvester",
        "ethics_tags": ["Privacy Concerns", "Antitrust", "AI Ethics", "Don't Be Evil Abandoned"],
        "headline_verdict": "Tech giant balances innovation with privacy violations, antitrust issues, and AI ethics concerns.",
        "human_cost_summary": "Billions tracked without meaningful consent. Small businesses dependent on search rankings devastated by algorithm changes. Workers organizing faced retaliation.",
        "consumer_recommendation": {
            "verdict": "caution",
            "emoji": "⚠️",
            "summary": "Significant privacy concerns and market dominance issues. Consider privacy-focused alternatives for sensitive uses.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [],
    },
    "meta": {
        "sector": "Technology",
        "overall_ethics_rating": "Negative",
        "overall_score": 22,
        "corporate_persona": "The Engagement Maximizer",
        "ethics_tags": ["Privacy Violations", "Mental Health Harm", "Election Interference", "Hate Speech"],
        "headline_verdict": "Social media company under fire for privacy violations, teen mental health harm, and enabling misinformation.",
        "human_cost_summary": "Internal research showed Instagram harms teen mental health but company prioritized engagement. Platform used to organize genocide in Myanmar. Teen suicides linked to platform bullying.",
        "consumer_recommendation": {
            "verdict": "avoid",
            "emoji": "🚫",
            "summary": "Internal documents prove company knew about teen mental health harm and continued anyway. Platform enabled violence globally.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [],
    },
    "microsoft": {
        "sector": "Technology",
        "overall_ethics_rating": "Mixed",
        "overall_score": 55,
        "corporate_persona": "The Ecosystem Orchestrator",
        "ethics_tags": ["Antitrust History", "AI Leadership", "Climate Commitments", "Gaming Monopoly"],
        "headline_verdict": "Former antitrust villain reinvented as climate leader, but gaming acquisitions raise new monopoly concerns.",
        "human_cost_summary": "Improved from Gates-era antitrust violations. Recent gaming studio acquisitions may reduce industry competition and harm workers.",
        "consumer_recommendation": {
            "verdict": "caution",
            "emoji": "⚠️",
            "summary": "Improved ethically but new monopoly concerns in gaming. Generally acceptable with awareness of market power issues.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethical_deal_breakers": [],
    },
}

def generate_template_assessment(company_name: str, context_docs: List[Dict] = None) -> Dict[str, Any]:
    """
    Generate a basic template assessment without API calls.
    Used when rate limited or for instant previews.
    
    Returns assessment with is_template=True flag so UI can show it needs full analysis.
    """
    name_lower = company_name.lower().replace("'", "").replace("'", "")
    
    # Check if we have a known template
    if name_lower in KNOWN_TEMPLATES:
        template = KNOWN_TEMPLATES[name_lower]
        logger.info(f"Using known template for {company_name}")
    else:
        # Generate generic template based on context clues
        template = _generate_generic_template(company_name, context_docs)
        logger.info(f"Generated generic template for {company_name}")
    
    # Build full assessment structure
    assessment = {
        "company_name": company_name,
        "sector": template.get("sector", "Unknown"),
        "overall_ethics_rating": template.get("overall_ethics_rating", "Under Investigation"),
        "overall_score": template.get("overall_score", 50),  # Default 50 for unknown
        "ethics_confidence": "Low",  # Template always has low confidence
        "is_template": True,  # IMPORTANT: Flag so UI knows this needs full analysis
        "ethics_tags": template.get("ethics_tags", ["Requires Full Analysis"]),
        "corporate_persona": template.get("corporate_persona", "The Unknown Entity"),
        "risk_metrics": {
            "severity_impact": 2.5,
            "evidence_strength": 60,
            "sector_benchmark": 70
        },
        "headline_verdict": template.get("headline_verdict", f"{company_name} requires full analysis for accurate ethics assessment."),
        "human_cost_summary": template.get("human_cost_summary", "Full analysis required to identify human cost."),
        "short_summary": template.get("short_summary", f"Basic information available. Search again for complete ethics analysis with sources."),
        
        # NEW: Ethical Deal Breakers - critical for consumer decisions
        "ethical_deal_breakers": template.get("ethical_deal_breakers", []),
        
        # NEW: Consumer Recommendation - direct "Should I Buy?" guidance
        "consumer_recommendation": template.get("consumer_recommendation", {
            "verdict": "caution",
            "emoji": "⚠️",
            "summary": "Insufficient information for clear recommendation. Full analysis required.",
            "deal_breaker_override": False,
            "better_alternatives_exist": False
        }),
        
        "ethics_breakdown": {
            "consumers": {"rating": "Unknown", "score": 50, "verified_issues": "Full analysis required.", "severity": 2},
            "workers": {"rating": "Unknown", "score": 50, "verified_issues": "Full analysis required.", "severity": 2},
            "communities_culture": {"rating": "Unknown", "score": 50, "verified_issues": "Full analysis required.", "severity": 2},
            "environment": {"rating": "Unknown", "score": 50, "verified_issues": "Full analysis required.", "severity": 2},
            "governance_lobbying": {"rating": "Unknown", "score": 50, "verified_issues": "Full analysis required.", "severity": 2}
        },
        "key_evidence_bullets": template.get("key_evidence_bullets", [
            "⚠️ This is a basic template report",
            "Full analysis with sources not yet completed",
            "Click 'Run Full Analysis' for comprehensive report"
        ]),
        "ethics_timeline": [
            {"year": "N/A", "event": "Full analysis required for historical timeline", "severity": 1}
        ],
        "controversies": template.get("ethics_tags", [])[:3],
        "reddit_concerns": ["Search Reddit for community discussions"],
        "template_note": "This is a quick preview. Full analysis provides verified sources and detailed breakdown."
    }
    
    return assessment


def _generate_generic_template(company_name: str, context_docs: List[Dict] = None) -> Dict:
    """Generate a generic template when company not in known list."""
    
    # Try to extract sector from context if available
    sector = "Unknown"
    hints = []
    
    if context_docs:
        content = json.dumps(context_docs).lower()
        
        # Sector detection
        if any(kw in content for kw in ["retail", "store", "shop"]):
            sector = "Retail"
        elif any(kw in content for kw in ["tech", "software", "app", "digital"]):
            sector = "Technology"
        elif any(kw in content for kw in ["food", "restaurant", "beverage"]):
            sector = "Food & Beverage"
        elif any(kw in content for kw in ["fashion", "clothing", "apparel"]):
            sector = "Fashion & Apparel"
        elif any(kw in content for kw in ["bank", "finance", "insurance"]):
            sector = "Financial Services"
        elif any(kw in content for kw in ["pharma", "drug", "health", "medical"]):
            sector = "Healthcare"
        elif any(kw in content for kw in ["oil", "gas", "energy", "mining"]):
            sector = "Energy & Mining"
        elif any(kw in content for kw in ["car", "auto", "vehicle"]):
            sector = "Automotive"
        
        # Issue detection
        if any(kw in content for kw in ["lawsuit", "sued", "legal", "court"]):
            hints.append("Legal Issues")
        if any(kw in content for kw in ["labor", "worker", "wage", "union"]):
            hints.append("Labor Concerns")
        if any(kw in content for kw in ["environment", "pollution", "climate"]):
            hints.append("Environmental Impact")
        if any(kw in content for kw in ["privacy", "data", "breach"]):
            hints.append("Privacy Concerns")
    
    return {
        "sector": sector,
        "overall_ethics_rating": "Under Investigation",
        "ethics_tags": hints if hints else ["Requires Analysis"],
        "headline_verdict": f"{company_name} ethics profile requires full analysis for accurate assessment.",
        "short_summary": f"Limited public information available. Run full analysis for comprehensive ethics report."
    }


def save_template_assessment(company_name: str, assessment: Dict) -> str:
    """Save template assessment to logs directory."""
    logs_dir = os.path.join(os.path.dirname(__file__), '..', 'logs')
    os.makedirs(logs_dir, exist_ok=True)
    
    safe_name = company_name.replace(' ', '_')
    # Use _template suffix so full analysis can replace it
    filepath = os.path.join(logs_dir, f"{safe_name}_template.json")
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(assessment, f, indent=2, ensure_ascii=False)
    
    logger.info(f"Saved template assessment to {filepath}")
    return filepath


def has_full_analysis(company_name: str) -> bool:
    """Check if company has full analysis (not just template)."""
    logs_dir = os.path.join(os.path.dirname(__file__), '..', 'logs')
    safe_name = company_name.replace(' ', '_')
    
    # Check for full assessment file
    full_path = os.path.join(logs_dir, f"{safe_name}_assessment.json")
    if os.path.exists(full_path):
        try:
            with open(full_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
                # If it's not a template, it's a full analysis
                return not data.get('is_template', False)
        except:
            pass
    
    return False
