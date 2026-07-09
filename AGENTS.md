# 择物集（国内版）

> 精选好物 · 择优而取 — 多平台商品比价工具（国内版）

---

## 项目速览

电容混合 APP（Capacitor） + Python 后端。
支持 9 大国内电商平台比价：淘宝、天猫、京东、拼多多、抖音、快手、小红书、唯品会、1688。

## 技术栈

- 前端: Capacitor 8 / HTML+CSS+JS / i18n 多语言
- 后端: Python 3.11 / SQLite / 腾讯云 SCF
- 构建: Gradle (Android) / Capacitor CLI
- 代理: CC Switch (localhost:15721)
- 远端: Gitee (https://gitee.com/tczhou136/guizhong-bijia)

## 目录结构

```
E:\work\
├── frontend/          前端源码 (app.js, index.html, i18n.js)
├── backend/           Python API (server.py, api.py, db.py)
├── android/           Android 原生工程 (Capacitor 生成)
├── ios/               iOS 原生工程
├── config-center/     应用配置 (ES Module)
├── memory-bank/       跨会话记忆
├── docs/              文档
├── build-guides/      构建指南
├── outputs/           构建产物 (APK 存放)
└── AGENTS.md          当前文件
```

## 常用命令

```bash
# 后端
cd backend && python server.py         # 启动 API (端口8921)
python -c "from api import APIHandler"  # 验证语法

# 前端预览
cd frontend && python -m http.server 3456

# 构建 APK
npx cap sync android                    # 同步 Capacitor
cd android && gradlew assembleDebug     # Debug APK
cd android && gradlew assembleRelease   # Release APK

# Git
git add -A && git commit -m "feat: xxx" && git push
```

## 代码规范

### Python 后端
- 类型注解：函数参数和返回值必须写类型
- 类名: 大驼峰 `APIHandler`, `Database`
- 函数/变量: 小写+下划线 `handle_search`, `db_path`
- API 返回统一格式: `{code: 0|-1, data: {}, msg: "ok"}`
- 不吞异常，至少 log 后再抛

### 前端
- 类名: `App`, `APIHandler`（保持命名一致）
- 事件绑定: `addSafeListener()` 防止内存泄漏
- DOM 操作：能用模板字符串拼接的不用框架
- i18n: 所有用户可见文本必须走 `this.i18n()` 或 `I18N[lang].xxx`

### Git 提交
- feat:    新功能
- fix:     Bug 修复
- chore:   构建/依赖/杂项
- refactor: 重构
- docs:    文档

## 工作流规则

1. 改后端 → 先确认 API 返回格式兼容前端
2. 改前端 → 先确认 i18n 多语言包已更新
3. 构建 APK → 先 `cap sync` 再 `gradle build`
4. 提交代码 → 先确认无语法错误
5. 改数据库结构 → 先问我确认
6. 不改 locked 文件、不删已有功能

## 测试

```bash
# 验证后端语法
python -m py_compile backend/api.py
python -m py_compile backend/db.py

# 验证前端 JSON
python -c "import json; json.load(open('frontend/i18n.js'))"

# 连通性
python run.py --mode=test  # (本地后端运行时)
```

## 项目记忆

- 当前版本: v1.0
- App 名称: 择物集（国内版）
- 包名: com.zewu.app
- 数据库: bijia.db (SQLite)
- 后端: 腾讯云 SCF（无外网直连，走 CC Switch 代理）
- API 基地址 (prod): https://1450488469-2iiyg0735j.ap-guangzhou.tencentscf.com/api
- 验证码: 免短信，固定 0000
- 注意: SCF 文件系统只读，数据库写入会失败（注册已适配）

## 相关文档

- 知识库: E:\知识库\AI学习知识库\
- 记忆: E:\work\memory-bank\
- 构建指南: E:\work\build-guides\
- 技能仓库: D:\skill仓库\
- Hermes 配置: C:\Users\91457\.hermes\config.yaml
