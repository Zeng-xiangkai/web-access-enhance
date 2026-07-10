# web-access-enhance

> 一个整合了多个网络访问 Skill 的智能路由层，为 AI Agent 提供统一的网页搜索、内容提取、登录态访问能力。

## 📋 项目简介

**web-access-enhance** 是一个增强版的网络访问 Skill，整合了以下三个优秀项目的核心能力：

| 整合项目 | 作者 | 核心能力 |
|---------|------|---------|
| **web-access** | 一泽Eze | CDP 浏览器、登录态、反爬绕过 |
| **web-skill** | Web Skill Integration | 轻量级提取、HAR 录制、验证码处理 |
| **agent-reach** | Panniantong | 15 平台 CLI、零配置 |

## 🎯 核心功能

### 智能路由

根据目标站点和任务类型，自动选择最优工具：

| 平台 | 首选工具 | 说明 |
|------|---------|------|
| 小红书 | agent-reach | 图片反爬，完整支持 |
| Twitter/X | agent-reach | CLI 更快 |
| Reddit | agent-reach | 需要登录态 |
| Facebook/Instagram | agent-reach | 桌面复用浏览器登录 |
| GitHub | agent-reach (gh CLI) | 零配置 |
| YouTube/B站 | agent-reach + download-video | 视频下载 |
| 雪球/知乎/微博 | CDP 浏览器 | 严格反爬 |
| 公开博客/文章 | 轻量级提取 (Jina) | 速度快、token省 |

### 工具矩阵

| 工具 | 来源 | 适用场景 |
|------|------|---------|
| **CDP 浏览器** | web-access | 需要登录态、反爬严格、交互操作 |
| **agent-reach CLI** | Agent-Reach | 15 平台社交媒体 |
| **轻量级提取** | web-skill | 公开内容、速度快 |
| **HAR 录制** | web-skill | 分析网络请求、发现 API |
| **验证码处理** | web-skill | 验证码检测与处理 |
| **WebSearch** | web-access | 信息发现入口 |

## 📦 依赖

### 必需依赖

| 依赖 | 版本 | 用途 |
|------|------|------|
| **Node.js** | 22+ | CDP 浏览器、脚本运行 |
| **curl** | - | HTTP 请求、轻量级提取 |

### 可选依赖

| 依赖 | 用途 | 安装方式 |
|------|------|---------|
| **agent-reach** | 15 平台 CLI | `pip install agent-reach` |
| **yt-dlp** | YouTube 字幕下载 | `pip install yt-dlp` |
| **gh** | GitHub CLI | `brew install gh` |
| **agent-browser** | 备用浏览器控制 | 单独安装 |

### agent-reach 支持的平台 CLI

| 平台 | CLI 工具 | 用途 |
|------|---------|------|
| 小红书 | opencli xiaohongshu | 搜索、笔记提取 |
| Twitter/X | twitter-cli | 搜索、推文提取 |
| Reddit | rdt-cli / opencli reddit | 搜索、帖子提取 |
| Facebook | opencli facebook | 搜索、内容提取 |
| Instagram | opencli instagram | 搜索、内容提取 |
| LinkedIn | opencli linkedin | 搜索、职位信息 |
| B站 | bili-cli | 搜索、字幕获取 |

## 🚀 快速开始

### 1. 环境检查

```bash
# 检查 Node.js 版本（需要 22+）
node --version

# 检查 agent-reach 是否安装
agent-reach doctor --json
```

### 2. 安装 agent-reach（可选）

```bash
pip install agent-reach
```

### 3. 使用

将此 Skill 复制到项目的 `.claude/skills/` 目录：

```bash
cp -r web-access-enhance /path/to/project/.claude/skills/
```

## 📁 目录结构

```
web-access-enhance/
├── SKILL.md              # Skill 主文件
├── README.md             # 本文档
├── config/               # 配置文件
├── config.env            # 环境配置
├── references/           # 详细文档
│   ├── cdp-api.md       # CDP API 参考
│   ├── agent-reach-*.md # agent-reach 各平台文档
│   ├── site-patterns/   # 站点经验
│   └── ...
└── scripts/              # 工具脚本
    ├── check-deps.mjs   # 依赖检查
    ├── lightweight-extract.mjs  # 轻量级提取
    ├── har-recorder.mjs # HAR 录制
    └── captcha-handler.mjs     # 验证码处理
```

## 📖 使用示例

### 搜索信息

```
用户：帮我搜索一下最近的 AI 新闻
→ 使用 WebSearch → CDP 浏览器深入
```

### 提取小红书内容

```
用户：看看这个小红书帖子 https://www.xiaohongshu.com/...
→ 使用 agent-reach OpenCLI
```

### 获取登录态内容

```
用户：帮我看看雪球上这只股票的讨论
→ 使用 CDP 浏览器（继承登录态）
```

### 下载视频字幕

```
用户：这个 B站视频讲了什么？https://b23.tv/...
→ 使用 agent-reach bili-cli 获取字幕
```

## ⚠️ 注意事项

1. **登录态**：CDP 浏览器会自动继承你日常浏览器的登录态
2. **反爬**：遇到反爬时优先使用 CDP 浏览器或 agent-reach CLI
3. **验证码**：遇到验证码使用验证码处理脚本，不要放弃
4. **视频**：B站/YouTube 需要使用专门的 download-video skill

## 📄 许可证

MIT License

## 🙏 致谢

- [web-access](https://github.com/eze-is/web-access) - 一泽Eze
- [agent-reach](https://github.com/Panniantong/Agent-Reach) - Panniantong
- web-skill - Web Skill Integration
