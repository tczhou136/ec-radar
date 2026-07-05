#!/usr/bin/env python3
"""Git diff 统计脚本 — 输出变更文件数、行数、复杂度变化。

用法:
    python diff_stats.py                  # 对比 HEAD~1
    python diff_stats.py HEAD~5           # 对比 5 个 commit 前
    python diff_stats.py branch1..branch2 # 对比分支

功能:
    1. 变更文件统计（新增/修改/删除）
    2. 代码行数变化（+/-）
    3. 按文件类型分组统计
    4. 大文件警告（> 300 行变更）
    5. 输出结构化报告
"""

import subprocess
import sys
import argparse
import re
from collections import defaultdict


def run_git(cmd):
    """运行 git 命令并返回输出。"""
    result = subprocess.run(
        f"git {cmd}", shell=True, capture_output=True, text=True
    )
    if result.returncode != 0:
        print(f"Git 错误: {result.stderr}", file=sys.stderr)
        sys.exit(1)
    return result.stdout


def parse_diffstat(ref):
    """解析 git diff --numstat 输出。"""
    output = run_git(f"diff --numstat {ref}")
    files = []
    for line in output.strip().split("\n"):
        if not line:
            continue
        parts = line.split("\t")
        if len(parts) >= 3:
            added = int(parts[0]) if parts[0] != "-" else 0
            deleted = int(parts[1]) if parts[1] != "-" else 0
            filename = parts[2]
            files.append(
                {
                    "file": filename,
                    "added": added,
                    "deleted": deleted,
                    "changed": added + deleted,
                }
            )
    return files


def get_file_status(ref):
    """获取每个文件的变更状态（新增/修改/删除）。"""
    output = run_git(f"diff --name-status {ref}")
    statuses = {}
    for line in output.strip().split("\n"):
        if not line:
            continue
        parts = line.split("\t")
        status_code = parts[0]
        filename = parts[-1]
        if status_code.startswith("A"):
            statuses[filename] = "Added"
        elif status_code.startswith("M"):
            statuses[filename] = "Modified"
        elif status_code.startswith("D"):
            statuses[filename] = "Deleted"
        elif status_code.startswith("R"):
            statuses[filename] = "Renamed"
        else:
            statuses[filename] = status_code
    return statuses


def get_file_extension(filename):
    """获取文件扩展名。"""
    if "." in filename:
        return "." + filename.rsplit(".", 1)[-1]
    return "(no ext)"


def print_report(files, statuses, ref, threshold=300):
    """输出 diff 统计报告。"""
    if not files:
        print("无变更。")
        return

    total_added = sum(f["added"] for f in files)
    total_deleted = sum(f["deleted"] for f in files)
    total_changed = total_added + total_deleted

    print("=" * 60)
    print(f"  Git Diff 统计报告")
    print(f"  对比基准: {ref}")
    print(f"  变更文件: {len(files)} 个")
    print(f"  总变更量: +{total_added} / -{total_deleted} ({total_changed} 行)")
    print("=" * 60)

    # 按状态统计
    by_status = defaultdict(int)
    for f in files:
        by_status[statuses.get(f["file"], "Unknown")] += 1
    print("\n--- 按变更类型 ---\n")
    for status, count in sorted(by_status.items()):
        print(f"  {status:12s}: {count} 个文件")

    # 按文件类型统计
    by_ext = defaultdict(lambda: {"added": 0, "deleted": 0, "count": 0})
    for f in files:
        ext = get_file_extension(f["file"])
        by_ext[ext]["added"] += f["added"]
        by_ext[ext]["deleted"] += f["deleted"]
        by_ext[ext]["count"] += 1
    print("\n--- 按文件类型 ---\n")
    print(f"  {'类型':12s} {'文件数':>6s} {'+行数':>8s} {'-行数':>8s}")
    for ext, stats in sorted(by_ext.items(), key=lambda x: -(x[1]["added"] + x[1]["deleted"])):
        print(f"  {ext:12s} {stats['count']:6d} {stats['added']:8d} {stats['deleted']:8d}")

    # 大文件警告
    big_files = [f for f in files if f["changed"] > threshold]
    if big_files:
        print(f"\n--- 大文件警告（> {threshold} 行变更）---\n")
        for f in sorted(big_files, key=lambda x: -x["changed"]):
            print(f"  ⚠ {f['file']}: +{f['added']} / -{f['deleted']} ({f['changed']} 行)")

    # 详细变更列表
    print(f"\n--- 文件变更详情 ---\n")
    print(f"  {'文件':50s} {'状态':10s} {'+行':>6s} {'-行':>6s} {'总计':>6s}")
    print(f"  {'─' * 82}")
    for f in sorted(files, key=lambda x: -x["changed"]):
        status = statuses.get(f["file"], "?")
        print(f"  {f['file'][:50]:50s} {status:10s} {f['added']:6d} {f['deleted']:6d} {f['changed']:6d}")

    print()


def main():
    parser = argparse.ArgumentParser(
        description="Git diff 统计工具",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例:
    python diff_stats.py                  # 对比 HEAD~1
    python diff_stats.py HEAD~5           # 对比 5 个 commit 前
    python diff_stats.py main..feature    # 对比分支
        """,
    )
    parser.add_argument(
        "ref", nargs="?", default="HEAD~1", help="对比基准（默认 HEAD~1）"
    )
    parser.add_argument(
        "-t", "--threshold", type=int, default=300, help="大文件警告阈值（默认 300 行）"
    )

    args = parser.parse_args()
    files = parse_diffstat(args.ref)
    statuses = get_file_status(args.ref)
    print_report(files, statuses, args.ref, args.threshold)


if __name__ == "__main__":
    main()
