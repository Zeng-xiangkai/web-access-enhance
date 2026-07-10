---
name: web-access-enhance
license: MIT
github: https://github.com/Zeng-xiangkai/web-access-enhance
description:
  Use when user requests involve web searching, page content extraction, accessing login-required sites,
  interacting with web UIs, scraping social media (小红书, Weibo, Twitter, Reddit, etc.), reading dynamically
  rendered pages, or any task requiring a real browser environment with login state preservation.
  Also MUST USE when user mentions 小红书/xiaohongshu, Twitter/推特, Reddit, Facebook, Instagram,
  LinkedIn/领英, GitHub, YouTube, B站/bilibili, 雪球/股票, or any web URL.
metadata:
  author: 一泽Eze
  version: "3.0.0"
  based-on:
    - web-access (by 一泽Eze)
    - web-skill (by Web Skill Integration)
    - agent-reach (by Panniantong)
---

# web-access-enhance Skill

## 核心定位：智能路由层

web-access-enhance 的核心职责是**根据目标站点和任务类型，自动选择最优工具**。本 skill 整合了 CDP 浏览器、agent-reach CLI、轻量级提取、HAR 录制、验证码处理等多种工具，通过路由表实现智能分发。

## When to Use

**触发症状：**
- 用户要求搜索信息、查找资料、调研
- 需要查看或提取网页内容
- 访问需要登录的网站（社交媒体、内部系统等）
- 操作网页界面（点击、填写、滚动等）
- 抓取小红书、微博、Twitter、Reddit、Facebook 等平台
- 读取动态渲染页面（SPA、懒加载内容）
- 需要保持登录态的网络任务
- 用户分享任何 URL/链接

**不适用：**
- 写报告/数据分析/翻译等内容加工（本 skill 只负责获取内容）
- 发帖/评论/点赞等写操作

## 工具路由矩阵

### 核心工具（并列）

| 工具 | 来源 | 优势 | 劣势 | 适用场景 |
|------|------|------|------|----------|
| **CDP 浏览器** | web-access | 登录态、反爬绕过、交互操作 | 速度慢、token多 | 需要登录态、反爬严格、交互操作 |
| **agent-reach** | Agent-Reach | 15 平台 CLI、零配置 | 需要额外配置 | 小红书、Twitter、Reddit、Facebook 等 |
| **轻量级提取** | web-skill | 速度快、token省 | 无登录态 | 公开博客、文章、文档 |
| **HAR 录制** | web-skill | 发现隐藏 API | 需要 CDP | 分析网络请求、调试 |
| **验证码处理** | web-skill | 验证码检测 | 需要用户协助 | 遇到验证码时 |
| **agent-browser** | web-skill | 自然语言控制 | 功能有限 | 特殊场景补充 |
| **WebSearch** | web-access | 信息发现 | 可能不准确 | 搜索入口 |
| **curl** | web-access | 原始 HTML | 无渲染 | 结构化数据 |

### 站点路由表

**优先级：agent-reach CLI > CDP > 轻量级提取 > WebSearch**

| 平台 | 首选工具 | 备选工具 | 原因 |
|------|----------|----------|------|
| **小红书** | agent-reach (OpenCLI) | CDP（仅文字） | 图片反爬，OpenCLI 完整支持 |
| **Twitter/X** | agent-reach (twitter-cli) | CDP | CLI 更快 |
| **Reddit** | agent-reach (rdt-cli/OpenCLI) | CDP | 需要登录态 |
| **Facebook** | agent-reach (OpenCLI) | CDP | 桌面复用浏览器登录 |
| **Instagram** | agent-reach (OpenCLI) | CDP | 桌面复用浏览器登录 |
| **LinkedIn** | agent-reach (OpenCLI) | CDP | 需要登录态 |
| **GitHub** | agent-reach (gh CLI) | - | 零配置 |
| **YouTube** | agent-reach (yt-dlp) | download-video | 视频用 download-video |
| **B站** | agent-reach (bili-cli) | download-video | 视频用 download-video |
| **雪球** | CDP 浏览器 | agent-reach | 行情数据完整 |
| **知乎** | CDP 浏览器 | - | 严格反爬 |
| **搜狗微信** | CDP 浏览器 | - | 微信公众号 |
| **微博** | CDP 浏览器 | - | 需要登录态 |
| **高校官网** | CDP 浏览器 | 轻量级提取 | 动态渲染 |
| **公开博客** | 轻量级提取 (Jina) | CDP | 速度快 |
| **新闻网站** | 轻量级提取 (Jina) | CDP | 公开内容 |

### 任务类型路由

