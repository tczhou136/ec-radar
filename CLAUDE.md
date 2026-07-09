# Codex 工作规则

## 专注模块，勿扫全局

每次任务只关注相关模块，不要全项目扫描：

- **改前端** → 只看 `frontend/` 目录
- **改后端** → 只看 `backend/` 目录
- **改Android** → 只看 `android/` 目录
- **改配置** → 只看项目根配置文件

不要读取/搜索无关目录，减少 token 消耗。

## 项目结构

```
E:/work/
├── frontend/       # 前端 (app.js 866行, index.html 871行)
├── backend/        # 后端 (api.py 344行, 含注册/搜索/收藏API)
├── android/        # Android原生
├── docs/           # 文档/隐私政策/上架指南
├── scripts/        # 工具脚本
└── memory-bank/    # 跨会话记忆
```

## 技术栈
- 前端: Capacitor (HTML+CSS+JS)
- 后端: Python Flask + SQLite
- 设计: 古风极简 (暖白#f8f6f2 + 朱砂#c43a31)
- 部署: 腾讯云SCF
