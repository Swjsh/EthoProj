
import json
import os
import time
import logging
from pathlib import Path
from typing import Dict, Optional, Any
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class CacheManager:
    """
    Manages file-based caching for company analysis results.
    """
    
    def __init__(self, cache_dir: str = "cache", ttl_days: int = 30):
        self.cache_dir = Path(cache_dir)
        self.ttl_days = ttl_days
        self.version = "1.0"
        
        # Ensure cache directory exists
        if not self.cache_dir.exists():
            try:
                self.cache_dir.mkdir(parents=True, exist_ok=True)
            except Exception as e:
                logger.error(f"Failed to create cache directory: {e}")

    def _get_cache_path(self, company_name: str) -> Path:
        """Generate safe filename for cache entry."""
        # Simple sanitization for filename
        safe_name = "".join(c for c in company_name if c.isalnum() or c in (' ', '-', '_')).strip().replace(' ', '_').lower()
        return self.cache_dir / f"{safe_name}_v1.json"

    def get(self, company_name: str) -> Optional[Dict[str, Any]]:
        """
        Retrieve cached analysis if valid and not expired.
        """
        cache_path = self._get_cache_path(company_name)
        
        if not cache_path.exists():
            return None
            
        try:
            with open(cache_path, 'r', encoding='utf-8') as f:
                cached_data = json.load(f)
                
            # Check version match
            if cached_data.get('version') != self.version:
                logger.info(f"Cache miss for {company_name}: Version mismatch")
                return None
                
            # Check expiration
            timestamp_str = cached_data.get('timestamp')
            if timestamp_str:
                cached_time = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00'))
                if datetime.now().astimezone() - cached_time > timedelta(days=self.ttl_days):
                    logger.info(f"Cache miss for {company_name}: Expired")
                    return None
            
            logger.info(f"Cache hit for {company_name}")
            data = cached_data.get('data')
            if isinstance(data, dict):
                data['_cache_hit'] = True
                data['_cache_timestamp'] = timestamp_str
                data['_cache_age_seconds'] = (datetime.now().astimezone() - cached_time).total_seconds()
            return data
            
        except Exception as e:
            logger.warning(f"Error reading cache for {company_name}: {e}")
            return None

    def save(self, company_name: str, data: Dict[str, Any], metadata: Optional[Dict[str, Any]] = None) -> bool:
        """
        Save analysis result to cache.
        """
        cache_path = self._get_cache_path(company_name)
        
        cache_entry = {
            "company_name": company_name,
            "timestamp": datetime.now().astimezone().isoformat(),
            "version": self.version,
            "data": data,
            "metadata": metadata or {}
        }
        
        try:
            with open(cache_path, 'w', encoding='utf-8') as f:
                json.dump(cache_entry, f, indent=2, ensure_ascii=False)
            logger.info(f"Saved cache for {company_name}")
            return True
        except Exception as e:
            logger.error(f"Failed to save cache for {company_name}: {e}")
            return False

    def invalidate(self, company_name: str) -> bool:
        """Delete cache entry for a company."""
        cache_path = self._get_cache_path(company_name)
        if cache_path.exists():
            try:
                os.remove(cache_path)
                logger.info(f"Invalidated cache for {company_name}")
                return True
            except Exception as e:
                logger.error(f"Failed to invalidate cache for {company_name}: {e}")
                return False
        return False
        
    def cleanup(self) -> int:
        """Remove expired cache files."""
        count = 0
        now = datetime.now().astimezone()
        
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
            except (json.JSONDecodeError, OSError) as e:
                logger.warning(f"Failed to process cache file {cache_file} for cleanup: {e}")
                continue
                
        if count > 0:
            logger.info(f"Cleaned up {count} expired cache files")
        return count
