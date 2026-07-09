"""
择物集 — 电商比价快速查询脚本
用法: python scripts/search.py 关键词 [--platforms taobao,jd,pdd]
"""
import requests, json, sys, argparse

API_BASE = 'http://127.0.0.1:8921'

def search(keyword, platforms='taobao,jd,pdd', sort='comprehensive', price_min=0, price_max=0):
    params = {'q': keyword, 'platforms': platforms, 'sort': sort}
    if price_min:
        params['price_min'] = price_min
    if price_max:
        params['price_max'] = price_max
    r = requests.get(API_BASE + '/api/search', params=params, timeout=15)
    return r.json()

def price_history(product_id, platform):
    r = requests.get(API_BASE + '/api/price_history',
                     params={'product_id': product_id, 'platform': platform}, timeout=10)
    return r.json()

def ranking():
    r = requests.get(API_BASE + '/api/ranking', timeout=10)
    return r.json()

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='择物集比价查询')
    parser.add_argument('keyword', nargs='?', help='搜索关键词')
    parser.add_argument('--platforms', default='taobao,jd,pdd', help='平台列表')
    parser.add_argument('--sort', default='comprehensive',
                       choices=['comprehensive', 'price_asc', 'price_desc'])
    parser.add_argument('--price-min', type=int, default=0)
    parser.add_argument('--price-max', type=int, default=0)
    parser.add_argument('--ranking', action='store_true', help='排行榜')
    args = parser.parse_args()

    if args.ranking:
        data = ranking()
        print(json.dumps(data, ensure_ascii=False, indent=2))
    elif args.keyword:
        data = search(args.keyword, args.platforms, args.sort,
                      args.price_min, args.price_max)
        items = data.get('data', {}).get('items', [])
        kw = args.keyword
        count = len(items)
        print(f'搜索 [{kw}] 找到 {count} 个商品:')
        print('')
        for i, item in enumerate(items[:10], 1):
            plat = item.get('platform', '')
            title = item.get('title', '')
            price = item.get('price', '?')
            url = item.get('url', '')
            print(f'{i}. [{plat}] {title}')
            print(f'   价格: {price} 元')
            print(f'   链接: {url}')
            print('')
    else:
        parser.print_help()
