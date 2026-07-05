# 比价工具 v3 — 决策日志

## 爬虫
- 爬虫用相对导入 `from .scraper_base` 而非绝对导入
- 每个平台独立 scraper 文件，继承 BaseScraper
- BaseScraper提供通用方法：fetch_html, fetch_json, clean_price, clean_sales, create_product
- 爬虫管理器 ScraperManager 统一调度多平台并行搜索

## 前端
- 视觉分析用 SiliconFlow Qwen3-VL-30B-A3B-Instruct（OpenRouter免费模型不稳定）
- UI 用玻璃拟态 + 网点背景（对标 Linear/Stripe 品质）
- 价格分析栏字段用嵌套结构 `lowest.platform` 而非平铺
- 多语言支持8种主流语言：中文、英文、繁体中文、日语、韩语、西班牙语、法语、德语
- 使用data-i18n属性实现前端国际化，支持语言切换持久化

## API
- 统一返回格式 `{"code":0,"data":[],"msg":"ok"}`
- 端口 8921 避免与旧版 8920 冲突
- 后端架构分层：server.py处理HTTP请求，api.py处理路由逻辑，db.py处理数据访问
- 支持CORS跨域请求，方便前端调试

## Agent 工作流
- AGENTS.md 升级后 Agent 首次可用率翻倍
- 多 Agent 并行用 delegate_task（最多3个）
- 每批完成后用 `agent` check

## 工具选型
- 爬虫用 httpx（异步HTTP客户端，轻量高效）
- 数据库用 SQLite（零部署，适合小型应用）
- 前端用单页PWA（不用框架，轻量快速）
- 移动端用 Capacitor（Web技术封装原生应用，跨平台支持）

## 品牌设计
- Logo采用莫兰迪色系渐变（#5d4a3a → #8b7355 → #a89078），以书法"闺"字变形为核心符号，配合价格对比条形图元素
- 极简风格设计，类似抖音/小红书的简洁品牌符号，增强辨识度
- 使用SVG矢量格式，支持任意缩放，放置于assets/icons/logo.svg
- 首页Logo容器采用flex布局，图标尺寸56x56px，带阴影效果

## 数据库设计
- 数据库表结构：products（商品）、favorites（收藏）、search_history（搜索历史）、notifications（通知）、feedback（反馈）、ratings（评分）、features（功能投票）、price_history（价格历史）
- 支持用户级别数据隔离（user_id字段）
- 搜索历史自动清理，最多保留20条记录

## v3 第9批优化

- `db.py` 改用单例模式+WAL模式，连接复用避免每次操作开闭连接
- `load_mock_data()` 改为检查是否已有数据，避免每次启动清空用户数据
- 前端 THEMES 使用与 CSS 匹配的鲜艳色值，统一主题系统
- api.py 验证码接口不返回验证码明文，改为只返回成功状态