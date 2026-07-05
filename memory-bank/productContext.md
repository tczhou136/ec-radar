# 比价工具 v3 — 产品上下文

## 产品愿景
全平台电商比价工具 — 一个关键词搜索，9大平台同时比价。

## 9大平台
淘宝 | 京东 | 拼多多 | 天猫 | 1688 | 抖音 | 小红书 | 快手 | 唯品会

## 架构
```
爬虫层(Playwright+httpx) → API层(Python HTTP+SQLite) → PWA前端(HTML/CSS/JS)
```

## 技术栈
- Python 3.11 (hermes venv) | Playwright | httpx | parsel
- SQLite | http.server | 单页PWA | 四套主题CSS变量

## 核心功能
- 多平台搜索比价 | 价格历史走势 | 降价提醒
- 移动优先PWA | 桌面GUI(PySide6) | 四套主题三档字号

## 端口
- 后端: 8921 | 前端: file:// 或服务器静态托管
