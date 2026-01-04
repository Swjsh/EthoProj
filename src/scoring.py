"""
Weighted Scoring System for EthoScan

This module implements mathematical weighted scoring based on ethical frameworks.
It applies multipliers to category scores and recalculates overall scores.

Framework Weights:
- Balanced: 1x all categories
- Labor: 2.5x labor_ethics, 0.5x others
- Environment: 2.5x environment, 0.5x others
- Governance: 2.5x lobbying_influence, 0.5x others
"""

import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

# Framework weight configurations (matches frontend/lib/ethics.ts)
ETHICAL_FRAMEWORKS = {
    "balanced": {
        "label": "Balanced Standard",
        "description": "Equal weighting across all ethical pillars.",
        "weights": {
            "labor_ethics": 1.0,
            "consumer_protection": 1.0,
            "communities": 1.0,
            "environment": 1.0,
            "lobbying_influence": 1.0,
            "security_privacy": 1.0,
            "supply_chain": 1.0
        }
    },
    "labor": {
        "label": "Worker Advocacy",
        "description": "Heavy focus on labor rights, strikes, and fair pay.",
        "weights": {
            "labor_ethics": 2.5,
            "consumer_protection": 0.5,
            "communities": 1.0,
            "environment": 0.5,
            "lobbying_influence": 0.5,
            "security_privacy": 0.5,
            "supply_chain": 1.5
        }
    },
    "environment": {
        "label": "Eco-Centric",
        "description": "Prioritizes carbon footprint, pollution, and sustainability.",
        "weights": {
            "labor_ethics": 0.5,
            "consumer_protection": 0.5,
            "communities": 0.5,
            "environment": 2.5,
            "lobbying_influence": 0.5,
            "security_privacy": 0.5,
            "supply_chain": 1.0
        }
    },
    "governance": {
        "label": "Governance Watch",
        "description": "Focus on political lobbying, corruption, and leadership.",
        "weights": {
            "labor_ethics": 0.5,
            "consumer_protection": 0.5,
            "communities": 1.0,
            "environment": 0.5,
            "lobbying_influence": 2.5,
            "security_privacy": 0.5,
            "supply_chain": 0.5
        }
    }
}


def get_framework_weights(framework: str = "balanced") -> Dict[str, float]:
    """
    Get weight multipliers for a specific framework.
    
    Args:
        framework: Framework name ('balanced', 'labor', 'environment', 'governance')
    
    Returns:
        Dictionary mapping category names to weight multipliers
    """
    if framework not in ETHICAL_FRAMEWORKS:
        logger.warning(f"Unknown framework '{framework}', defaulting to 'balanced'")
        framework = "balanced"
    
    return ETHICAL_FRAMEWORKS[framework]["weights"]


