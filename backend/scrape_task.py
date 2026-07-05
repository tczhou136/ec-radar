import asyncio
import sys
from db import Database
from scraper_manager import ScraperManager

async def scrape_and_save(keyword, platforms=None):
    db = Database()
    manager = ScraperManager()
    
    try:
        results = await manager.search_all(keyword, platforms)
        print(f"Scraped {len(results)} products for '{keyword}'")
        
        for result in results:
            existing = db.search_products(keyword=result.get('title', ''), platforms=[result.get('platform', '')], limit=1)
            if not existing:
                db.add_product(result)
                print(f"Added product: {result.get('title', '')[:30]}...")
        
        return len(results)
    except Exception as e:
        print(f"Scrape error: {str(e)}")
        return 0

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Usage: python scrape_task.py <keyword> [platform1,platform2,...]")
        sys.exit(1)
    
    keyword = sys.argv[1]
    platforms = None
    if len(sys.argv) > 2:
        platforms = sys.argv[2].split(',')
    
    print(f"Starting scrape for keyword: {keyword}")
    count = asyncio.run(scrape_and_save(keyword, platforms))
    print(f"Scrape completed. Total products added: {count}")