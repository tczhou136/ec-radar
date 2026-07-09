# ec-radar 📡

**Chinese E-Commerce Analysis Engine** — 跨平台电商数据分析引擎

扫描淘宝、京东、拼多多、抖音、小红书等主流电商平台，提供行情分析、价格追踪、竞品调研能力。

---

## 覆盖平台

淘宝 · 京东 · 拼多多 · 天猫 · 1688 · 抖音 · 小红书 · 快手 · 唯品会

## 功能

| 能力 | 说明 |
|------|------|
| **行情搜索** | 多平台关键词搜索，支持价格/销量/综合排序 |
| **跨平台比价** | 同一商品在不同平台的价格对比 |
| **价格追踪** | 商品历史价格走势 |
| **热榜分析** | 各平台热销排行 |
| **价格预警** | 关注的商品降价时通知 |

## 快速开始

### 启动后端

```bash
cd backend
pip install -r requirements.txt
python server.py
```

服务运行在 `http://127.0.0.1:8921`

### 查询示例

```bash
# 搜索
curl "http://127.0.0.1:8921/api/search?q=手机&platforms=taobao,jd,pdd&sort=price_asc"

# 价格历史
curl "http://127.0.0.1:8921/api/price_history?product_id=xxx&platform=jd"
```

### 前端

浏览器打开 `frontend/index.html`

## 技术栈

- **前端**: 原生 JS SPA（Capacitor 可打包 Android/iOS）
- **后端**: Python HTTP 服务
- **数据**: 各平台爬虫 + SQLite
- **部署**: 腾讯云 SCF / Cloudflare Worker

## 项目结构

```
ec-radar/
├── frontend/          # SPA 前端
├── backend/           # Python 后端
│   ├── server.py      # HTTP 服务 (8921)
│   ├── api.py         # API 路由
│   ├── scraper_manager.py
│   └── scrapers/      # 各平台采集器
├── android/           # Capacitor 安卓打包
├── cloudflare-worker/ # 边缘函数
├── scripts/           # 工具脚本
└── docs/              # 文档
```

## License

MIT
