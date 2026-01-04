"""
Tests for weighted scoring system.

Run with: pytest tests/test_scoring.py -v
"""

import pytest
import sys
import os

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from scoring import (
    get_framework_weights,
    apply_framework_weights,
    calculate_weighted_overall_score,
    validate_assessment_scores,
    ETHICAL_FRAMEWORKS
)


class TestFrameworkWeights:
    """Test framework weight retrieval."""
    
    def test_balanced_weights(self):
        """Balanced framework should have all 1.0 weights."""
        weights = get_framework_weights("balanced")
        assert all(w == 1.0 for w in weights.values())
    
    def test_labor_weights(self):
        """Labor framework should emphasize labor_ethics."""
        weights = get_framework_weights("labor")
        assert weights["labor_ethics"] == 2.5
        assert weights["consumer_protection"] == 0.5
    
    def test_environment_weights(self):
        """Environment framework should emphasize environment."""
        weights = get_framework_weights("environment")
        assert weights["environment"] == 2.5
        assert weights["labor_ethics"] == 0.5
    
    def test_governance_weights(self):
        """Governance framework should emphasize lobbying_influence."""
        weights = get_framework_weights("governance")
        assert weights["lobbying_influence"] == 2.5
    
    def test_unknown_framework_defaults_to_balanced(self):
        """Unknown framework should default to balanced."""
        weights = get_framework_weights("unknown_framework")
        assert all(w == 1.0 for w in weights.values())


class TestWeightedScoring:
    """Test weighted scoring calculations."""
    
    def test_balanced_framework_no_change(self):
        """Balanced framework should not change overall score."""
        assessment = {
            "overall_score": 60,
            "ethics_breakdown": {
                "labor_ethics": {"score": 60},
                "consumer_protection": {"score": 60},
                "communities": {"score": 60},
                "environment": {"score": 60},
                "lobbying_influence": {"score": 60}
            }
        }
        
        result = apply_framework_weights(assessment, "balanced")
        
        # Balanced should not change the score
        assert result["overall_score"] == 60
        assert result["applied_framework"] == "balanced"
    
    def test_labor_framework_increases_labor_impact(self):
        """Labor framework should increase impact of labor score."""
        assessment = {
            "overall_score": 50,
            "ethics_breakdown": {
                "labor_ethics": {"score": 20},  # Poor labor score
                "consumer_protection": {"score": 60},
                "communities": {"score": 60},
                "environment": {"score": 60},
                "lobbying_influence": {"score": 60}
            }
        }
        
        result = apply_framework_weights(assessment, "labor")
        
        # With labor framework, the poor labor score (20) should pull down overall score
        # Labor is weighted 2.5x, others 0.5x
        # Weighted: (20*2.5 + 60*0.5 + 60*1 + 60*0.5 + 60*0.5) / (2.5+0.5+1+0.5+0.5)
        # = (50 + 30 + 60 + 30 + 30) / 5 = 200 / 5 = 40
        assert result["overall_score"] < 50  # Should be lower than balanced
        assert result["overall_score"] == pytest.approx(40, abs=1)
    
    def test_environment_framework_increases_env_impact(self):
        """Environment framework should increase impact of environment score."""
        assessment = {
            "overall_score": 50,
            "ethics_breakdown": {
                "labor_ethics": {"score": 60},
                "consumer_protection": {"score": 60},
                "communities": {"score": 60},
                "environment": {"score": 20},  # Poor environment score
                "lobbying_influence": {"score": 60}
            }
        }
        
        result = apply_framework_weights(assessment, "environment")
        
        # Environment weighted 2.5x should pull down overall score
        assert result["overall_score"] < 50
        assert result["overall_score"] == pytest.approx(40, abs=3)  # Allow 3 point tolerance
    
    def test_weighted_scores_stored(self):
        """Weighted scores should be stored in assessment."""
        assessment = {
            "overall_score": 50,
            "ethics_breakdown": {
                "labor_ethics": {"score": 50},
                "consumer_protection": {"score": 50},
                "communities": {"score": 50},
                "environment": {"score": 50},
                "lobbying_influence": {"score": 50}
            }
        }
        
        result = apply_framework_weights(assessment, "labor")
        
        assert "weighted_scores" in result
        assert result["weighted_scores"]["framework"] == "labor"
        assert "category_scores" in result["weighted_scores"]
        assert "weights_applied" in result["weighted_scores"]
    
    def test_raw_score_preserved(self):
        """Raw overall score should be preserved."""
        assessment = {
            "overall_score": 50,
            "ethics_breakdown": {
                "labor_ethics": {"score": 20},
                "consumer_protection": {"score": 60},
                "communities": {"score": 60},
                "environment": {"score": 60},
                "lobbying_influence": {"score": 60}
            }
        }
        
        result = apply_framework_weights(assessment, "labor")
        
        assert result["weighted_scores"]["raw_overall_score"] == 50


