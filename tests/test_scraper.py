import unittest
from unittest.mock import patch, MagicMock
import sys
import os

# Add src to path so we can import scraper
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '../src')))

from scraper import search_company, fetch_full_content, scrape_context

class TestScraper(unittest.TestCase):

    @patch('scraper.time')
    @patch('scraper.random')
    @patch('duckduckgo_search.DDGS')
    def test_search_company_success(self, mock_ddgs_cls, mock_random, mock_time):
        # Setup mock
        mock_ddgs_instance = MagicMock()
        mock_ddgs_cls.return_value = mock_ddgs_instance

        # Mock results from DDGS.text() - returns list with href, title, body
        mock_ddgs_instance.text.return_value = [
            {'href': 'http://example.com/1', 'title': 'Result 1', 'body': 'Snippet 1'},
            {'href': 'http://example.com/2', 'title': 'Result 2', 'body': 'Snippet 2'}
        ]

        # Prevent actual delays
        mock_random.uniform.return_value = 0.1
        mock_time.sleep.return_value = None

        results = search_company("Test Corp", max_results=25)

        # search_company returns list of dicts with url, title, snippet, etc.
        self.assertIsInstance(results, list)
        self.assertTrue(len(results) > 0)
        # Check structure of first result
        first_result = results[0]
        self.assertIn('url', first_result)
        self.assertIn('title', first_result)

    @patch('scraper.get_session')
    @patch('scraper.trafilatura')
    def test_fetch_full_content_success(self, mock_trafilatura, mock_get_session):
        # Setup mock session and response
        mock_session = MagicMock()
        mock_response = MagicMock()
        mock_response.text = "<html>Content</html>"
        mock_session.get.return_value = mock_response
        mock_get_session.return_value = mock_session

        # Mock trafilatura.bare_extraction to return dict with text
        mock_trafilatura.bare_extraction.return_value = {
            'text': 'This is extracted article content from the page.',
            'image': None,
            'sitename': 'example.com',
            'date': None
        }

        result = fetch_full_content("http://example.com/article")

        self.assertIsNotNone(result)
        self.assertIsInstance(result, dict)
        self.assertIn('text', result)

    @patch('scraper.get_session')
    @patch('scraper.trafilatura')
    def test_fetch_full_content_no_content(self, mock_trafilatura, mock_get_session):
        # Setup mock session and response
        mock_session = MagicMock()
        mock_response = MagicMock()
        mock_response.text = "<html>Empty</html>"
        mock_session.get.return_value = mock_response
        mock_get_session.return_value = mock_session

        # Mock trafilatura.bare_extraction to return None (no extractable content)
        mock_trafilatura.bare_extraction.return_value = None

        result = fetch_full_content("http://example.com/empty")

        self.assertIsNone(result)

    @patch('scraper.time')
    @patch('scraper.random')
    @patch('scraper.search_company')
    @patch('scraper.fetch_full_content')
    def test_scrape_context_flow(self, mock_fetch, mock_search, mock_random, mock_time):
        # Setup mocks - search_company returns list of dicts
        mock_search.return_value = [
            {'url': 'http://url1.com', 'title': 'Doc 1', 'snippet': 'Test snippet 1', 'tier': 2, 'query': 'test', 'phase': 'general'},
            {'url': 'http://url2.com', 'title': 'Doc 2', 'snippet': 'Test snippet 2', 'tier': 3, 'query': 'test', 'phase': 'general'}
        ]
        
        # fetch_full_content returns strings (or None)
        mock_fetch.side_effect = ['Full content for doc 1', None]
        
        # Prevent actual delays
        mock_random.uniform.return_value = 0.1
        mock_time.sleep.return_value = None

        results = scrape_context("Test Corp", limit=2, fast_mode=False)

        self.assertEqual(len(results), 2)
        self.assertEqual(results[0]['title'], 'Doc 1')
        self.assertEqual(results[0]['full_text'], 'Full content for doc 1')
        # Second doc should use snippet as fallback since fetch returned None
        self.assertEqual(results[1]['full_text'], 'Test snippet 2')

if __name__ == '__main__':
    unittest.main()
