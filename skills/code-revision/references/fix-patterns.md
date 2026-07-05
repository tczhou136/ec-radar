# 常见缺陷修复模式速查表

## 1. 空值防御

### 修复模式: 空值守卫

```python
# BUG
def process(data):
    return data["key"]  # data 可能是 None

# FIX 1: 提前返回
def process(data):
    if data is None:
        return None
    return data["key"]

# FIX 2: 使用 dict.get（Python）
def process(data):
    if data is None:
        return None
    return data.get("key")  # key 不存在时返回 None

# FIX 3: Optional 类型标注 + 强制检查（mypy）
from typing import Optional
def process(data: Optional[dict]) -> Optional[str]:
    if data is None:
        return None
    return data.get("key")
```

```javascript
// BUG
function process(data) {
  return data.key;  // data 可能是 null/undefined
}

// FIX 1: 可选链
function process(data) {
  return data?.key;  // data 为 null/undefined 时返回 undefined
}

// FIX 2: 空值守卫
function process(data) {
  if (!data) return null;
  return data.key;
}
```

```go
// BUG
func process(data *Config) string {
    return data.Key  // data 可能是 nil → panic
}

// FIX: nil 检查
func process(data *Config) (string, error) {
    if data == nil {
        return "", errors.New("config is nil")
    }
    return data.Key, nil
}
```

---

## 2. SQL 注入

### 修复模式: 参数化查询

```python
# BUG: 字符串拼接
cursor.execute(f"SELECT * FROM users WHERE name = '{name}'")

# FIX: 参数化查询
cursor.execute("SELECT * FROM users WHERE name = ?", (name,))

# FIX: ORM
User.objects.filter(name=name)
```

```javascript
// BUG
db.query(`SELECT * FROM users WHERE name = '${name}'`);

// FIX: 参数化
db.query("SELECT * FROM users WHERE name = $1", [name]);
```

```go
// BUG
db.Query(fmt.Sprintf("SELECT * FROM users WHERE name = '%s'", name))

// FIX: 参数化
db.Query("SELECT * FROM users WHERE name = $1", name)
```

---

## 3. 资源泄漏

### 修复模式: 确保释放

```python
# BUG: 异常时文件不关闭
f = open("data.txt")
data = f.read()  # 如果这里异常，f 永远不会关闭
f.close()

# FIX: context manager
with open("data.txt") as f:
    data = f.read()  # 无论是否异常，f 都会关闭
```

```javascript
// BUG: 异常时连接不关闭
const conn = await pool.acquire();
const result = await conn.query(sql);  // 异常时 conn 不释放
conn.release();

// FIX: try-finally
const conn = await pool.acquire();
try {
  return await conn.query(sql);
} finally {
  conn.release();
}
```

```go
// BUG: defer 在循环中不生效
for _, file := range files {
    f, _ := os.Open(file)
    defer f.Close()  // 所有 defer 堆积到函数结束才执行
    process(f)
}

// FIX: 提取为独立函数
for _, file := range files {
    processFile(file)  // defer 在 processFile 返回时执行
}

func processFile(name string) {
    f, err := os.Open(name)
    if err != nil { return }
    defer f.Close()
    process(f)
}
```

---

## 4. 竞态条件

### 修复模式: 互斥/原子操作

```python
# BUG: 线程间共享计数器
counter = 0
def increment():
    global counter
    counter += 1  # 非原子操作

# FIX 1: 锁
import threading
lock = threading.Lock()
counter = 0
def increment():
    global counter
    with lock:
        counter += 1

# FIX 2: 原子操作（ multiprocessing.Value）
from multiprocessing import Value
counter = Value('i', 0)
def increment():
    with counter.get_lock():
        counter.value += 1
```

```go
// BUG: 并发写 map
m := make(map[string]int)
go func() { m["a"] = 1 }()
go func() { m["b"] = 2 }()  // fatal error: concurrent map writes

// FIX 1: sync.Mutex
var mu sync.Mutex
m := make(map[string]int)
go func() { mu.Lock(); m["a"] = 1; mu.Unlock() }()
go func() { mu.Lock(); m["b"] = 2; mu.Unlock() }()

// FIX 2: sync.Map（高并发读场景）
var m sync.Map
go func() { m.Store("a", 1) }()
go func() { m.Store("b", 2) }()

// FIX 3: channel（Go 惯用方式）
ch := make(chan [2]string, 2)
ch <- [2]string{"a", "1"}
ch <- [2]string{"b", "2"}
close(ch)
m := make(map[string]int)
for kv := range ch {
    m[kv[0]] = int(kv[1][0] - '0')
}
```

---

## 5. 错误吞没

### 修复模式: 正确处理或传播错误

```python
# BUG: 吞掉所有异常
try:
    result = api.call()
except:
    pass  # 什么错误都吞，静默失败

# FIX 1: 记录并传播
import logging
try:
    result = api.call()
except Exception as e:
    logging.exception(f"API call failed: {e}")
    raise  # 传播给调用者

# FIX 2: 捕获特定异常
try:
    result = api.call()
except (ConnectionError, TimeoutError) as e:
    logging.warning(f"Retrying: {e}")
    result = retry(api.call)
except Exception as e:
    logging.exception(f"Unexpected: {e}")
    raise
```

```go
// BUG: 忽略 error
result, _ := doSomething()  // error 被丢弃

// FIX: 检查并处理
result, err := doSomething()
if err != nil {
    return fmt.Errorf("doSomething failed: %w", err)
}
```

---

## 6. 异步错误未传播

### 修复模式: await + try/catch

```javascript
// BUG: Promise 错误未被捕获
async function fetchData() {
    const data = await api.get();  // 如果失败，未处理
    return data;
}
fetchData();  // UnhandledPromiseRejection

// FIX 1: try/catch
async function fetchData() {
    try {
        return await api.get();
    } catch (e) {
        console.error('Fetch failed:', e);
        return null;
    }
}

// FIX 2: .catch()
function fetchData() {
    return api.get().catch(e => {
        console.error('Fetch failed:', e);
        return null;
    });
}
```

```python
# BUG: 协程未 await
async def fetch_data():
    data = await api.get()
    return data

result = fetch_data()  # 返回 coroutine 对象，未执行！

# FIX: await
result = await fetch_data()
# 或在同步上下文
import asyncio
result = asyncio.run(fetch_data())
```

---

## 7. Goroutine 泄漏

### 修复模式: context 取消

```go
// BUG: goroutine 永远阻塞
func processData() {
    ch := make(chan int)
    go func() {
        val := <-ch  // 无人发送，永远阻塞
        fmt.Println(val)
    }()
    // 函数返回，ch 无人引用，goroutine 泄漏
}

// FIX: context + select
func processData(ctx context.Context) {
    ch := make(chan int, 1)
    go func() {
        select {
        case val := <-ch:
            fmt.Println(val)
        case <-ctx.Done():
            return  // context 取消时退出
        }
    }()
}
```

---

## 8. 浮点精度

### 修复模式: Decimal 或整数运算

```python
# BUG
total = 0.1 + 0.2
print(total == 0.3)  # False!

# FIX 1: Decimal
from decimal import Decimal
total = Decimal('0.1') + Decimal('0.2')
print(total == Decimal('0.3'))  # True

# FIX 2: 整数运算（金额用分）
total_cents = 10 + 20  # 0.1 元 + 0.2 元 = 30 分
print(total_cents == 30)  # True

# FIX 3: round（简单场景）
total = round(0.1 + 0.2, 10)
print(total == round(0.3, 10))  # True
```
