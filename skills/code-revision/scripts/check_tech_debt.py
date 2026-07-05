#!/usr/bin/env python3
"""技术债扫描脚本 — 查找 TODO/FIXME/HACK/XXX 标记并分类统计。

用法:
    python check_tech_debt.py              # 扫描当前目录
    python check_tech_debt.py src/         # 扫描指定目录
    python check_tech_debt.py --format json # JSON 输出

功能:
    1. 扫描代码文件中的 TODO/FIXME/HACK/XXX 标记
    2. 按标记类型分类统计
    3. 按文件分布统计
    4. 按优先级排序（FIXME > XXX > HACK > TODO）
    5. 输出结构化报告
"""

import os
import re
import sys
import json
import argparse
from pathlib import Path
from collections import defaultdict


PRIORITY = {
    "FIXME": 1,  # 需要修复
    "BUG": 2,    # 已知 Bug
    "XXX": 3,    # 需要注意
    "HACK": 4,   # 临时方案
    "TODO": 5,   # 待办
    "NOTE": 6,   # 备注
}

SKIP_DIRS = {
    ".git", ".svn", ".hg", "node_modules", "__pycache__", ".venv",
    "venv", "env", ".tox", ".pytest_cache", ".mypy_cache", "dist",
    "build", "target", ".next", ".nuxt", "vendor", ".idea", ".vscode",
    "bin", "obj", "Debug", "Release",
}

SKIP_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".bmp", ".ico", ".svg",
    ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
    ".zip", ".tar", ".gz", ".rar", ".7z",
    ".exe", ".dll", ".so", ".dylib", ".class", ".jar",
    ".mp3", ".mp4", ".avi", ".mov",
    ".lock", ".sum",
}

PATTERN = re.compile(
    r"\b(FIXME|TODO|HACK|XXX|BUG|NOTE)\b[:\s]*(.+)",
    re.IGNORECASE,
)


def scan_file(filepath):
    """扫描单个文件，返回标记列表。"""
    markers = []
    try:
        with open(filepath, "r", encoding="utf-8", errors="replace") as f:
            for lineno, line in enumerate(f, 1):
                match = PATTERN.search(line)
                if match:
                    tag = match.group(1).upper()
                    comment = match.group(2).strip()
                    markers.append(
                        {
                            "file": str(filepath),
                            "line": lineno,
                            "tag": tag,
                            "comment": comment,
                            "priority": PRIORITY.get(tag, 99),
                        }
                    )
    except Exception:
        pass
    return markers


def should_scan(path):
    """判断文件是否应该扫描。"""
    if path.is_dir():
        return True
    if path.suffix.lower() in SKIP_EXTENSIONS:
        return False
    return True


def scan_directory(directory):
    """扫描目录，返回所有标记。"""
    all_markers = []
    directory = Path(directory)

    for root, dirs, files in os.walk(directory):
        # 跳过不需要扫描的目录
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]

        for filename in files:
            filepath = Path(root) / filename
            if should_scan(filepath):
                markers = scan_file(filepath)
                all_markers.extend(markers)

    return all_markers


def print_report(markers, directory):
    """输出技术债报告。"""
    if not markers:
        print("=" * 60)
        print(f"  技术债扫描: {directory}")
        print("=" * 60)
        print("\n  未发现 TODO/FIXME/HACK 等标记。代码很干净！")
        return

    print("=" * 60)
    print(f"  技术债扫描报告: {directory}")
    print(f"  共发现 {len(markers)} 处标记")
    print("=" * 60)

    # 按类型统计
    by_tag = defaultdict(int)
    for m in markers:
        by_tag[m["tag"]] += 1
    print("\n--- 按标记类型 ---\n")
    for tag in sorted(by_tag.keys(), key=lambda t: PRIORITY.get(t, 99)):
        count = by_tag[tag]
        priority_label = {1: "紧急", 2: "紧急", 3: "注意", 4: "注意", 5: "低", 6: "低"}
        label = priority_label.get(PRIORITY.get(tag, 99), "?")
        print(f"  {tag:8s} ({label}): {count} 处")

    # 按文件统计
    by_file = defaultdict(list)
    for m in markers:
        by_file[m["file"]].append(m)
    print(f"\n--- 按文件分布（Top 15）---\n")
    sorted_files = sorted(by_file.items(), key=lambda x: -len(x[1]))
    for filepath, file_markers in sorted_files[:15]:
        print(f"  {filepath} ({len(file_markers)} 处)")

    # 按优先级列出
    print(f"\n--- 按优先级排序 ---\n")
    sorted_markers = sorted(markers, key=lambda m: (m["priority"], m["file"], m["line"]))
    for m in sorted_markers:
        print(f"  [{m['tag']:6s}] {m['file']}:{m['line']}")
        if m["comment"]:
            print(f"          {m['comment'][:80]}")
        print()


def main():
    parser = argparse.ArgumentParser(
        description="技术债扫描工具 — 查找 TODO/FIXME/HACK/XXX 标记",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例:
    python check_tech_debt.py
    python check_tech_debt.py src/
    python check_tech_debt.py --format json
        """,
    )
    parser.add_argument("directory", nargs="?", default=".", help="扫描目录（默认当前目录）")
    parser.add_argument(
        "--format", choices=["text", "json"], default="text", help="输出格式"
    )

    args = parser.parse_args()
    markers = scan_directory(args.directory)

    if args.format == "json":
        print(json.dumps(markers, indent=2, ensure_ascii=False))
    else:
        print_report(markers, args.directory)


if __name__ == "__main__":
    main()
