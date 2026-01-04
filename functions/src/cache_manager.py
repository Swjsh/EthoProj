
"""
Multi-Tier Cache Manager for EthoScan
=====================================
Implements a 3-tier caching strategy for optimal performance:
- L1: In-memory cache with TTL (fastest, limited size)
- L2: File-based cache (persistent, 30-day TTL)
- L3: Firestore cache (cloud-persistent)

Performance targets:
- L1 hit: <1ms
- L2 hit: <10ms
- L3 hit: <100ms
"""

import json
import os
import time
import logging
import threading
from pathlib import Path
from typing import Dict, Optional, Any, Tuple
from datetime import datetime, timedelta
from functools import lru_cache

# Try to import cachetools for TTL cache, fallback to simple dict
try:
    from cachetools import TTLCache
    HAS_CACHETOOLS = True
except ImportError:
    HAS_CACHETOOLS = False
    logger_temp = logging.getLogger(__name__)
    logger_temp.warning("cachetools not installed. Using simple in-memory cache. Install with: pip install cachetools")

logger = logging.getLogger(__name__)

# ═══════════════════════════════════════════════════════════════════════════
# GLOBAL IN-MEMORY CACHE (L1) - Shared across requests
# ═══════════════════════════════════════════════════════════════════════════
if HAS_CACHETOOLS:
    _memory_cache: TTLCache = TTLCache(maxsize=100, ttl=3600)  # 100 items, 1 hour TTL
else:
    _memory_cache: Dict[str, Any] = {}
    _memory_timestamps: Dict[str, float] = {}

_memory_lock = threading.Lock()

def _get_from_memory(key: str) -> Optional[Dict]:
    """Thread-safe memory cache get."""
    with _memory_lock:
        if HAS_CACHETOOLS:
            return _memory_cache.get(key)
        else:
            # Simple TTL check for fallback
            if key in _memory_cache:
                if time.time() - _memory_timestamps.get(key, 0) < 3600:
                    return _memory_cache[key]
                else:
                    del _memory_cache[key]
                    del _memory_timestamps[key]
            return None

def _set_in_memory(key: str, value: Dict):
    """Thread-safe memory cache set."""
    with _memory_lock:
        if HAS_CACHETOOLS:
            _memory_cache[key] = value
        else:
            _memory_cache[key] = value
            _memory_timestamps[key] = time.time()

def _clear_memory_cache():
    """Clear the in-memory cache."""
    with _memory_lock:
        if HAS_CACHETOOLS:
            _memory_cache.clear()
        else:
            _memory_cache.clear()
            _memory_timestamps.clear()


