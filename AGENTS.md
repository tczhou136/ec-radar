
## Memory Bank（跨会话记忆）

Agent 开工前必须读 `memory-bank/` 下三个文件：
- `productContext.md` — 项目全貌
- `progress.md` — 当前进度
- `decisionLog.md` — 已知踩坑

Agent 完成后更新 progress.md，新决策写入 decisionLog.md

## Code Revision Skill

项目已安装 code-revision skill，用于代码审查、缺陷修复和技术债管理。

### 技能位置

`skills/code-revision/`

### 工作流

1. **Code Review 工作流**
   - Phase 1: 变更理解（阅读PR描述、概览diff、识别变更类型）
   - Phase 2: 逐项审查（正确性、安全性、性能、可维护性、测试）
   - Phase 3: 反馈与修订（分级反馈、修订实施）
   - Phase 4: 回归验证（运行测试、检查覆盖率、手动验证）

2. **缺陷修复工作流**
   - Step 1: 确认缺陷（复现、记录、确认需求）
   - Step 2: 定位根因（二分法、堆栈分析、5 Whys）
   - Step 3: 设计修复方案（最小化修复、评估影响）
   - Step 4: 实施修复（先写失败测试、修复、全量测试）
   - Step 5: 验证与部署（验证清单、部署策略）

### 辅助脚本

```bash
# 技术债扫描
python skills/code-revision/scripts/check_tech_debt.py
python skills/code-revision/scripts/check_tech_debt.py backend/
python skills/code-revision/scripts/check_tech_debt.py --format json

# Git Diff 统计
python skills/code-revision/scripts/diff_stats.py
python skills/code-revision/scripts/diff_stats.py HEAD~5
python skills/code-revision/scripts/diff_stats.py main..feature
```

### 引用文档

- `skills/code-revision/references/review-checklist.md` — 完整代码审查清单
- `skills/code-revision/references/fix-patterns.md` — 常见缺陷修复模式速查表

### 调用时机

当用户要求：
- 审查代码 / Code Review
- 修复缺陷 / Bug Fix
- 修订代码变更
- 管理技术债
- 做回归验证
- PR Review、技术债清理、代码重构后的验证
