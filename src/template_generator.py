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
        }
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
        }
    },
    "apple": {
        "sector": "Technology",
        "overall_ethics_rating": "Mixed",
        "overall_score": 64,
        "corporate_persona": "The Premium Encloser",
        "ethics_tags": ["Privacy Leader", "Supply Chain Complexity", "Right to Repair", "Market Dominance"],
        "headline_verdict": "Apple leads the industry in consumer privacy and renewable energy use, but continues to face scrutiny over worker rights in its global supply chain and closed ecosystem practices.",
        "human_cost_summary": "Supply chain workers in East Asia have faced documented high-pressure conditions. Developers and competitors claim harm from 'App Store' gatekeeping and high commissions.",
        "consumer_recommendation": {
            "verdict": "caution",
            "emoji": "⚠️",
            "summary": "Strong on privacy and environment, but problematic on repairability and supply chain labor. Recommended with caution.",
            "deal_breaker_override": False,
            "better_alternatives_exist": True
        },
        "ethics_breakdown": {
            "labor_ethics": {"rating": "Mixed", "score": 55, "one_liner": "Strong corporate policies vs. persistent supplier-level labor issues.", "verified_issues": "Ongoing reports of excessive overtime and poor living conditions in assembly partner factories.", "severity": 3, "links": []},
            "consumer_protection": {"rating": "Positive", "score": 85, "one_liner": "Industry leader in on-device privacy and security.", "verified_issues": "Aggressive ecosystem locking and anti-repair hardware designs.", "severity": 2, "links": []},
            "communities": {"rating": "Mixed", "score": 60, "one_liner": "Significant tax contributions with complex offshore structures.", "verified_issues": "Accused of using dominant market position to stifle smaller community-based developers.", "severity": 3, "links": []},
            "environment": {"rating": "Mostly Positive", "score": 82, "one_liner": "Aggressive carbon neutrality goals and recycled material use.", "verified_issues": "Electronic waste concerns due to difficult-to-repair product designs.", "severity": 2, "links": []},
            "lobbying_influence": {"rating": "Mixed", "score": 50, "one_liner": "Significant lobbying on antitrust and trade policies.", "verified_issues": "Heavy spending to influence legislation related to Right to Repair and digital market regulations.", "severity": 3, "links": []}
        }
    }
}

def generate_template_assessment(company_name: str, context_docs: List[Dict] = None) -> Dict[str, Any]:
    """Generate a high-quality template assessment."""
    name_lower = company_name.lower().replace(" ", "").replace(".", "")
    
    # Check if we have a known template
    template = KNOWN_TEMPLATES.get(name_lower)
    
    if not template:
        # Check for partial matches
        for k, v in KNOWN_TEMPLATES.items():
            if k in name_lower or name_lower in k:
                template = v
                break
                
    if not template:
        template = _generate_generic_template(company_name, context_docs)

    # Base structure with all required keys to prevent frontend "Calculated... 0" bugs
    assessment = {
        "company_name": company_name,
        "sector": template.get("sector", "Unknown"),
        "overall_ethics_rating": template.get("overall_ethics_rating", "Mixed"),
        "overall_score": template.get("overall_score", 50),
        "ethics_confidence": "Low (Template)",
        "is_template": True,
        "corporate_persona": template.get("corporate_persona", "The Unknown Entity"),
        "headline_verdict": template.get("headline_verdict", f"Initial scan in progress for {company_name}."),
        "human_cost_summary": template.get("human_cost_summary", "Full investigative report required to assess human impact."),
        "consumer_recommendation": template.get("consumer_recommendation", {
            "verdict": "caution",
            "emoji": "⚖️",
            "summary": "Analyzing ethical footprint. Exercise normal consumer discretion.",
            "deal_breaker_override": False,
            "better_alternatives_exist": False
        }),
        "ethics_breakdown": template.get("ethics_breakdown", {
            "labor_ethics": {"rating": "Unknown", "score": 50, "one_liner": "Analysis pending.", "links": []},
            "consumer_protection": {"rating": "Unknown", "score": 50, "one_liner": "Analysis pending.", "links": []},
            "communities": {"rating": "Unknown", "score": 50, "one_liner": "Analysis pending.", "links": []},
            "environment": {"rating": "Unknown", "score": 50, "one_liner": "Analysis pending.", "links": []},
            "lobbying_influence": {"rating": "Unknown", "score": 50, "one_liner": "Analysis pending.", "links": []}
        }),
        "risk_metrics": {
            "severity_impact": 2.5,
            "evidence_strength": 30,
            "sector_benchmark": 50
        },
        "key_evidence": [],
        "external_ratings": {}
    }
    
    return assessment

def _generate_generic_template(company_name: str, context_docs: List[Dict] = None) -> Dict:
    """Generate a generic structure for unknown companies."""
    # Simplified logic - focus on returning a valid structure
    return {
        "sector": "General Industry",
        "overall_ethics_rating": "Mixed",
        "overall_score": 50,
        "corporate_persona": "The Modern Enterprise",
    }

def save_template_assessment(company_name: str, assessment: Dict) -> str:
    logs_dir = os.path.join(os.path.dirname(__file__), '..', 'logs')
    os.makedirs(logs_dir, exist_ok=True)
    safe_name = company_name.replace(' ', '_').lower()
    filepath = os.path.join(logs_dir, f"{safe_name}_assessment.json")
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(assessment, f, indent=2, ensure_ascii=False)
    return filepath
