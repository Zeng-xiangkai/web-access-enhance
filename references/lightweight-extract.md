# 轻量级提取参考文档

## 概述

轻量级提取使用 Jina 代理服务提取网页内容，无需打开浏览器会话。适用于文章、博客、文档等静态内容。

## 优势

- **速度快**：无需启动浏览器，直接获取内容
- **资源占用低**：不消耗浏览器内存
- **自动转 Markdown**：内容格式化为 Markdown，便于处理
- **节省 Token**：相比完整 HTML，Markdown 内容更简洁

## 使用场景

✅ **适合使用**：
- 公开的文章、博客、新闻页面
- 文档、帮助中心
- API 文档
- 技术教程
- 官方公告

❌ **不适合使用**：
- 需要登录的页面
- 动态加载的内容（SPA 应用）
- 社交媒体（小红书、微博等）
- 需要交互操作的页面
- 反爬严格的平台

## 工作流程

```
1. 检查 URL 是否适合轻量级提取
   ├── 适合 → 使用 Jina 提取
   └── 不适合 → 降级到 CDP 模式
2. 提取内容并格式化
3. 返回结果
```

## 命令行使用

### 基本用法

```bash
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url>"
```

### 带选项的用法

```bash
# 提取为 Markdown 格式（默认）
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -f markdown

# 提取为纯文本格式
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -f text

# 提取为 HTML 格式
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -f html

# 设置超时时间（30秒）
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -t 30000

# 仅检查 URL 是否适合轻量级提取
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -c
```

## 编程接口

### extractWithJina(url, format, timeout)

使用 Jina 提取网页内容。

**参数**：
- `url` (string)：目标 URL
- `format` (string)：输出格式，可选 'markdown' | 'text' | 'html'
- `timeout` (number)：超时时间（毫秒）

**返回值**：
```javascript
{
  success: boolean,
  url: string,
  format: string,
  content: string,
  length: number,
  source: 'jina'
}
```

### isLightweightFriendly(url)

检查 URL 是否适合轻量级提取。

**参数**：
- `url` (string)：目标 URL

**返回值**：
- `boolean`：是否适合

## Jina 服务配置

- **基础 URL**：`https://r.jina.ai`
- **速率限制**：20 RPM（每分钟 20 次请求）
- **超时时间**：默认 30 秒
- **认证**：无需认证（公共实例）

## 错误处理

### 常见错误

1. **超时错误**：页面加载时间过长
   - 解决：增加超时时间，或使用 CDP 模式

2. **网络错误**：无法连接到 Jina 服务
   - 解决：检查网络连接，或使用 CDP 模式

3. **提取失败**：页面内容无法提取
   - 解决：使用 CDP 模式，或检查页面是否需要登录

## 最佳实践

### 1. 优先尝试轻量级提取

```bash
# 先检查是否适合
result=$(node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -c)
if echo "$result" | grep -q '"suitable":true'; then
  # 使用轻量级提取
  node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url>
else
  # 降级到 CDP 模式
  # ...
fi
```

### 2. 组合使用

轻量级提取可以与 CDP 模式组合使用：
1. 使用轻量级提取获取文章内容
2. 使用 CDP 模式获取需要登录的评论或互动数据

### 3. 批量提取

对于多个 URL，可以批量使用轻量级提取：

```bash
urls=(
  "https://example.com/article1"
  "https://example.com/article2"
  "https://example.com/article3"
)

for url in "${urls[@]}"; do
  node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs "$url"
done
```

## 与 browser-act 的区别

| 特性 | 轻量级提取 | browser-act |
|------|-----------|-------------|
| 浏览器会话 | 不需要 | 需要 |
| 速度 | 快 | 慢 |
| 登录态 | 不支持 | 支持 |
| 动态内容 | 不支持 | 支持 |
| 交互操作 | 不支持 | 支持 |
| 隐身模式 | 不支持 | 支持 |

## 故障排除

### 问题：提取失败

**可能原因**：
1. URL 不适合轻量级提取
2. Jina 服务不可用
3. 页面需要登录

**解决方案**：
```bash
# 检查 URL 是否适合
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> -c

# 如果不适合，使用 CDP 模式
# ...
```

### 问题：速率限制

**可能原因**：超过 20 RPM 限制

**解决方案**：
- 降低请求频率
- 使用 CDP 模式替代

### 问题：内容不完整

**可能原因**：页面使用 JavaScript 动态加载

**解决方案**：
- 使用 CDP 模式
- 等待页面加载完成后再提取
