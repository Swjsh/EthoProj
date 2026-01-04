"""
Cache Optimization Module for EthoScan Backend
==============================================

Optimizes cache sync flow with:
- Smart cache warming
- Background refresh
- Cache invalidation strategies
- Performance monitoring
"""

import json
import time
import logging
import threading
from pathlib import Path
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
from dataclasses import dataclass

logger = logging.getLogger(__name__)

@dataclass
class CacheMetrics:
    """Performance metrics for cache operations"""
    hits: int = 0
    misses: int = 0
    warm_time: float = 0.0
    size_bytes: int = 0
    last_access: Optional[datetime] = None
    
    @property
    def hit_rate(self) -> float:
        total = self.hits + self.misses
        return (self.hits / total * 100) if total > 0 else 0.0

class CacheOptimizer:
    """
    Optimizes cache operations for better performance
    """
    
    def __init__(self, cache_dir: str = "cache"):
        self.cache_dir = Path(cache_dir)
        self.metrics: Dict[str, CacheMetrics] = {}
        self.warm_cache_lock = threading.Lock()
        self.background_tasks: List[threading.Thread] = []
        
        # Cache warming configuration
        self.warm_config = {
            'max_concurrent': 3,
            'batch_size': 5,
            'priority_threshold': 0.7,  # Warm if hit rate below 70%
            'min_age_hours': 1,  # Only warm entries older than 1 hour
        }
        
        # Load existing metrics
        self._load_metrics()
    
    def _load_metrics(self):
        """Load cache metrics from disk"""
        metrics_file = self.cache_dir / "cache_metrics.json"
        if metrics_file.exists():
            try:
                with open(metrics_file, 'r') as f:
                    data = json.load(f)
                    for key, metric_data in data.items():
                        metric = CacheMetrics(**metric_data)
                        self.metrics[key] = metric
                logger.info(f"Loaded {len(self.metrics)} cache metrics")
            except Exception as e:
                logger.warning(f"Failed to load metrics: {e}")
    
    def _save_metrics(self):
        """Save cache metrics to disk"""
        metrics_file = self.cache_dir / "cache_metrics.json"
        try:
            data = {
                key: {
                    'hits': m.hits,
                    'misses': m.misses,
                    'warm_time': m.warm_time,
                    'size_bytes': m.size_bytes,
                    'last_access': m.last_access.isoformat() if m.last_access else None
                }
                for key, m in self.metrics.items()
            }
            with open(metrics_file, 'w') as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            logger.warning(f"Failed to save metrics: {e}")
    
    def record_access(self, company_name: str, hit: bool, load_time: float, size_bytes: int):
        """Record cache access for metrics"""
        key = self._get_cache_key(company_name)
        
        if key not in self.metrics:
            self.metrics[key] = CacheMetrics()
        
        metric = self.metrics[key]
        if hit:
            metric.hits += 1
        else:
            metric.misses += 1
        
        metric.warm_time = load_time
        metric.size_bytes = size_bytes
        metric.last_access = datetime.now()
        
        # Save metrics periodically
        if (metric.hits + metric.misses) % 10 == 0:
            self._save_metrics()
    
    def _get_cache_key(self, company_name: str) -> str:
        """Generate normalized cache key"""
        return "".join(c for c in company_name if c.isalnum() or c in (' ', '-', '_')).strip().replace(' ', '_').lower()
    
    def get_cache_path(self, company_name: str) -> Path:
        """Get cache file path"""
        safe_name = self._get_cache_key(company_name)
        return self.cache_dir / f"{safe_name}_v1.json"
    
    def is_cache_fresh(self, company_name: str, max_age_hours: int = 24) -> bool:
        """Check if cache entry is fresh enough"""
        cache_path = self.get_cache_path(company_name)
        
        if not cache_path.exists():
            return False
        
        try:
            stat = cache_path.stat()
            age_hours = (time.time() - stat.st_mtime) / 3600
            return age_hours < max_age_hours
        except Exception:
            return False
    
    def get_priority_score(self, company_name: str) -> float:
        """
        Calculate cache priority score (0-1)
        Higher score = higher priority for warming
        """
        key = self._get_cache_key(company_name)
        metric = self.metrics.get(key)
        
        if not metric:
            return 0.5  # Medium priority for new entries
        
        # Calculate hit rate component (higher hit rate = higher priority)
        hit_rate = metric.hit_rate / 100
        
        # Calculate recency component (recent access = higher priority)
        if metric.last_access:
            days_since_access = (datetime.now() - metric.last_access).days
            recency_score = max(0, 1 - (days_since_access / 7))  # Decay over 7 days
        else:
            recency_score = 0.5
        
        # Calculate load time component (faster loads = higher priority)
        load_time_score = max(0, 1 - (metric.warm_time / 5))  # Normalize to 5 seconds
        
        # Weighted combination
        priority = (hit_rate * 0.4 + recency_score * 0.4 + load_time_score * 0.2)
        
        return priority
    
    def get_warm_candidates(self, limit: int = 10) -> List[str]:
        """
        Get list of companies that should be cache-warmed
        """
        candidates = []
        
        if not self.cache_dir.exists():
            return candidates
        
        # Get all cache files
        cache_files = list(self.cache_dir.glob("*_v1.json"))
        
        for cache_file in cache_files:
            try:
                # Extract company name from filename
                company_name = cache_file.stem.replace('_v1', '').replace('_', ' ')
                
                # Skip if cache is fresh
                if self.is_cache_fresh(company_name, max_age_hours=1):
                    continue
                
                # Calculate priority
                priority = self.get_priority_score(company_name)
                
                # Only warm if priority is below threshold (needs warming)
                if priority < self.warm_config['priority_threshold']:
                    candidates.append((company_name, priority))
                    
            except Exception as e:
                logger.warning(f"Error processing {cache_file}: {e}")
        
        # Sort by priority (lowest first - those that need warming most)
        candidates.sort(key=lambda x: x[1])
        
        return [c[0] for c in candidates[:limit]]
    
    def warm_cache_batch(self, companies: List[str], provider: str = "groq"):
        """
        Warm cache for a batch of companies in background
        """
        if not companies:
            return
        
        def _warm_worker():
            from llm_service import LLMService
            from scraper import scrape_context
            
            llm = LLMService(provider=provider)
            
            for company in companies:
                try:
                    logger.info(f"[CACHE WARM] Warming cache for {company}")
                    
                    # Check if already warmed
                    if self.is_cache_fresh(company, max_age_hours=1):
                        logger.info(f"[CACHE WARM] Skipping fresh cache for {company}")
                        continue
                    
                    # Scrape context
                    context = scrape_context(company, limit=3, fast_mode=True)
                    
                    if not context:
                        logger.warning(f"[CACHE WARM] No context found for {company}")
                        continue
                    
                    # Analyze ethics
                    start_time = time.time()
                    assessment = llm.analyze_ethics(company, context)
                    load_time = time.time() - start_time
                    
                    # Save to cache
                    cache_path = self.get_cache_path(company)
                    cache_entry = {
                        "company_name": company,
                        "timestamp": datetime.now().isoformat(),
                        "version": "1.1",
                        "data": assessment,
                        "metadata": {
                            "warmed": True,
                            "warm_time": load_time,
                            "context_count": len(context)
                        }
                    }
                    
                    with open(cache_path, 'w', encoding='utf-8') as f:
                        json.dump(cache_entry, f, indent=2, ensure_ascii=False)
                    
                    # Record metrics
                    size_bytes = cache_path.stat().st_size
                    self.record_access(company, hit=False, load_time=load_time, size_bytes=size_bytes)
                    
                    logger.info(f"[CACHE WARM] Successfully warmed {company} in {load_time:.2f}s")
                    
                except Exception as e:
                    logger.error(f"[CACHE WARM] Failed to warm {company}: {e}")
        
        # Start background thread
        thread = threading.Thread(target=_warm_worker, daemon=True)
        thread.start()
        self.background_tasks.append(thread)
    
    def smart_warm_cache(self, popular_companies: List[str] = None):
        """
        Smart cache warming based on metrics and popularity
        """
        if popular_companies is None:
            popular_companies = []
        
        # Combine popular companies with low-priority cache entries
        candidates = popular_companies.copy()
        
        # Add cache entries that need warming
        low_priority = self.get_warm_candidates(limit=self.warm_config['batch_size'])
        candidates.extend(low_priority)
        
        # Remove duplicates while preserving order
        seen = set()
        unique_candidates = []
        for company in candidates:
            if company not in seen:
                seen.add(company)
                unique_candidates.append(company)
        
        # Limit concurrent warming
        batch_size = min(len(unique_candidates), self.warm_config['max_concurrent'])
        
        if batch_size > 0:
            logger.info(f"[SMART WARM] Starting cache warming for {batch_size} companies")
            self.warm_cache_batch(unique_candidates[:batch_size])
    
    def cleanup_stale_cache(self, max_age_days: int = 7):
        """Remove cache entries older than specified days"""
        if not self.cache_dir.exists():
            return 0
        
        cutoff_time = time.time() - (max_age_days * 86400)
        removed = 0
        
        for cache_file in self.cache_dir.glob("*_v1.json"):
            try:
                stat = cache_file.stat()
                if stat.st_mtime < cutoff_time:
                    cache_file.unlink()
                    removed += 1
                    
                    # Remove from metrics
                    company_name = cache_file.stem.replace('_v1', '').replace('_', ' ')
                    key = self._get_cache_key(company_name)
                    if key in self.metrics:
                        del self.metrics[key]
                        
            except Exception as e:
                logger.warning(f"Failed to remove stale cache {cache_file}: {e}")
        
        if removed > 0:
            self._save_metrics()
            logger.info(f"[CLEANUP] Removed {removed} stale cache entries")
        
        return removed
    
    def get_performance_report(self) -> Dict[str, Any]:
        """Generate performance report"""
        total_hits = sum(m.hits for m in self.metrics.values())
        total_misses = sum(m.misses for m in self.metrics.values())
        total_requests = total_hits + total_misses
        
        # Get cache size
        total_size = 0
        if self.cache_dir.exists():
            for cache_file in self.cache_dir.glob("*_v1.json"):
                try:
                    total_size += cache_file.stat().st_size
                except:
                    pass
        
        # Find fastest and slowest loads
        load_times = [(k, m.warm_time) for k, m in self.metrics.items() if m.warm_time > 0]
        if load_times:
            fastest = min(load_times, key=lambda x: x[1])
            slowest = max(load_times, key=lambda x: x[1])
        else:
            fastest = slowest = ("N/A", 0)
        
        return {
            "cache_entries": len(self.metrics),
            "total_size_mb": round(total_size / (1024 * 1024), 2),
            "hit_rate": round((total_hits / total_requests * 100) if total_requests > 0 else 0, 2),
            "total_requests": total_requests,
            "fastest_load": round(fastest[1], 2),
            "slowest_load": round(slowest[1], 2),
            "avg_load_time": round(sum(m.warm_time for m in self.metrics.values()) / len(self.metrics), 2) if self.metrics else 0
        }
    
    def export_metrics(self) -> Dict[str, Any]:
        """Export metrics for analysis"""
        return {
            "timestamp": datetime.now().isoformat(),
            "metrics": {
                key: {
                    "hits": m.hits,
                    "misses": m.misses,
                    "hit_rate": round(m.hit_rate, 2),
                    "warm_time": round(m.warm_time, 2),
                    "size_kb": round(m.size_bytes / 1024, 2),
                    "last_access": m.last_access.isoformat() if m.last_access else None
                }
                for key, m in self.metrics.items()
            },
            "performance": self.get_performance_report()
        }