| 任务类型 | 推荐工具 | 说明 |
|----------|----------|------|
| 搜索信息 | WebSearch → CDP | 先搜索发现，再深入获取 |
| 提取文章内容 | 轻量级提取 (Jina) | 速度快、token省 |
| 获取登录态内容 | CDP 浏览器 | 自动继承登录态 |
| 下载图片 | agent-reach | 完整支持 |
| 下载视频（B站/YouTube） | download-video | 专门 skill |
| 视频转录 | transcribe-video | 需要有字幕 |
| 视频截帧 | video-frames | 截取关键帧 |
| 填写表单 | CDP 浏览器 | 交互操作 |
| 发现隐藏 API | HAR 录制 | 分析网络请求 |
| 遇到验证码 | 验证码处理 | 检测与处理 |
| 股票行情 | CDP 浏览器 | URL导航方式 |
| 社交媒体 | agent-reach | 按平台选择 |

## 路由决策流程

```
1. 分析任务
   ↓
2. 确定目标站点
   ↓
3. 查询站点路由表
   ↓
4. 选择工具
   ├── 小红书/Twitter/Reddit/Facebook/Instagram → agent-reach CLI
   ├── 需要登录态 → CDP 浏览器
   ├── 反爬严格 → CDP 浏览器
   ├── 公开内容 → 轻量级提取 (Jina)
   ├── 发现隐藏 API → HAR 录制
   ├── 遇到验证码 → 验证码处理
   └── 信息发现 → WebSearch
   ↓
5. 执行任务
   ↓
6. 记录站点经验
```

## 工具使用指南

### 1. CDP 浏览器模式

**核心优势**：登录态自动继承、反爬绕过、交互操作

通过 CDP Proxy 直连用户日常浏览器（Chrome / Edge / Chromium 等 Chromium 系），天然携带登录态，无需启动独立浏览器。

#### 前置检查

```bash
node "${CLAUDE_SKILL_DIR}/scripts/check-deps.mjs"
```

**Node.js 22+** 必需（使用原生 WebSocket）。

按脚本输出处理：
- `exit 0` → 继续
- `exit 2` → 需询问用户偏好，写入 `${CLAUDE_SKILL_DIR}/config.env` 的 `WEB_ACCESS_BROWSER`
- `exit 1` → 按 stdout 错误信息处理

#### Proxy API 完整参考

所有操作通过 curl 调用 HTTP API：

```bash
# 列出用户已打开的 tab
curl -s http://localhost:3456/targets

# 创建新后台 tab（自动等待加载）
curl -s -X POST --data-raw 'https://example.com' http://localhost:3456/new

# 页面信息
curl -s "http://localhost:3456/info?target=ID"

# 执行任意 JS：可读写 DOM、提取数据、操控元素
curl -s -X POST "http://localhost:3456/eval?target=ID" -d 'document.title'

# 捕获页面渲染状态（含视频当前帧）
curl -s "http://localhost:3456/screenshot?target=ID&file=/tmp/shot.png"

# 导航（URL 走 POST body，target 走 query）、后退
curl -s -X POST --data-raw 'https://example.com' "http://localhost:3456/navigate?target=ID"
curl -s "http://localhost:3456/back?target=ID"

# 点击（POST body 为 CSS 选择器）
curl -s -X POST "http://localhost:3456/click?target=ID" -d 'button.submit'

# 真实鼠标点击 — CDP Input.dispatchMouseEvent
curl -s -X POST "http://localhost:3456/clickAt?target=ID" -d 'button.upload'

# 文件上传
curl -s -X POST "http://localhost:3456/setFiles?target=ID" -d '{"selector":"input[type=file]","files":["/path/to/file.png"]}'

# 滚动（触发懒加载）
curl -s "http://localhost:3456/scroll?target=ID&y=3000"
curl -s "http://localhost:3456/scroll?target=ID&direction=bottom"

# 关闭 tab
curl -s "http://localhost:3456/close?target=ID"
```

#### 动态加载页面的滚动策略

```javascript
new Promise((resolve) => {
  let scrollCount = 0;
  const maxScrolls = 15;
  const scrollDistance = 400;
  const scrollDelay = 300;

  const scrollInterval = setInterval(() => {
    const isBottom = (window.innerHeight + window.scrollY) >= document.body.scrollHeight;
    if (isBottom || scrollCount >= maxScrolls) {
      clearInterval(scrollInterval);
      resolve(`滚动完成，共滚动 ${scrollCount} 次`);
    } else {
      window.scrollBy(0, scrollDistance);
      scrollCount++;
    }
  }, scrollDelay);
})
```

#### 登录判断

登录判断的核心问题只有一个：**目标内容拿到了吗？**

打开页面后先尝试获取目标内容。只有当确认**目标内容无法获取**且判断登录能解决时，才告知用户：
> "当前页面在未登录状态下无法获取[具体内容]，请在你的浏览器中登录 [网站名]，完成后告诉我继续。"

