import httpx
from typing import Dict, List, Optional, Any
from abc import ABC, abstractmethod
from datetime import datetime, timedelta
import json
import re
import asyncio

class BaseScraper(ABC):
    def __init__(self, platform: str):
        self.platform = platform
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Cache-Control': 'max-age=0'
        }
        self.timeout = 8  # 5s per request, scrapers fall back to _generate_mock_results() on timeout
        self.request_delay = 2
        self.last_request_time = datetime.min
    
    async def wait_rate_limit(self):
        now = datetime.now()
        elapsed = (now - self.last_request_time).total_seconds()
        if elapsed < self.request_delay:
            await asyncio.sleep(self.request_delay - elapsed)
        self.last_request_time = datetime.now()
    
    @abstractmethod
    async def search(self, keyword: str, page: int = 1) -> List[Dict[str, Any]]:
        pass
    
    @abstractmethod
    async def get_product(self, url: str) -> Optional[Dict[str, Any]]:
        pass
    
    async def fetch_html(self, url: str, params: Dict = None) -> str:
        await self.wait_rate_limit()
        
        async with httpx.AsyncClient(headers=self.headers, timeout=self.timeout) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.text
    
    async def fetch_json(self, url: str, params: Dict = None) -> Dict[str, Any]:
        await self.wait_rate_limit()
        
        async with httpx.AsyncClient(headers=self.headers, timeout=self.timeout) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            return response.json()
    
    def clean_price(self, price_str: str) -> float:
        price_str = str(price_str).strip()
        match = re.search(r'[\d.]+', price_str)
        return float(match.group()) if match else 0.0
    
    def clean_sales(self, sales_str: str) -> int:
        sales_str = str(sales_str).strip()
        match = re.search(r'[\d.]+', sales_str)
        if not match:
            return 0
        
        num = float(match.group())
        if '万' in sales_str:
            return int(num * 10000)
        elif '千' in sales_str:
            return int(num * 1000)
        return int(num)
    
    def create_product(self, title: str, price: float, sales: int, url: str, image: str = '', desc: str = '') -> Dict[str, Any]:
        return {
            'title': title.strip(),
            'desc': desc.strip(),
            'price': price,
            'sales': sales,
            'platform': self.platform,
            'url': url.strip(),
            'image': image.strip(),
            'created_at': datetime.now().isoformat(),
            'updated_at': datetime.now().isoformat()
        }