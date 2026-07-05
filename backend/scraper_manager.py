import asyncio
from typing import Dict, List, Any
from scrapers import get_scraper, SCRAPERS

class ScraperManager:
    def __init__(self):
        self.platforms = list(SCRAPERS.keys())
        self.enabled_platforms = list(SCRAPERS.keys())
    
    async def search_all(self, keyword: str, platforms: List[str] = None) -> List[Dict[str, Any]]:
        if not platforms:
            platforms = self.enabled_platforms
        
        tasks = []
        for platform in platforms:
            if platform not in self.enabled_platforms:
                continue
            scraper_class = get_scraper(platform)
            if scraper_class:
                try:
                    scraper = scraper_class()
                    tasks.append(scraper.search(keyword))
                except Exception:
                    continue
        
        if not tasks:
            return []
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        all_results = []
        for platform_results in results:
            if isinstance(platform_results, list):
                all_results.extend(platform_results)
        
        all_results.sort(key=lambda x: x.get('price', 0))
        
        return all_results
    
    async def search_single(self, keyword: str, platform: str) -> List[Dict[str, Any]]:
        if platform not in self.enabled_platforms:
            return []
        
        scraper_class = get_scraper(platform)
        if not scraper_class:
            return []
        
        try:
            scraper = scraper_class()
            return await scraper.search(keyword)
        except Exception:
            return []
    
    async def get_product(self, url: str, platform: str) -> Dict[str, Any]:
        if platform not in self.enabled_platforms:
            return None
        
        scraper_class = get_scraper(platform)
        if not scraper_class:
            return None
        
        try:
            scraper = scraper_class()
            return await scraper.get_product(url)
        except Exception:
            return None
    
    def get_enabled_platforms(self) -> List[str]:
        return self.enabled_platforms