#!/usr/bin/env python3
"""
Cache Performance Test Script
=============================

Tests cache sync flow optimizations and measures performance improvements
"""

import json
import time
import sys
import os
from pathlib import Path
from datetime import datetime, timedelta

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'functions', 'src'))

try:
    from cache_manager import CacheManager
    from cache_optimizer import CacheOptimizer
except ImportError as e:
    print(f"Import error: {e}")
    print("Make sure to run from project root and functions/src exists")
    sys.exit(1)

class CachePerformanceTest:
    def __init__(self):
        self.test_companies = [
            "Patagonia",
            "Tesla", 
            "Apple",
            "Nestle",
            "Nike",
            "Microsoft",
            "Amazon",
            "Starbucks"
        ]
        
        self.results = {
            "timestamp": datetime.now().isoformat(),
            "tests": [],
            "summary": {}
        }
    
    def test_cache_hit_performance(self):
        """Test cache hit vs miss performance"""
        print("\n=== Testing Cache Hit Performance ===")
        
        cache_manager = CacheManager()
        optimizer = CacheOptimizer()
        
        # Clear existing cache for clean test
        for company in self.test_companies:
            cache_path = cache_manager._get_cache_path(company)
            if cache_path.exists():
                cache_path.unlink()
        
        # Test 1: Cold cache (misses)
        print("\n1. Cold Cache (Misses):")
        cold_times = []
        
        for company in self.test_companies[:3]:  # Test first 3
            start = time.time()
            result = cache_manager.get(company)
            load_time = time.time() - start
            
            if result is None:
                cold_times.append(load_time)
                print(f"   {company}: MISS in {load_time:.3f}s")
            else:
                print(f"   {company}: Unexpected hit")
        
        cold_avg = sum(cold_times) / len(cold_times) if cold_times else 0
        
        # Test 2: Warm cache (hits)
        print("\n2. Warm Cache (Hits):")
        # Pre-populate cache
        for company in self.test_companies[:3]:
            mock_data = {
                "company_name": company,
                "overall_score": 75,
                "overall_ethics_rating": "Mixed"
            }
            cache_manager.save(company, mock_data)
        
        warm_times = []
        for company in self.test_companies[:3]:
            start = time.time()
            result = cache_manager.get(company)
            load_time = time.time() - start
            
            if result:
                warm_times.append(load_time)
                print(f"   {company}: HIT in {load_time:.3f}s")
            else:
                print(f"   {company}: Unexpected miss")
        
        warm_avg = sum(warm_times) / len(warm_times) if warm_times else 0
        
        # Test 3: L1 Memory Cache
        print("\n3. L1 Memory Cache (Subsequent Hits):")
        l1_times = []
        
        for company in self.test_companies[:3]:
            # First call promotes to L1
            cache_manager.get(company)
            
            # Second call should be L1
            start = time.time()
            result = cache_manager.get(company)
            load_time = time.time() - start
            
            if result:
                l1_times.append(load_time)
                print(f"   {company}: L1 HIT in {load_time:.4f}s")
        
        l1_avg = sum(l1_times) / len(l1_times) if l1_times else 0
        
        # Record results
        test_result = {
            "name": "Cache Hit Performance",
            "cold_cache_avg": round(cold_avg, 4),
            "warm_cache_avg": round(warm_avg, 4),
            "l1_cache_avg": round(l1_avg, 4),
            "improvement_l2": round((cold_avg - warm_avg) / cold_avg * 100, 1) if cold_avg > 0 else 0,
            "improvement_l1": round((cold_avg - l1_avg) / cold_avg * 100, 1) if cold_avg > 0 else 0
        }
        
        self.results["tests"].append(test_result)
        
        print(f"\n=== Results ===")
        print(f"Cold Cache (L2 Miss): {cold_avg:.4f}s")
        print(f"Warm Cache (L2 Hit): {warm_avg:.4f}s")
        print(f"Memory Cache (L1 Hit): {l1_avg:.4f}s")
        print(f"L2 Improvement: {test_result['improvement_l2']}%")
        print(f"L1 Improvement: {test_result['improvement_l1']}%")
        
        return test_result
    
    def test_cache_warming_performance(self):
        """Test cache warming effectiveness"""
        print("\n=== Testing Cache Warming Performance ===")
        
        optimizer = CacheOptimizer()
        cache_manager = CacheManager()
        
        # Clear cache
        for company in self.test_companies:
            cache_path = cache_manager._get_cache_path(company)
            if cache_path.exists():
                cache_path.unlink()
        
        # Test priority scoring
        print("\n1. Priority Scoring:")
        priorities = []
        for company in self.test_companies[:5]:
            priority = optimizer.get_priority_score(company)
            priorities.append((company, priority))
            print(f"   {company}: {priority:.3f}")
        
        # Test warm candidates
        print("\n2. Warm Candidates:")
        candidates = optimizer.get_warm_candidates(limit=3)
        print(f"   Candidates: {candidates}")
        
        # Test metrics
        print("\n3. Performance Metrics:")
        metrics = optimizer.get_performance_report()
        for key, value in metrics.items():
            print(f"   {key}: {value}")
        
        test_result = {
            "name": "Cache Warming",
            "candidates_found": len(candidates),
            "avg_priority": round(sum(p[1] for p in priorities) / len(priorities), 3) if priorities else 0,
            "metrics": metrics
        }
        
        self.results["tests"].append(test_result)
        return test_result
    
    def test_cache_cleanup_performance(self):
        """Test cache cleanup and size management"""
        print("\n=== Testing Cache Cleanup Performance ===")
        
        cache_manager = CacheManager()
        optimizer = CacheOptimizer()
        
        # Create some old cache files
        test_dir = cache_manager.cache_dir
        test_dir.mkdir(exist_ok=True)
        
        # Create old files (simulate old cache)
        old_time = time.time() - (2 * 86400)  # 2 days ago
        for i in range(5):
            old_file = test_dir / f"old_company_{i}_v1.json"
            old_file.write_text(json.dumps({
                "company_name": f"Old Company {i}",
                "data": {"test": "data"},
                "timestamp": datetime.fromtimestamp(old_time).isoformat()
            }))
            # Set old timestamp
            os.utime(old_file, (old_time, old_time))
        
        print(f"\n1. Created 5 old cache files")
        
        # Test cleanup
        start = time.time()
        removed = optimizer.cleanup_stale_cache(max_age_days=1)
        cleanup_time = time.time() - start
        
        print(f"2. Cleanup removed: {removed} files in {cleanup_time:.3f}s")
        
        # Check remaining files
        remaining = list(test_dir.glob("*.json"))
        print(f"3. Remaining files: {len(remaining)}")
        
        test_result = {
            "name": "Cache Cleanup",
            "files_removed": removed,
            "cleanup_time": round(cleanup_time, 3),
            "remaining_files": len(remaining)
        }
        
        self.results["tests"].append(test_result)
        return test_result
    
    def test_memory_efficiency(self):
        """Test memory usage and efficiency"""
        print("\n=== Testing Memory Efficiency ===")
        
        cache_manager = CacheManager()
        
        # Get stats
        stats = cache_manager.get_stats()
        
        print(f"\n1. Cache Statistics:")
        print(f"   L1 Hits: {stats['l1_hits']}")
        print(f"   L2 Hits: {stats['l2_hits']}")
        print(f"   Misses: {stats['misses']}")
        print(f"   Overall Hit Rate: {stats['overall_hit_rate']:.1f}%")
        print(f"   Memory Cache Size: {stats['memory_cache_size']} entries")
        print(f"   File Cache Count: {stats['file_cache_count']} files")
        
        test_result = {
            "name": "Memory Efficiency",
            "stats": stats
        }
        
        self.results["tests"].append(test_result)
        return test_result
    
    def run_all_tests(self):
        """Run all performance tests"""
        print("🚀 Starting Cache Performance Tests")
        print("=" * 50)
        
        start_time = time.time()
        
        # Run tests
        self.test_cache_hit_performance()
        self.test_cache_warming_performance()
        self.test_cache_cleanup_performance()
        self.test_memory_efficiency()
        
        total_time = time.time() - start_time
        
        # Generate summary
        self.results["summary"] = {
            "total_tests": len(self.results["tests"]),
            "total_time": round(total_time, 2),
            "timestamp": datetime.now().isoformat()
        }
        
        # Save results
        self.save_results()
        
        print("\n" + "=" * 50)
        print(f"✅ All tests completed in {total_time:.2f}s")
        print(f"📊 Results saved to: tests/cache_performance_results.json")
        
        return self.results
    
    def save_results(self):
        """Save test results to file"""
        results_dir = Path(__file__).parent
        results_dir.mkdir(exist_ok=True)
        
        results_file = results_dir / "cache_performance_results.json"
        
        with open(results_file, 'w') as f:
            json.dump(self.results, f, indent=2)
        
        # Also print summary
        print("\n=== Test Summary ===")
        for test in self.results["tests"]:
            print(f"\n{test['name']}:")
            for key, value in test.items():
                if key != "name":
                    if isinstance(value, dict):
                        print(f"  {key}:")
                        for k, v in value.items():
                            print(f"    {k}: {v}")
                    else:
                        print(f"  {key}: {value}")

if __name__ == "__main__":
    test = CachePerformanceTest()
    results = test.run_all_tests()
    
    # Exit with success
    sys.exit(0)