def apply_framework_weights(assessment: Dict[str, Any], framework: str = "balanced") -> Dict[str, Any]:
    """
    Apply framework-specific weights to category scores and recalculate overall score.
    
    This function:
    1. Extracts category scores from ethics_breakdown
    2. Applies framework weight multipliers
    3. Normalizes weighted scores to 0-100 range
    4. Recalculates overall score as weighted average
    5. Updates the assessment with weighted scores
    
    Args:
        assessment: Ethics assessment dictionary from LLM
        framework: Framework name to apply
    
    Returns:
        Updated assessment with weighted scores
    """
    if not assessment or 'ethics_breakdown' not in assessment:
        logger.error("Invalid assessment structure - missing ethics_breakdown")
        return assessment
    
    weights = get_framework_weights(framework)
    ethics_breakdown = assessment.get('ethics_breakdown', {})
    
    # Extract raw scores
    raw_scores = {}
    for category, data in ethics_breakdown.items():
        if isinstance(data, dict) and 'score' in data:
            raw_scores[category] = data['score']
    
    if not raw_scores:
        logger.warning("No category scores found in ethics_breakdown")
        return assessment
    
    # Apply weights
    weighted_scores = {}
    total_weighted_score = 0
    total_weight = 0
    
    for category, raw_score in raw_scores.items():
        weight = weights.get(category, 1.0)
        
        # Weighted score calculation:
        # - Multiply raw score by weight
        # - This emphasizes or de-emphasizes categories
        weighted_score = raw_score * weight
        weighted_scores[category] = weighted_score
        
        # For overall calculation, we need to normalize
        total_weighted_score += weighted_score
        total_weight += weight
    
    # Calculate weighted overall score
    # Normalize by total weight to keep in 0-100 range
    if total_weight > 0:
        weighted_overall = total_weighted_score / total_weight
    else:
        weighted_overall = assessment.get('overall_score', 50)
    
    # Update assessment with weighted scores
    # Store both raw and weighted scores for transparency
    assessment['weighted_scores'] = {
        'framework': framework,
        'category_scores': weighted_scores,
        'overall_score': round(weighted_overall, 1),
        'raw_overall_score': assessment.get('overall_score', 50),
        'weights_applied': weights
    }
    
    # Update the main overall_score to reflect weighting
    assessment['overall_score'] = round(weighted_overall, 1)
    
    # Add metadata
    assessment['applied_framework'] = framework
    assessment['scoring_version'] = '2.0'  # Version with weighted scoring
    
    logger.info(f"Applied {framework} framework: {assessment.get('overall_score', 50)} → {weighted_overall:.1f}")
    logger.debug(f"Weighted category scores: {weighted_scores}")
    
    return assessment


def calculate_weighted_overall_score(category_scores: Dict[str, float], framework: str = "balanced") -> float:
    """
    Calculate weighted overall score from category scores.
    
    Args:
        category_scores: Dictionary mapping category names to scores (0-100)
        framework: Framework name to apply
    
    Returns:
        Weighted overall score (0-100)
    """
    weights = get_framework_weights(framework)
    
    total_weighted_score = 0
    total_weight = 0
    
    for category, score in category_scores.items():
        weight = weights.get(category, 1.0)
        total_weighted_score += score * weight
        total_weight += weight
    
    if total_weight > 0:
        return total_weighted_score / total_weight
    else:
        return 50.0  # Default neutral score


def validate_assessment_scores(assessment: Dict[str, Any]) -> Dict[str, Any]:
    """
    Validate that assessment scores are within expected ranges and consistent.
    
    Checks:
    - All scores are 0-100
    - Category scores exist
    - Overall score matches category average (within tolerance)
    
    Args:
        assessment: Ethics assessment dictionary
    
    Returns:
        Dictionary with validation results
    """
    issues = []
    warnings = []
    
    # Check overall score
    overall_score = assessment.get('overall_score')
    if overall_score is None:
        issues.append("Missing overall_score")
    elif not (0 <= overall_score <= 100):
        issues.append(f"Overall score {overall_score} out of range [0, 100]")
    
    # Check category scores
    ethics_breakdown = assessment.get('ethics_breakdown', {})
    if not ethics_breakdown:
        issues.append("Missing ethics_breakdown")
    else:
        category_scores = []
        for category, data in ethics_breakdown.items():
            if isinstance(data, dict):
                score = data.get('score')
                if score is None:
                    warnings.append(f"Missing score for category {category}")
                elif not (0 <= score <= 100):
                    issues.append(f"Category {category} score {score} out of range [0, 100]")
                else:
                    category_scores.append(score)
        
        # Check if overall score is reasonable average of categories
        if category_scores and overall_score is not None:
            avg_category_score = sum(category_scores) / len(category_scores)
            diff = abs(overall_score - avg_category_score)
            if diff > 20:  # Allow 20 point tolerance
                warnings.append(
                    f"Overall score {overall_score} differs significantly from "
                    f"category average {avg_category_score:.1f} (diff: {diff:.1f})"
                )
    
    return {
        "valid": len(issues) == 0,
        "issues": issues,
        "warnings": warnings
    }