#### 任务结束

用 `/close` 关闭自己创建的 tab，必须保留用户原有的 tab 不受影响。

**适用场景**：知乎、雪球、搜狗微信、微博、高校官网

### 2. agent-reach CLI

**核心优势**：15 平台 CLI、零配置、完整支持

**前置检查**：
```bash
agent-reach doctor --json
```

**常用命令**：

```bash
# Exa 网页搜索
mcporter call 'exa.web_search_exa(query: "query", numResults: 5)'

# 通用网页阅读
curl -s "https://r.jina.ai/URL"

# GitHub 搜索
gh search repos "query" --sort stars --limit 10

# YouTube 字幕
yt-dlp --write-sub --skip-download -o "/tmp/%(id)s" "URL"

# B站搜索
bili search "query" --type video -n 5

# Twitter 搜索
twitter search "query" -n 10

# Reddit 搜索
opencli reddit search "query" -f yaml

# 小红书搜索
opencli xiaohongshu search "query" -f yaml

# Facebook/Instagram
opencli facebook search "query" -f yaml
opencli instagram search "query" -f yaml

# LinkedIn
opencli linkedin search "query" -f yaml
```

**详细文档**：
- `references/agent-reach-social.md` — 小红书、Twitter、Reddit、Facebook、Instagram
- `references/agent-reach-search.md` — Exa 搜索
- `references/agent-reach-dev.md` — GitHub CLI
- `references/agent-reach-video.md` — YouTube、B站
- `references/agent-reach-career.md` — LinkedIn

**适用场景**：小红书、Twitter、Reddit、Facebook、Instagram、LinkedIn、GitHub、YouTube、B站

### 3. 轻量级提取（Jina）

**核心优势**：速度快、token省

```bash
# Jina 转 Markdown
curl -s "https://r.jina.ai/URL"

# 使用脚本
node "${CLAUDE_SKILL_DIR}/scripts/lightweight-extract.mjs <url> [options]
```

**选项**：
- `-f, --format <format>`：输出格式（markdown|text|html）
- `-t, --timeout <ms>`：超时时间
- `-c, --check-only`：仅检查 URL 是否适合轻量级提取

**详细文档**：`references/lightweight-extract.md`

**适用场景**：公开博客、文章、文档、PDF

### 4. HAR 录制

**核心优势**：发现隐藏 API、分析网络请求

```bash
# 开始录制
node "${CLAUDE_SKILL_DIR}/scripts/har-recorder.mjs start -t <target-id> -o <output-path>

# 停止录制并保存 HAR 文件
node "${CLAUDE_SKILL_DIR}/scripts/har-recorder.mjs stop -t <target-id> -o <output-path>

# 查看录制状态
node "${CLAUDE_SKILL_DIR}/scripts/har-recorder.mjs status -t <target-id>
```

**适用场景**：发现隐藏 API、调试网络请求、分析页面行为

### 5. 验证码处理

**核心优势**：验证码检测与处理建议

```bash
# 检测页面中的验证码
node "${CLAUDE_SKILL_DIR}/scripts/captcha-handler.mjs detect -t <target-id>

# 提取验证码图片
node "${CLAUDE_SKILL_DIR}/scripts/captcha-handler.mjs extract -t <target-id>

# 获取验证码处理建议
node "${CLAUDE_SKILL_DIR}/scripts/captcha-handler.mjs advice -a <captcha-type>
```

**验证码类型**：reCAPTCHA、hCaptcha、FunCaptcha、Image Captcha、Slider Captcha、GeeTest、Text Captcha

**详细文档**：`references/captcha-patterns.md`

**适用场景**：遇到验证码时

### 6. agent-browser（备用）

**核心优势**：自然语言控制浏览器

```bash
# 打开页面
agent-browser open <url>

# 获取可访问性树
agent-browser snapshot

# 获取文本内容
agent-browser read

# 截图
agent-browser screenshot [path]

# 关闭
agent-browser close
```

**详细文档**：`references/agent-browser.md`

**适用场景**：特殊场景补充，非主要工具

### 7. WebSearch

**核心优势**：信息发现入口

**适用场景**：搜索入口、信息发现

**注意**：可能返回不准确结果，需要验证

### 8. curl

**核心优势**：原始 HTML

**适用场景**：结构化数据、meta标签、JSON-LD

### 9. 视频处理（B站/YouTube）

**重要**：B站和 YouTube 不能直接观看视频内容，需要使用专门的 skills 处理。

**两阶段策略**：

