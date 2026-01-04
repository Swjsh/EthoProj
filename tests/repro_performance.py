import time
import unittest
import logging
from unittest.mock import patch
import sys
import os

# Ensure src is in path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'src'))

from src.scraper import scrape_context
import search_backends # Import it so it's in sys.modules

# Configure logging to see what's happening
logging.basicConfig(level=logging.INFO)

class TestPerformance(unittest.TestCase):
    @patch('search_backends.cascading_search')
    def test_performance_baseline(self, mock_search):
        print("\nStarting performance test...")
        
        # Simulate 0.5s latency per search (smaller than 1s to be quicker but still noticeable)
        # 50 queries * 0.5s = 25s if serial.
        DELAY = 0.5
        
        def side_effect(query, max_results=5):
            time.sleep(DELAY) 
            # Return unique URL based on query hash or similar to ensure seen_urls doesn't block adding to results
            unique_id = hash(query)
            return [{'url': f'http://example.com/{unique_id}', 'title': 'Test', 'snippet': 'test', 'source': 'mock'}]
        
        mock_search.side_effect = side_effect
        
        start_time = time.time()
        
        # Run with a few phases to demonstrate the issue
        # web_search: 14 queries
        # government: 8 queries
        # Total 22 queries. Expect ~11s if serial.
        scrape_context("Test Company", limit=100, enabled_phases=["web_search", "government"])
        
        end_time = time.time()
        duration = end_time - start_time
        
        print(f"Time taken: {duration:.2f}s")
        print(f"Expected serial time: ~{22 * DELAY}s")
        
        # If optimization works (parallel phases), it should be max(web_search, government) roughly
        # web_search 14 * 0.5 = 7s.
        # If parallel queries within phase, even faster.
        
if __name__ == '__main__':
    unittest.main()
