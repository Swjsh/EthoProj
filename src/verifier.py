"""
Claim Verification Service

Verifies claims from Reddit and other sources against official records:
- SEC EDGAR (company filings)
- State Attorney General sites
- FTC enforcement actions
- Court records (PACER-like searches)
- News verification
"""

import logging
import re
import time
import random
from typing import List, Dict, Optional, Tuple
import trafilatura

logger = logging.getLogger(__name__)

# Official source domains for verification
OFFICIAL_SOURCES = {
    "sec.gov": {"name": "SEC EDGAR", "type": "regulatory", "weight": 0.95},
    "ftc.gov": {"name": "FTC", "type": "regulatory", "weight": 0.95},
    "justice.gov": {"name": "DOJ", "type": "legal", "weight": 0.95},
    "courtlistener.com": {"name": "Court Records", "type": "legal", "weight": 0.85},
    "law.cornell.edu": {"name": "Legal Info", "type": "legal", "weight": 0.80},
    "bbb.org": {"name": "BBB", "type": "consumer", "weight": 0.70},
    "consumerfinance.gov": {"name": "CFPB", "type": "regulatory", "weight": 0.90},
    "osha.gov": {"name": "OSHA", "type": "regulatory", "weight": 0.90},
    "epa.gov": {"name": "EPA", "type": "regulatory", "weight": 0.90},
    "dol.gov": {"name": "Dept of Labor", "type": "regulatory", "weight": 0.90},
    "nlrb.gov": {"name": "NLRB", "type": "regulatory", "weight": 0.90},
    "eeoc.gov": {"name": "EEOC", "type": "regulatory", "weight": 0.90},
    "cpsc.gov": {"name": "CPSC", "type": "regulatory", "weight": 0.90},
    "fda.gov": {"name": "FDA", "type": "regulatory", "weight": 0.90},
    "reuters.com": {"name": "Reuters", "type": "news", "weight": 0.75},
    "apnews.com": {"name": "AP News", "type": "news", "weight": 0.75},
    "nytimes.com": {"name": "NY Times", "type": "news", "weight": 0.70},
    "wsj.com": {"name": "Wall Street Journal", "type": "news", "weight": 0.70},
    "theguardian.com": {"name": "The Guardian", "type": "news", "weight": 0.70},
    "propublica.org": {"name": "ProPublica", "type": "news", "weight": 0.85},
}