```
阶段1：获取字幕（所有视频）
================================
用户请求视频内容
    ↓
判断平台（B站/YouTube）
    ↓
获取字幕（无需下载视频）
    ├── B站：opencli bilibili subtitle
    └── YouTube：yt-dlp --write-sub
    ↓
保存字幕（多一份信息来源）

阶段2：深度分析（按需）
================================
分析字幕内容，判断是否需要深入
    ├── 需要深入 → 下载视频 + 关键帧分析
    └── 无需深入 → 字幕已足够
    ↓
（可选）下载视频
    ↓
使用 video-frames 截取关键帧
    ↓
结合字幕 + 关键帧，深度解析
    ↓
删除视频文件（只保留信息）
```

**字幕获取命令**：
- B站：`opencli bilibili subtitle <BV号> -f yaml`
- YouTube：`yt-dlp --write-sub --write-auto-sub --sub-lang "en" --skip-download <URL>`

**重要规则**：
- 所有视频都要获取字幕（多一份信息来源）
- 字幕是基础信息，关键帧是深度分析
- 视频文件只是临时载体，获取信息后必须删除
- 只保留字幕、转录文本、关键帧图片

**相关 Skills**：`download-video`、`transcribe-video`、`video-frames`

## 高级功能

### 1. 浏览哲学

**像人一样思考，兼顾高效与适应性的完成任务。**

1. **拿到请求** — 明确目标，定义成功标准
2. **选择起点** — 根据站点路由表选择最优工具
3. **过程校验** — 每一步结果都是证据，及时调整
4. **完成判断** — 对照成功标准，确认完成

### 2. 站点经验积累

操作中积累的特定网站经验，按域名存储在 `references/site-patterns/` 下。

**使用流程**：
1. 确定目标网站后，检查是否有对应站点经验
2. 如有，读取获取先验知识
3. 操作完成后，如有新发现，更新站点经验

**文件格式**：`references/site-patterns/{domain}.md`，包含平台特征、有效模式、已知陷阱。

### 3. 并行调研

任务包含多个独立调研目标时，使用子 Agent 并行执行：

**子 Agent Prompt 写法**：
- 必须写 `必须加载 web-access skill 并遵循指引`
- 描述目标，避免指定步骤
- 避免暗示具体手段的动词

### 4. 信息核实

核实的目标是**一手来源**，而非更多二手报道。

| 信息类型 | 一手来源 |
|----------|---------|
| 政策/法规 | 发布机构官网 |
| 企业公告 | 公司官方新闻页 |
| 学术声明 | 原始论文/机构官网 |
| 工具能力/用法 | 官方文档、源码 |

## 已收录站点经验

| 文件 | 平台 | 核心功能 |
|------|------|---------|
| `zhihu.com.md` | 知乎 | 搜索、问答、用户主页 |
| `twitter.com.md` | Twitter/X | 搜索、推文提取、时间线 |
| `xueqiu.com.md` | 雪球 | 股票行情、搜索、讨论帖 |
| `xiaohongshu.com.md` | 小红书 | 文字内容+agent-reach OpenCLI |
| `weixin.sogou.com.md` | 搜狗微信 | 公众号搜索、文章搜索 |
| `xjtu.edu.cn.md` | 西安交大 | 主站、教务处、研究生院 |

## 常见错误

| 错误 | 正确做法 |
|------|----------|
| 用 WebFetch 访问反爬站点 | 直接用 CDP 或 agent-reach |
| 构造 URL 时裁剪参数 | 保留完整 URL |
| 频繁批量 `/new` 打开页面 | 控制频率，避免触发风控 |
| 未登录就尝试获取受限内容 | 先尝试获取，确认需要登录再通知用户 |
| 关闭用户原有的 tab | 只关闭自己创建的 tab |
| WebSearch 无结果时反复重试 | 立即切换到 CDP 模式 |
| 小红书用 CDP 获取图片 | 用 agent-reach OpenCLI |
| 遇到验证码时放弃 | 使用验证码处理脚本 |

## References 索引

| 文件 | 何时加载 |
|------|---------|
| `references/cdp-api.md` | 需要 CDP API 详细参考 |
| `references/site-patterns/{domain}.md` | 确定目标网站后，读取对应站点经验 |
| `references/lightweight-extract.md` | 需要了解轻量级提取的最佳实践 |
| `references/captcha-patterns.md` | 需要了解验证码模式和处理策略 |
| `references/agent-browser.md` | 需要了解 agent-browser 的详细用法 |
| `references/agent-reach-social.md` | 需要小红书、Twitter、Reddit、Facebook、Instagram CLI |
| `references/agent-reach-search.md` | 需要 Exa 搜索 |
| `references/agent-reach-dev.md` | 需要 GitHub CLI |
| `references/agent-reach-video.md` | 需要 YouTube、B站 CLI |
| `references/agent-reach-career.md` | 需要 LinkedIn |