class CacheManager:
    """
    Multi-tier cache manager for company analysis results.
    
    Implements L1 (memory) + L2 (file) caching with automatic fallthrough.
    """
    
    def __init__(self, cache_dir: str = "cache", ttl_days: int = 30, memory_ttl_seconds: int = 3600):
        self.cache_dir = Path(cache_dir)
        self.ttl_days = ttl_days
        self.memory_ttl = memory_ttl_seconds
        self.version = "1.1"  # Bumped version for new cache format
        
        # Stats tracking
        self._stats = {
            'l1_hits': 0,
            'l2_hits': 0,
            'misses': 0
        }
        
        # Ensure cache directory exists
        if not self.cache_dir.exists():
            try:
                self.cache_dir.mkdir(parents=True, exist_ok=True)
            except Exception as e:
                logger.error(f"Failed to create cache directory: {e}")

    def _get_cache_key(self, company_name: str) -> str:
        """Generate normalized cache key."""
        return "".join(c for c in company_name if c.isalnum() or c in (' ', '-', '_')).strip().replace(' ', '_').lower()
    
    def _get_cache_path(self, company_name: str) -> Path:
        """Generate safe filename for cache entry."""
        safe_name = self._get_cache_key(company_name)
        return self.cache_dir / f"{safe_name}_v1.json"

    def get(self, company_name: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve cached analysis using multi-tier strategy.
        
        Order: L1 (memory) -> L2 (file) -> None
        """
        cache_key = self._get_cache_key(company_name)
        
        # ═══════════════════════════════════════════════════════════════════
        # L1: Check in-memory cache first (fastest)
        # ═══════════════════════════════════════════════════════════════════
        memory_result = _get_from_memory(cache_key)
        if memory_result:
            self._stats['l1_hits'] += 1
            logger.info(f"[L1 HIT] Memory cache hit for {company_name}")
            return memory_result
        
        # ═══════════════════════════════════════════════════════════════════
        # L2: Check file cache (persistent)
        # ═══════════════════════════════════════════════════════════════════
        cache_path = self._get_cache_path(company_name)
        
        if not cache_path.exists():
            self._stats['misses'] += 1
            return None
            
        try:
            with open(cache_path, 'r', encoding='utf-8') as f:
                cached_data = json.load(f)
                
            # Check version match
            if cached_data.get('version') != self.version:
                logger.info(f"Cache miss for {company_name}: Version mismatch")
                self._stats['misses'] += 1
                return None
                
            # Check expiration
            timestamp_str = cached_data.get('timestamp')
            cached_time = None
            if timestamp_str:
                cached_time = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                if datetime.now().astimezone() - cached_time > timedelta(days=self.ttl_days):
                    logger.info(f"Cache miss for {company_name}: Expired")
                    self._stats['misses'] += 1
                    return None
            
            self._stats['l2_hits'] += 1
            logger.info(f"[L2 HIT] File cache hit for {company_name}")
            
            data = cached_data.get('data')
            if isinstance(data, dict):
                data['_cache_hit'] = True
                data['_cache_tier'] = 'L2_file'
                data['_cache_timestamp'] = timestamp_str
                if cached_time:
                    data['_cache_age_seconds'] = (datetime.now().astimezone() - cached_time).total_seconds()
            
            # Promote to L1 cache for faster future access
            _set_in_memory(cache_key, data)
            
            return data
            
        except Exception as e:
            logger.warning(f"Error reading cache for {company_name}: {e}")
            self._stats['misses'] += 1
            return None

    def get_with_swr(self, company_name: str, max_stale_hours: int = 24) -> Tuple[Optional[Dict], bool]:
        """
        Stale-While-Revalidate pattern: Returns cached data immediately,
        marks for background refresh if stale.
        
        Returns: (data, needs_refresh)
        - data: The cached data or None
        - needs_refresh: True if background refresh should be triggered
        """
        cache_key = self._get_cache_key(company_name)
        
        # Check L1 first
        memory_result = _get_from_memory(cache_key)
        if memory_result:
            # Check if stale
            age = memory_result.get('_cache_age_seconds', 0)
            is_stale = age > (max_stale_hours * 3600)
            return memory_result, is_stale
        
        # Check L2 with full expiration bypass (return even if expired)
        cache_path = self._get_cache_path(company_name)
        
        if not cache_path.exists():
            return None, True
        
        try:
            with open(cache_path, 'r', encoding='utf-8') as f:
                cached_data = json.load(f)
            
            data = cached_data.get('data')
            timestamp_str = cached_data.get('timestamp')
            
            if timestamp_str and data:
                cached_time = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                age_seconds = (datetime.now().astimezone() - cached_time).total_seconds()
                is_stale = age_seconds > (max_stale_hours * 3600)
                
                data['_cache_hit'] = True
                data['_cache_stale'] = is_stale
                data['_cache_age_seconds'] = age_seconds
                
                # Promote to L1
                _set_in_memory(cache_key, data)
                
                return data, is_stale
                
        except Exception as e:
            logger.warning(f"SWR cache read error for {company_name}: {e}")
        
        return None, True

    def save(self, company_name: str, data: Dict[str, Any], metadata: Optional[Dict[str, Any]] = None) -> bool:
        """
        Save analysis result to both L1 (memory) and L2 (file) cache.
        """
        cache_key = self._get_cache_key(company_name)
        cache_path = self._get_cache_path(company_name)
        
        timestamp = datetime.now().astimezone().isoformat()
        
        cache_entry = {
            "company_name": company_name,
            "timestamp": timestamp,
            "version": self.version,
            "data": data,
            "metadata": metadata or {}
        }
        
        # ═══════════════════════════════════════════════════════════════════
        # Write to L1 (memory) immediately
        # ═══════════════════════════════════════════════════════════════════
        data_with_meta = {**data, '_cache_hit': True, '_cache_tier': 'L1_memory', '_cache_timestamp': timestamp}
        _set_in_memory(cache_key, data_with_meta)
        
        # ═══════════════════════════════════════════════════════════════════
        # Write to L2 (file) for persistence
        # ═══════════════════════════════════════════════════════════════════
        try:
            with open(cache_path, 'w', encoding='utf-8') as f:
                json.dump(cache_entry, f, indent=2, ensure_ascii=False)
            logger.info(f"[CACHE SAVE] Saved to L1+L2 for {company_name}")
            return True
        except Exception as e:
            logger.error(f"Failed to save cache for {company_name}: {e}")
            return False

    def invalidate(self, company_name: str) -> bool:
        """Delete cache entry from all tiers for a company."""
        cache_key = self._get_cache_key(company_name)
        cache_path = self._get_cache_path(company_name)
        
        # Clear from L1 (memory)
        with _memory_lock:
            if HAS_CACHETOOLS:
                try:
                    del _memory_cache[cache_key]
                except KeyError:
                    pass
            else:
                _memory_cache.pop(cache_key, None)
                _memory_timestamps.pop(cache_key, None)
        
        # Clear from L2 (file)
        if cache_path.exists():
            try:
                os.remove(cache_path)
                logger.info(f"[CACHE INVALIDATE] Removed from L1+L2 for {company_name}")
                return True
            except Exception as e:
                logger.error(f"Failed to invalidate cache for {company_name}: {e}")
                return False
        
        return True  # L1 was cleared even if L2 didn't exist
        
    def cleanup(self) -> int:
        """Remove expired cache files and clear L1 memory cache."""
        count = 0
        now = datetime.now().astimezone()
        
        # Clear L1 completely
        _clear_memory_cache()
        
        if not self.cache_dir.exists():
            return 0
            
        for cache_file in self.cache_dir.glob("*_v1.json"):
            try:
                with open(cache_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                
                timestamp_str = data.get('timestamp')
                if timestamp_str:
                    cached_time = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                    if now - cached_time > timedelta(days=self.ttl_days):
                        os.remove(cache_file)
                        count += 1
            except Exception:
                # If we rely on file mtime as fallback or just ignore corrupt files
                continue
                
        if count > 0:
            logger.info(f"[CACHE CLEANUP] Removed {count} expired cache files")
        return count
    
    def get_stats(self) -> Dict[str, Any]:
        """Get cache performance statistics."""
        total_requests = self._stats['l1_hits'] + self._stats['l2_hits'] + self._stats['misses']
        
        return {
            'l1_hits': self._stats['l1_hits'],
            'l2_hits': self._stats['l2_hits'],
            'misses': self._stats['misses'],
            'total_requests': total_requests,
            'l1_hit_rate': (self._stats['l1_hits'] / total_requests * 100) if total_requests > 0 else 0,
            'l2_hit_rate': (self._stats['l2_hits'] / total_requests * 100) if total_requests > 0 else 0,
            'overall_hit_rate': ((self._stats['l1_hits'] + self._stats['l2_hits']) / total_requests * 100) if total_requests > 0 else 0,
            'memory_cache_size': len(_memory_cache),
            'file_cache_count': len(list(self.cache_dir.glob("*_v1.json"))) if self.cache_dir.exists() else 0
        }
    
    def reset_stats(self):
        """Reset cache statistics."""
        self._stats = {'l1_hits': 0, 'l2_hits': 0, 'misses': 0}
    
    def warm_cache(self, companies: list) -> int:
        """
        Pre-warm cache by loading file cache entries into memory.
        
        Args:
            companies: List of company names to warm
        
        Returns:
            Number of companies loaded into memory
        """
        loaded = 0
        for company in companies:
            cache_path = self._get_cache_path(company)
            if cache_path.exists():
                try:
                    with open(cache_path, 'r', encoding='utf-8') as f:
                        cached_data = json.load(f)
                    
                    data = cached_data.get('data')
                    if data:
                        cache_key = self._get_cache_key(company)
                        _set_in_memory(cache_key, data)
                        loaded += 1
                except Exception as e:
                    logger.warning(f"Failed to warm cache for {company}: {e}")
        
        logger.info(f"[CACHE WARM] Loaded {loaded} companies into L1 memory cache")
        return loaded


# ═══════════════════════════════════════════════════════════════════════════
# Module-level convenience functions
# ═══════════════════════════════════════════════════════════════════════════

# Global default instance
_default_cache: Optional[CacheManager] = None

def get_default_cache() -> CacheManager:
    """Get or create the default cache manager instance."""
    global _default_cache
    if _default_cache is None:
        _default_cache = CacheManager()
    return _default_cache

def quick_get(company_name: str) -> Optional[Dict]:
    """Quick access to cached data using default cache manager."""
    return get_default_cache().get(company_name)

def quick_save(company_name: str, data: Dict) -> bool:
    """Quick save to cache using default cache manager."""
    return get_default_cache().save(company_name, data)