class TestScoreValidation:
    """Test score validation."""
    
    def test_valid_assessment(self):
        """Valid assessment should pass validation."""
        assessment = {
            "overall_score": 50,
            "ethics_breakdown": {
                "labor_ethics": {"score": 50},
                "consumer_protection": {"score": 50}
            }
        }
        
        validation = validate_assessment_scores(assessment)
        assert validation["valid"] is True
        assert len(validation["issues"]) == 0
    
    def test_missing_overall_score(self):
        """Missing overall score should fail validation."""
        assessment = {
            "ethics_breakdown": {
                "labor_ethics": {"score": 50}
            }
        }
        
        validation = validate_assessment_scores(assessment)
        assert validation["valid"] is False
        assert any("overall_score" in issue for issue in validation["issues"])
    
    def test_score_out_of_range(self):
        """Score outside 0-100 should fail validation."""
        assessment = {
            "overall_score": 150,  # Invalid
            "ethics_breakdown": {
                "labor_ethics": {"score": 50}
            }
        }
        
        validation = validate_assessment_scores(assessment)
        assert validation["valid"] is False
    
    def test_category_score_out_of_range(self):
        """Category score outside 0-100 should fail validation."""
        assessment = {
            "overall_score": 50,
            "ethics_breakdown": {
                "labor_ethics": {"score": -10}  # Invalid
            }
        }
        
        validation = validate_assessment_scores(assessment)
        assert validation["valid"] is False


class TestEdgeCases:
    """Test edge cases and error handling."""
    
    def test_empty_assessment(self):
        """Empty assessment should be handled gracefully."""
        result = apply_framework_weights({}, "balanced")
        assert result == {}
    
    def test_missing_ethics_breakdown(self):
        """Missing ethics_breakdown should be handled."""
        assessment = {"overall_score": 50}
        result = apply_framework_weights(assessment, "balanced")
        # Should return original assessment unchanged
        assert result == assessment
    
    def test_all_zero_scores(self):
        """All zero scores should work."""
        assessment = {
            "overall_score": 0,
            "ethics_breakdown": {
                "labor_ethics": {"score": 0},
                "consumer_protection": {"score": 0}
            }
        }
        
        result = apply_framework_weights(assessment, "balanced")
        assert result["overall_score"] == 0
    
    def test_all_perfect_scores(self):
        """All 100 scores should work."""
        assessment = {
            "overall_score": 100,
            "ethics_breakdown": {
                "labor_ethics": {"score": 100},
                "consumer_protection": {"score": 100}
            }
        }
        
        result = apply_framework_weights(assessment, "balanced")
        assert result["overall_score"] == 100


class TestCalculateWeightedScore:
    """Test direct weighted score calculation."""
    
    def test_calculate_balanced(self):
        """Calculate weighted score with balanced framework."""
        scores = {
            "labor_ethics": 60,
            "consumer_protection": 40,
            "communities": 50,
            "environment": 70,
            "lobbying_influence": 30
        }
        
        result = calculate_weighted_overall_score(scores, "balanced")
        # Average: (60+40+50+70+30)/5 = 50
        assert result == 50
    
    def test_calculate_labor_emphasis(self):
        """Calculate weighted score with labor framework."""
        scores = {
            "labor_ethics": 100,  # Excellent labor
            "consumer_protection": 0,
            "communities": 0,
            "environment": 0,
            "lobbying_influence": 0
        }
        
        result = calculate_weighted_overall_score(scores, "labor")
        # Labor weighted 2.5x should dominate
        # (100*2.5 + 0*0.5 + 0*1 + 0*0.5 + 0*0.5) / (2.5+0.5+1+0.5+0.5)
        # = 250 / 5 = 50
        assert result == pytest.approx(50, abs=1)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
