import unittest
from unittest.mock import patch, MagicMock
import sys
import os
import json

# Add src to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../src')))

from llm_service import LLMService

class TestLLMService(unittest.TestCase):

    def setUp(self):
        self.service = LLMService(provider="mock")
        self.sample_context = [
            {"title": "Article 1", "full_text": "Some text about labor."}
        ]
        self.sample_assessment = {
            "company_name": "Test Corp",
            "overall_ethics_rating": "Mixed"
        }

    def test_analyze_ethics_mock(self):
        result = self.service.analyze_ethics("Test Corp", self.sample_context)
        self.assertIsInstance(result, dict)
        self.assertEqual(result.get("company_name"), "Test Corp") # Service returns company name
        self.assertIn("ethics_breakdown", result)
        self.assertIn("external_ratings", result)
        # Mock provider returns basic structure
        self.assertIsNotNone(result)

    def test_generate_card_copy_mock(self):
        result = self.service.generate_card_copy(self.sample_assessment)
        self.assertIsInstance(result, dict)
        self.assertIn("card_label", result)
        self.assertIn("card_body", result)

    def test_generate_report_mock(self):
        result = self.service.generate_report("Test Corp", self.sample_assessment, self.sample_context)
        self.assertIsInstance(result, str)
        # Mock provider generates markdown report
        self.assertTrue(len(result) > 0)

    def test_invalid_provider(self):
        service = LLMService(provider="invalid_provider")
        with self.assertRaises(ValueError):
            service._call_provider("sys", "user")

if __name__ == '__main__':
    unittest.main()
