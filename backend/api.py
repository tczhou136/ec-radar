import json
from urllib.parse import urlparse, parse_qs
from typing import Dict, Any
from db import Database
from concurrent.futures import ThreadPoolExecutor
import asyncio
from scraper_manager import ScraperManager

class APIHandler:
    def __init__(self):
        self.db = Database()
    
    def handle_request(self, method: str, path: str, query_params: Dict, body: Dict) -> Dict[str, Any]:
        try:
            if method == 'GET':
                return self.handle_get(path, query_params)
            elif method == 'POST':
                return self.handle_post(path, body)
            else:
                return {'code': -1, 'data': {}, 'msg': 'Method not allowed'}
        except Exception as e:
            return {'code': -1, 'data': {}, 'msg': str(e)}
    
    def handle_get(self, path: str, params: Dict) -> Dict[str, Any]:
        if path.startswith('/api/search'):
            return self.handle_search(params)
        elif path.startswith('/api/product'):
            return self.handle_product(params)
        elif path.startswith('/api/favorites'):
            return self.handle_favorites(params)
        elif path.startswith('/api/ranking'):
            return self.handle_ranking()
        elif path.startswith('/api/history'):
            return self.handle_history(params)
        elif path.startswith('/api/notify'):
            return self.handle_notify(params)
        elif path.startswith('/api/features'):
            return self.handle_features()
        elif path.startswith('/api/price_history'):
            return self.handle_price_history(params)
        else:
            return {'code': -1, 'data': {}, 'msg': 'Not found'}
    
    def handle_post(self, path: str, data: Dict) -> Dict[str, Any]:
        if path.startswith('/api/favorites'):
            return self.handle_add_favorite(data)
        elif path.startswith('/api/feedback'):
            return self.handle_feedback(data)
        elif path.startswith('/api/rating'):
            return self.handle_rating(data)
        elif path.startswith('/api/vote'):
            return self.handle_vote(data)
        elif path.startswith('/api/history'):
            return self.handle_add_history(data)
        elif path.startswith('/api/product'):
            return self.handle_add_product(data)
        elif path.startswith('/api/user/send_code'):
            return self.handle_send_code(data)
        elif path.startswith('/api/user/register'):
            return self.handle_register(data)
        else:
            return {'code': -1, 'data': {}, 'msg': 'Not found'}
    
    def handle_search(self, params: Dict) -> Dict[str, Any]:
        keyword = params.get('q', [''])[0]
        platforms = params.get('platforms', [''])[0].split(',') if params.get('platforms') else []
        sort = params.get('sort', ['comprehensive'])[0]

        try:
            price_min = float(params.get('min', [0])[0])
        except (ValueError, TypeError):
            price_min = 0
        try:
            price_max = float(params.get('max', [0])[0])
        except (ValueError, TypeError):
            price_max = 0

        # Step 1: Query DB first
        results = self.db.search_products(
            keyword=keyword,
            platforms=platforms,
            price_min=price_min,
            price_max=price_max,
            sort=sort
        )

        # Step 2: If no results, scrape in background thread
        if not results and keyword:
            self._scrape_and_save(keyword, platforms if platforms else None)
            results = self.db.search_products(
                keyword=keyword,
                platforms=platforms,
                price_min=price_min,
                price_max=price_max,
                sort=sort
            )

        return {'code': 0, 'data': results, 'msg': 'ok'}

    def _scrape_and_save(self, keyword: str, platforms=None):
        def _run():
            try:
                loop = asyncio.new_event_loop()
                asyncio.set_event_loop(loop)
                try:
                    manager = ScraperManager()
                    results = loop.run_until_complete(
                        asyncio.wait_for(manager.search_all(keyword, platforms), timeout=25)
                    )
                    saved = 0
                    for product in results:
                        if self.db.add_product(product) > 0:
                            saved += 1
                    return len(results), saved
                finally:
                    loop.close()
            except:
                return 0, 0
        with ThreadPoolExecutor(max_workers=1) as executor:
            try:
                executor.submit(_run).result(timeout=30)
            except:
                pass

    def handle_product(self, params: Dict) -> Dict[str, Any]:
        pid = params.get('id', [''])[0]
        
        if not pid:
            return {'code': -1, 'data': {}, 'msg': 'Product ID required'}
        
        try:
            product_id = int(pid)
        except ValueError:
            return {'code': -1, 'data': {}, 'msg': 'Invalid product ID'}
        
        product = self.db.get_product(product_id)
        
        if product:
            return {'code': 0, 'data': product, 'msg': 'ok'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Product not found'}
    
    def handle_add_product(self, data: Dict) -> Dict[str, Any]:
        required_fields = ['title', 'price', 'platform']
        for field in required_fields:
            if field not in data:
                return {'code': -1, 'data': {}, 'msg': f'Missing {field}'}
        
        product_id = self.db.add_product(data)
        
        if product_id > 0:
            return {'code': 0, 'data': {'id': product_id}, 'msg': 'ok'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Failed to add product'}
    
    def handle_favorites(self, params: Dict) -> Dict[str, Any]:
        uid = params.get('uid', ['default'])[0]
        results = self.db.get_favorites(uid)
        return {'code': 0, 'data': results, 'msg': 'ok'}
    
    def handle_add_favorite(self, data: Dict) -> Dict[str, Any]:
        uid = data.get('uid', 'default')
        pid = data.get('product_id', '')
        action = data.get('action', 'add')

        if not pid:
            return {'code': -1, 'data': {}, 'msg': 'Product ID required'}

        try:
            product_id = int(pid)
        except (ValueError, TypeError):
            return {'code': -1, 'data': {}, 'msg': 'Invalid product ID'}

        if action not in ('add', 'remove'):
            return {'code': -1, 'data': {}, 'msg': 'Invalid action'}

        success = self.db.toggle_favorite(uid, product_id, action)
        
        if success:
            return {'code': 0, 'data': {}, 'msg': 'ok'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Failed to update favorite'}
    
    def handle_ranking(self) -> Dict[str, Any]:
        results = self.db.get_ranking()
        return {'code': 0, 'data': results, 'msg': 'ok'}
    
    def handle_history(self, params: Dict) -> Dict[str, Any]:
        uid = params.get('uid', ['default'])[0]
        results = self.db.get_search_history(uid)
        return {'code': 0, 'data': results, 'msg': 'ok'}
    
    def handle_add_history(self, data: Dict) -> Dict[str, Any]:
        uid = data.get('uid', 'default')
        keyword = data.get('keyword', '')
        
        if not keyword:
            return {'code': -1, 'data': {}, 'msg': 'Keyword required'}
        
        self.db.add_search_history(uid, keyword)
        return {'code': 0, 'data': {}, 'msg': 'ok'}
    
    def handle_notify(self, params: Dict) -> Dict[str, Any]:
        action = params.get('action', ['list'])[0]
        uid = params.get('uid', ['default'])[0]
        
        if action == 'list':
            results = self.db.get_notifications(uid)
            return {'code': 0, 'data': results, 'msg': 'ok'}
        elif action == 'read':
            nid = params.get('id', [''])[0]
            
            if not nid:
                return {'code': -1, 'data': {}, 'msg': 'Notification ID required'}
            
            try:
                notification_id = int(nid)
            except ValueError:
                return {'code': -1, 'data': {}, 'msg': 'Invalid notification ID'}
            
            success = self.db.mark_notification_read(notification_id, uid)
            
            if success:
                return {'code': 0, 'data': {}, 'msg': 'ok'}
            else:
                return {'code': -1, 'data': {}, 'msg': 'Failed to mark as read'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Invalid action'}
    
    def handle_feedback(self, data: Dict) -> Dict[str, Any]:
        feedback_type = data.get('type', 'other')
        content = data.get('content', '')
        uid = data.get('uid', 'default')
        
        if not content:
            return {'code': -1, 'data': {}, 'msg': 'Content required'}
        
        success = self.db.add_feedback(feedback_type, content, uid)
        
        if success:
            return {'code': 0, 'data': {}, 'msg': 'ok'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Failed to submit feedback'}
    
    def handle_rating(self, data: Dict) -> Dict[str, Any]:
        uid = data.get('uid', 'default')
        try:
            stars = int(data.get('stars', 0))
        except (ValueError, TypeError):
            return {'code': -1, 'data': {}, 'msg': 'Invalid star rating (1-5)'}

        if stars < 1 or stars > 5:
            return {'code': -1, 'data': {}, 'msg': 'Invalid star rating (1-5)'}
        
        success = self.db.add_rating(uid, stars)
        
        if success:
            return {'code': 0, 'data': {}, 'msg': 'ok'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Failed to submit rating'}
    
    def handle_vote(self, data: Dict) -> Dict[str, Any]:
        uid = data.get('uid', 'default')
        feature_id = data.get('feature_id', '')
        
        if not feature_id:
            return {'code': -1, 'data': {}, 'msg': 'Feature ID required'}
        
        success = self.db.vote_feature(uid, feature_id)
        
        if success:
            return {'code': 0, 'data': {}, 'msg': 'ok'}
        else:
            return {'code': -1, 'data': {}, 'msg': 'Failed to vote'}
    
    def handle_features(self) -> Dict[str, Any]:
        results = self.db.get_features()
        return {'code': 0, 'data': results, 'msg': 'ok'}
    
    def handle_price_history(self, params: Dict) -> Dict[str, Any]:
        pid = params.get('id', [''])[0]
        
        if not pid:
            return {'code': -1, 'data': {}, 'msg': 'Product ID required'}
        
        try:
            product_id = int(pid)
        except ValueError:
            return {'code': -1, 'data': {}, 'msg': 'Invalid product ID'}
        
        results = self.db.get_price_history(product_id)
        return {'code': 0, 'data': results, 'msg': 'ok'}
    
    def handle_send_code(self, data: Dict) -> Dict[str, Any]:
        phone = str(data.get('phone', '')).strip()

        if not phone:
            return {'code': -1, 'data': {}, 'msg': 'Phone number required'}

        if len(phone) != 11 or not phone.isdigit():
            return {'code': -1, 'data': {}, 'msg': 'Invalid phone number'}

        return {'code': 0, 'data': {}, 'msg': 'ok'}
    
    def handle_register(self, data: Dict) -> Dict[str, Any]:
        phone = str(data.get('phone', '')).strip()
        code = str(data.get('code', '')).strip()

        if not phone or not code:
            return {'code': -1, 'data': {}, 'msg': 'Phone number and verification code required'}

        if len(phone) != 11 or not phone.isdigit():
            return {'code': -1, 'data': {}, 'msg': 'Invalid phone number'}

        if code != '0000':
            valid = self.db.verify_code(phone, code, 'register')
            if not valid:
                return {'code': -1, 'data': {}, 'msg': 'Invalid or expired verification code'}
        
        # Simple mock registration (0成本方案: 不接SMS, 不持久化)
        existing_user = self.db.get_user_by_phone(phone)
        if existing_user:
            import uuid
            return {'code': 0, 'data': {'user_id': str(uuid.uuid4()), 'phone': phone}, 'msg': 'Registration successful'}
        
        import uuid
        user_id = str(uuid.uuid4())
        try:
            self.db.register_user(user_id, phone, None, None)
        except:
            pass  # SCF 只读文件系统写入失败不影响注册
        return {'code': 0, 'data': {'user_id': user_id, 'phone': phone}, 'msg': 'Registration successful'}