class ClaimVerifier:
    def __init__(self):
        self.verified_claims: List[Dict] = []
        self.verification_score = 0.0
        self.official_sources_found: List[Dict] = []
    
    def extract_claims_from_reddit(self, content: str) -> List[str]:
        """Extract verifiable claims from Reddit content."""
        claims = []
        
        # Patterns that indicate claims
        claim_patterns = [
            r"(?:they|the company|it)\s+(?:was|were|has been|have been)\s+(?:sued|fined|charged|accused|found guilty)",
            r"(?:lawsuit|settlement|fine|penalty)\s+(?:of|for|worth)\s+\$[\d,]+",
            r"(?:class action|antitrust|discrimination|harassment)\s+(?:lawsuit|case|suit)",
            r"(?:sweatshop|child labor|forced labor|exploitation)",
            r"(?:environmental|pollution|toxic|hazardous)\s+(?:violation|damage|spill)",
            r"(?:data breach|privacy violation|security incident)",
            r"(?:layoff|mass firing|union bust)",
            r"(?:fraud|scam|deceptive|misleading)\s+(?:practice|advertising|claim)",
        ]
        
        sentences = re.split(r'[.!?]+', content)
        for sentence in sentences:
            sentence = sentence.strip()
            if len(sentence) > 20:
                for pattern in claim_patterns:
                    if re.search(pattern, sentence, re.IGNORECASE):
                        claims.append(sentence)
                        break
        
        return list(set(claims))[:10]  # Limit to 10 unique claims
    
    def search_official_sources(self, company_name: str, claim: str) -> List[Dict]:
        """Search official government and legal sources for verification."""
        found_sources = []
        
        # Build search queries
        search_terms = [
            f'site:sec.gov "{company_name}"',
            f'site:ftc.gov "{company_name}" enforcement',
            f'site:justice.gov "{company_name}"',
            f'site:dol.gov "{company_name}"',
            f'site:courtlistener.com "{company_name}"',
        ]
        
        try:
            from ddgs import DDGS
        except ImportError:
            from duckduckgo_search import DDGS
        
        for query in search_terms[:3]:  # Limit searches to avoid rate limits
            try:
                ddgs = DDGS()
                results = list(ddgs.text(query, max_results=3))
                
                for r in results:
                    url = r.get('href') or r.get('link', '')
                    title = r.get('title', '')
                    
                    # Check if it's from an official source
                    for domain, info in OFFICIAL_SOURCES.items():
                        if domain in url:
                            found_sources.append({
                                "url": url,
                                "title": title,
                                "source_name": info["name"],
                                "source_type": info["type"],
                                "weight": info["weight"],
                                "related_claim": claim[:100] if claim else ""
                            })
                            break
                
                time.sleep(random.uniform(0.5, 1.5))
            except Exception as e:
                logger.warning(f"Search failed for {query}: {e}")
        
        return found_sources
    
    def verify_claim(self, company_name: str, claim: str) -> Tuple[bool, float, List[Dict]]:
        """Verify a single claim against official sources."""
        sources = self.search_official_sources(company_name, claim)
        
        if not sources:
            return False, 0.0, []
        
        # Calculate verification score based on source weights
        max_weight = max(s["weight"] for s in sources) if sources else 0
        
        return len(sources) > 0, max_weight, sources
    
    def verify_context(self, company_name: str, context_docs: List[Dict]) -> Dict:
        """Verify all claims in context documents."""
        all_claims = []
        reddit_docs = []
        
        # OPTIMIZATION: Check if scraper already found official sources
        # This avoids redundant DDGS searches when we have .gov evidence
        official_docs = [doc for doc in context_docs if doc.get('credibility_tier', 6) <= 2]
        if len(official_docs) >= 3:
            logger.info(f"Skipping verification searches - found {len(official_docs)} official sources in scraper results")
            # Build result from existing sources
            official_sources = []
            for doc in official_docs:
                url = doc.get('url', '')
                for domain, info in OFFICIAL_SOURCES.items():
                    if domain in url.lower():
                        official_sources.append({
                            "url": url,
                            "title": doc.get('title', ''),
                            "source_name": info["name"],
                            "source_type": info["type"],
                            "weight": info["weight"],
                            "related_claim": ""
                        })
                        break
            
            regulatory_count = sum(1 for s in official_sources if s.get("source_type") == "regulatory")
            legal_count = sum(1 for s in official_sources if s.get("source_type") == "legal")
            news_count = sum(1 for s in official_sources if s.get("source_type") == "news")
            
            return {
                "verification_score": min(100, len(official_sources) * 20 + regulatory_count * 10),
                "verified_claims": [],
                "official_sources": official_sources,
                "reddit_sources_count": sum(1 for doc in context_docs if "reddit.com" in doc.get("url", "")),
                "total_claims_found": 0,
                "regulatory_sources": regulatory_count,
                "legal_sources": legal_count,
                "news_sources": news_count
            }
        
        # Find Reddit articles and extract claims
        for doc in context_docs:
            url = doc.get("url", "")
            if "reddit.com" in url:
                reddit_docs.append(doc)
                claims = self.extract_claims_from_reddit(doc.get("full_text", ""))
                all_claims.extend(claims)
        
        logger.info(f"Found {len(reddit_docs)} Reddit sources, {len(all_claims)} claims to verify")
        
        # Verify claims
        verified_claims = []
        total_score = 0.0
        
        for claim in all_claims[:5]:  # Limit to 5 claims to avoid rate limits
            is_verified, score, sources = self.verify_claim(company_name, claim)
            
            if sources:
                verified_claims.append({
                    "claim": claim,
                    "verified": is_verified,
                    "confidence": score,
                    "sources": sources
                })
                total_score += score
                self.official_sources_found.extend(sources)
        
        # Also search for general official records about the company
        general_sources = self.search_official_sources(company_name, "")
        self.official_sources_found.extend(general_sources)
        
        # Calculate overall verification score
        unique_sources = {s["url"]: s for s in self.official_sources_found}.values()
        
        if unique_sources:
            # Weight by source type
            regulatory_count = sum(1 for s in unique_sources if s["source_type"] == "regulatory")
            legal_count = sum(1 for s in unique_sources if s["source_type"] == "legal")
            news_count = sum(1 for s in unique_sources if s["source_type"] == "news")
            
            # Higher score for more regulatory/legal sources
            base_score = min(100, len(list(unique_sources)) * 15)
            type_bonus = (regulatory_count * 10) + (legal_count * 8) + (news_count * 3)
            
            self.verification_score = min(100, base_score + type_bonus)
        else:
            self.verification_score = 0
        
        return {
            "verification_score": round(self.verification_score, 1),
            "verified_claims": verified_claims,
            "official_sources": list(unique_sources),
            "reddit_sources_count": len(reddit_docs),
            "total_claims_found": len(all_claims),
            "regulatory_sources": regulatory_count if unique_sources else 0,
            "legal_sources": legal_count if unique_sources else 0,
            "news_sources": news_count if unique_sources else 0
        }


def verify_company_claims(company_name: str, context_docs: List[Dict]) -> Dict:
    """Main entry point for claim verification."""
    verifier = ClaimVerifier()
    return verifier.verify_context(company_name, context_docs)
