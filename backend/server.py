#!/usr/bin/env python3
import sys
import json
import signal
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from db import Database
from api import APIHandler

PORT = 8921

class HTTPHandler(BaseHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        self.api = APIHandler()
        super().__init__(*args, **kwargs)
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        params = parse_qs(parsed.query)

        result = self.api.handle_request('GET', path, params, {})

        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps(result, ensure_ascii=False).encode('utf-8'))
    
    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            content_length = int(self.headers.get('Content-Length', 0))
        except (ValueError, TypeError):
            content_length = 0

        try:
            body = self.rfile.read(content_length).decode('utf-8') if content_length > 0 else ''
            data = json.loads(body) if body else {}
        except (json.JSONDecodeError, UnicodeDecodeError):
            data = {}

        result = self.api.handle_request('POST', path, {}, data)

        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps(result, ensure_ascii=False).encode('utf-8'))
    
    def log_message(self, format, *args):
        pass

def run_server():
    global server
    server = HTTPServer(('0.0.0.0', PORT), HTTPHandler)
    
    def graceful_shutdown(signum, frame):
        print(f'\nShutting down server...')
        server.shutdown()
        sys.exit(0)
    
    try:
        signal.signal(signal.SIGINT, graceful_shutdown)
        signal.signal(signal.SIGTERM, graceful_shutdown)
    except ValueError:
        pass
    
    print(f'Server running on http://localhost:{PORT}')
    server.serve_forever()

if __name__ == '__main__':
    db = Database()
    db.init_tables()
    db.load_mock_data()

    try:
        import asyncio
        from scraper_manager import ScraperManager
        async def startup_scrape():
            manager = ScraperManager()
            results = await manager.search_all("热卖商品")
            saved = 0
            for p in results:
                if db.add_product(p) > 0:
                    saved += 1
            return len(results), saved
        total, saved = asyncio.run(startup_scrape())
        print(f"Startup scrape: {total} products, {saved} new")
    except Exception as e:
        print(f"Startup scrape skipped: {e}")

    run_server()
