# Boot Health Check — 启动体检

启动时自动执行，没事 silent，有事秒报。

## 检查项

### 1. 后端 API
- 目标：`http://localhost:8921`
- 预期：返回 HTTP 200
- 命令：`curl -sfo /dev/null -w "%{http_code}" http://localhost:8921`
- 严重度：高

### 2. 数据库
- 目标：`../backend/bijia.db`
- 预期：文件存在 > 1KB
- 命令：`stat -c%s ../backend/bijia.db`
- 严重度：高

### 3. 前端服务
- 目标：`http://localhost:3456`
- 预期：返回 HTTP 200
- 命令：`curl -sfo /dev/null -w "%{http_code}" http://localhost:3456`
- 严重度：中

### 4. Headroom 代理
- 目标：`http://127.0.0.1:8787`
- 预期：端口可连接
- 命令：`curl -sfo /dev/null -w "%{http_code}" http://127.0.0.1:8787`
- 严重度：低

### 5. 磁盘空间
- 目标：系统盘
- 预期：可用空间 > 1GB
- 命令：`df -m /c/ | tail -1 | awk '{print $4}'`
- 严重度：中

### 6. Android 模拟器
- 目标：adb
- 预期：emulator-5554 在线
- 命令：`adb devices | grep emulator`
- 严重度：低

## 规则

- 全部通过 → ❌ 不报告 (silent)
- 高严重度失败 → 🚨 立即推送通知
- 中/低严重度失败 → ⚠️ 汇总报告
