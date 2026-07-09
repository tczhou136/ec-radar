#!/usr/bin/env python3
"""Boot Health Check — 启动即体检，没事silent有事秒报"""
import subprocess, json, os, sys
from datetime import datetime

PROJECT = os.path.expanduser(r'E:\工作区\豆包工作区\v3')
ANDROID_SDK = os.path.expanduser(r'C:\Users\91457\AppData\Local\Android\Sdk')
PATH = f'/c/java/jdk-21.0.5+11/bin:{ANDROID_SDK}/platform-tools:{ANDROID_SDK}/cmdline-tools/latest/bin:{os.environ.get("PATH","")}'
ENV = dict(os.environ, PATH=PATH)

def check(name, cmd, severity='medium'):
    try:
        r = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=10, env=ENV)
        ok = r.returncode == 0 and r.stdout.strip()
        return {'name': name, 'ok': ok, 'severity': severity, 'detail': r.stdout.strip()[:100] if ok else r.stderr.strip()[:100]}
    except Exception as e:
        return {'name': name, 'ok': False, 'severity': severity, 'detail': str(e)[:100]}

checks = [
    check('后端API :8921', 'curl -sfo /dev/null -w "%{http_code}" http://localhost:8921 2>&1 | grep -q 200', 'high'),
    check('数据库', f'stat -c%s "{PROJECT}\\..\\backend\\bijia.db" 2>/dev/null | awk "$1>1000"', 'high'),
    check('前端 :3456', 'curl -sfo /dev/null -w "%{http_code}" http://localhost:3456 2>&1 | grep -q 200', 'medium'),
    check('Headroom :8787', 'curl -sfo /dev/null -w "%{http_code}" http://127.0.0.1:8787 2>&1', 'low'),
    check('磁盘', 'df -m /c/ 2>/dev/null | tail -1 | awk "{print \\$4}" | awk "$1>1000"', 'medium'),
    check('模拟器', 'adb devices 2>/dev/null | grep -q emulator', 'low'),
]

# 分析结果
failed_high = [c for c in checks if not c['ok'] and c['severity'] == 'high']
failed_medium = [c for c in checks if not c['ok'] and c['severity'] == 'medium']
failed_low = [c for c in checks if not c['ok'] and c['severity'] == 'low']
all_ok = len(failed_high) + len(failed_medium) + len(failed_low) == 0

# 没事 silent
if all_ok:
    sys.exit(0)

# 有事秒报
now = datetime.now().strftime('%H:%M')
lines = [f'🚨 Boot Health — {now}']
if failed_high: lines.append(f'\n🔴 高危 {len(failed_high)}项:')
if failed_high: [lines.append(f'  ❌ {c["name"]}: {c["detail"]}') for c in failed_high]
if failed_medium: lines.append(f'\n🟡 中危 {len(failed_medium)}项:')
if failed_medium: [lines.append(f'  ⚠️ {c["name"]}: {c["detail"]}') for c in failed_medium]
if failed_low: lines.append(f'\n🔵 低危 {len(failed_low)}项')
if failed_low: [lines.append(f'  ℹ️ {c["name"]}: {c["detail"]}') for c in failed_low]
print('\n'.join(lines))
sys.exit(1 if failed_high else 0)

