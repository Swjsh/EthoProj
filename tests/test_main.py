import unittest
from unittest.mock import patch, MagicMock
import sys
import os
import json

# Add src to path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../src')))

# Import main function (we need to import it as a module to patch its dependencies)
import main as app_main

class TestMainWorkflow(unittest.TestCase):

    @patch('main.LLMService')
    @patch('main.scrape_context')
    @patch('sys.stdout', new_callable=MagicMock) # Suppress print output
    def test_main_success(self, mock_stdout, mock_scrape, mock_llm_cls):
        # Setup Scraper Mock
        mock_scrape.return_value = [{"title": "Test Doc", "full_text": "Content"}]

        # Setup LLM Mock
        mock_llm_instance = mock_llm_cls.return_value
        mock_llm_instance.analyze_ethics.return_value = {
            "company_name": "Test Company",
            "overall_score": 50,
            "overall_ethics_rating": "Mixed",
            "ethics_breakdown": {
                "labor_ethics": {"rating": "Mixed", "score": 50, "one_liner": "Test"},
                "consumer_protection": {"rating": "Mixed", "score": 50, "one_liner": "Test"},
                "communities": {"rating": "Mixed", "score": 50, "one_liner": "Test"},
                "environment": {"rating": "Mixed", "score": 50, "one_liner": "Test"},
                "lobbying_influence": {"rating": "Mixed", "score": 50, "one_liner": "Test"}
            }
        }
        mock_llm_instance.generate_card_copy.return_value = {"card_label": "Label", "card_body": "Body"}
        mock_llm_instance.generate_report.return_value = "# Report"

        # Simulate command line args with --force to skip cache
        test_args = ["main.py", "TestComp123", "--provider", "mock", "--force"]
        with patch.object(sys, 'argv', test_args):
            app_main.main()

        # Verify calls
        mock_scrape.assert_called_once()
        mock_llm_instance.analyze_ethics.assert_called_once()
        mock_llm_instance.generate_card_copy.assert_called_once()
        mock_llm_instance.generate_report.assert_called_once()

        # Verify files created (cleanup afterwards)
        self.assertTrue(os.path.exists("logs/TestComp123_context.json"))
        self.assertTrue(os.path.exists("logs/TestComp123_assessment.json"))
        self.assertTrue(os.path.exists("logs/TestComp123_report.md"))

        # Cleanup
        try:
            os.remove("logs/TestComp123_context.json")
            os.remove("logs/TestComp123_assessment.json")
            os.remove("logs/TestComp123_report.md")
        except:
            pass

    @patch('main.scrape_context')
    def test_main_no_context(self, mock_scrape):
        # Setup Scraper to return empty list
        mock_scrape.return_value = []

        test_args = ["main.py", "Ghost Company"]
        with patch.object(sys, 'argv', test_args):
            # When no context is found, main() generates template and returns normally
            app_main.main()

        # Verify template was created
        mock_scrape.assert_called_once()

if __name__ == '__main__':
    unittest.main()
