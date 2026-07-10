# agent-browser 参考文档

## 概述

agent-browser 是 Vercel 官方提供的浏览器自动化 CLI 工具，使用 Rust 编写，速度快、资源占用低。专为 AI Agent 设计，支持自然语言控制浏览器。

**GitHub**：https://github.com/vercel-labs/agent-browser
**版本**：0.27.0+
**License**：Apache-2.0

## 安装

### npm 安装（推荐）

```bash
npm install -g agent-browser
agent-browser install  # 首次运行需要下载 Chrome
```

### Homebrew 安装（macOS）

```bash
brew install agent-browser
agent-browser install
```

### Cargo 安装（Rust）

```bash
cargo install agent-browser
agent-browser install
```

### 从源码安装

需要 Node.js 24+、pnpm 11+ 和 Rust。

```bash
git clone https://github.com/vercel-labs/agent-browser
cd agent-browser
pnpm install
pnpm build
pnpm build:native   # 需要 Rust (https://rustup.rs)
pnpm link --global  # 全局可用
agent-browser install
```

## 更新

```bash
agent-browser upgrade
```

自动检测安装方式（npm、Homebrew 或 Cargo）并运行相应的更新命令。

## 核心命令

### 页面导航

```bash
agent-browser open                    # 启动浏览器（不导航）
agent-browser open <url>              # 启动并导航到 URL
agent-browser close                   # 关闭浏览器
agent-browser close --all             # 关闭所有活动会话
```

### 内容提取

```bash
agent-browser read [url]              # 获取页面文本内容
agent-browser snapshot                # 获取可访问性树（带 refs）
agent-browser get text <ref>          # 获取指定元素文本
agent-browser get attribute <ref> <attr>  # 获取元素属性
```

### 交互操作

```bash
agent-browser click <ref>             # 点击元素
agent-browser dblclick <ref>          # 双击元素
agent-browser focus <ref>             # 聚焦元素
agent-browser type <ref> <text>       # 输入文本
agent-browser fill <ref> <text>       # 清空并填充
agent-browser press <key>             # 按键（Enter、Tab、Control+a）
agent-browser keyboard type <text>    # 使用真实按键输入（无选择器）
agent-browser keyboard inserttext <text>  # 插入文本（无按键事件）
agent-browser keydown <key>           # 按住键
agent-browser keyup <key>             # 释放键
agent-browser hover <ref>             # 悬停元素
agent-browser select <ref> <value>    # 选择下拉框选项
agent-browser check <ref>             # 勾选复选框
agent-browser uncheck <ref>           # 取消勾选复选框
agent-browser scroll <dir> [px]       # 滚动（up/down/left/right）
agent-browser scrollintoview <ref>    # 滚动元素到视图
agent-browser drag <src> <tgt>        # 拖放
agent-browser upload <ref> <files>    # 上传文件
```

### 截图和导出

```bash
agent-browser screenshot [path]       # 截图（保存到临时目录）
agent-browser screenshot --full       # 全页面截图
agent-browser screenshot --annotate  # 带编号标注的截图
agent-browser screenshot --screenshot-dir ./shots  # 保存到自定义目录
agent-browser screenshot --screenshot-format jpeg --screenshot-quality 80
agent-browser pdf <path>              # 导出 PDF
```

### JavaScript 执行

```bash
agent-browser eval <js>               # 执行 JavaScript
agent-browser eval -b <base64-js>     # 执行 base64 编码的 JavaScript
agent-browser eval --stdin            # 从 stdin 读取 JavaScript
```

### 连接和流

```bash
agent-browser connect <port>          # 通过 CDP 连接到浏览器
agent-browser stream enable [--port <port>]  # 启动运行时 WebSocket 流
agent-browser stream status           # 显示运行时流状态
agent-browser stream disable          # 停止运行时流
```

### 自然语言控制

```bash
agent-browser chat "<instruction>"    # 单次指令模式
agent-browser chat                    # 交互式 REPL 模式
```

## 使用示例

### 基本用法

```bash
# 打开页面
agent-browser open example.com

# 获取可访问性树
agent-browser snapshot

# 点击元素（使用 ref）
agent-browser click @e2

# 填充输入框
agent-browser fill @e3 "test@example.com"

# 获取文本
agent-browser get text @e1

# 截图
agent-browser screenshot page.png

# 关闭
agent-browser close
```

### 传统选择器（也支持）

```bash
agent-browser click "#submit"
agent-browser fill "#email" "test@example.com"
agent-browser find role button click --name "Submit"
```

### 自然语言控制

```bash
# 单次指令
agent-browser chat "打开百度并搜索'agent-browser'"

# 交互式模式
agent-browser chat
> 打开百度
> 搜索 "agent-browser"
> 获取搜索结果
```

## 与 web-skill 的集成

### 使用场景

1. **快速内容提取**：比 CDP 模式更快
2. **可访问性树**：AI 友好的页面结构
3. **自然语言控制**：无需编写选择器
4. **截图和导出**：快速获取页面快照

### 集成策略

```bash
# 1. 优先使用轻量级提取
if lightweight-extract is suitable; then
  use lightweight-extract

# 2. 如果需要交互或可访问性树，使用 agent-browser
elif needs interaction or accessibility tree; then
  agent-browser open <url>
  agent-browser snapshot
  # ...

# 3. 如果需要登录态或复杂交互，使用 CDP
elif needs login or complex interaction; then
  use CDP mode
fi
```

### 示例：使用 agent-browser 获取页面内容

```bash
# 打开页面
agent-browser open https://example.com

# 获取可访问性树
agent-browser snapshot

# 获取页面文本
agent-browser read

# 截图
agent-browser screenshot /tmp/example.png

# 关闭
agent-browser close
```

### 示例：使用 agent-browser 进行交互

```bash
# 打开页面
agent-browser open https://www.baidu.com

# 填充搜索框
agent-browser fill @e3 "agent-browser"

# 点击搜索按钮
agent-browser click @e4

# 等待页面加载
agent-browser wait

# 获取搜索结果
agent-browser snapshot

# 关闭
agent-browser close
```

## Skills 系统

agent-browser 内置了 Skills 系统，提供预定义的工作流：

```bash
# 列出可用 skills
agent-browser skills list

# 获取核心使用指南
agent-browser skills get core

# 获取完整命令参考
agent-browser skills get core --full

# 获取特定 skill
agent-browser skills get <name>
```

### 可用 Skills

- **core**：核心使用指南
- **electron**：Electron 应用自动化
- **slack**：Slack 工作区自动化
- **vercel-sandbox**：Vercel Sandbox 云浏览器
- **agentcore**：AWS Bedrock 云浏览器

## 错误处理

### 常见错误

1. **Chrome 未安装**
   ```
   Error: Chrome not found
   ```
   解决：运行 `agent-browser install`

2. **连接失败**
   ```
   Error: Connection refused
   ```
   解决：检查 Chrome 是否正在运行，或尝试 `agent-browser close` 后重新打开

3. **元素未找到**
   ```
   Error: Element not found
   ```
   解决：使用 `agent-browser snapshot` 获取最新的可访问性树，检查 ref 是否正确

### 调试技巧

```bash
# 使用 --verbose 获取详细输出
agent-browser open <url> --verbose

# 使用 --debug 获取调试信息
agent-browser open <url> --debug

# 截图查看当前状态
agent-browser screenshot /tmp/debug.png
```

## 最佳实践

### 1. 使用 refs 而非选择器

```bash
# 推荐：使用 ref
agent-browser click @e2

# 也可以：使用选择器
agent-browser click "#submit"
```

refs 来自 `agent-browser snapshot`，更稳定。

### 2. 先获取可访问性树

```bash
# 先获取树
agent-browser snapshot

# 再使用 ref 操作
agent-browser click @e2
```

### 3. 使用自然语言简化复杂操作

```bash
# 复杂操作
agent-browser chat "在百度搜索'agent-browser'并获取第一个结果的标题"
```

### 4. 结合 CDP 模式

当需要登录态时，降级到 CDP 模式：

```bash
# 检查是否需要登录
if needs_login; then
  # 使用 CDP 模式
  curl -s -X POST --data-raw '<url>' http://localhost:3456/new
else
  # 使用 agent-browser
  agent-browser open <url>
fi
```

## 性能对比

| 操作 | agent-browser | CDP 模式 |
|------|---------------|----------|
| 启动时间 | ~100ms | ~500ms |
| 页面加载 | 快 | 中 |
| 内存占用 | 低 | 中 |
| CPU 占用 | 低 | 中 |

## 与 browser-act 的区别

| 特性 | agent-browser | browser-act |
|------|---------------|-------------|
| 语言 | Rust | Python |
| 速度 | 快 | 中 |
| 平台支持 | 全平台 | 仅 ARM64 Mac |
| 自然语言 | 支持 | 不支持 |
| HAR 录制 | 不支持 | 支持 |
| 隐身模式 | 不支持 | 支持 |

## 故障排除

### 问题：安装失败

**可能原因**：
1. 网络问题
2. 权限问题
3. Node.js 版本过低

**解决方案**：
```bash
# 使用国内镜像
npm install -g agent-browser --registry=https://registry.npmmirror.com

# 使用 sudo（如果需要）
sudo npm install -g agent-browser

# 检查 Node.js 版本
node -v  # 需要 22+
```

### 问题：Chrome 下载失败

**可能原因**：
1. 网络问题
2. 磁盘空间不足

**解决方案**：
```bash
# 使用代理
export HTTP_PROXY=http://proxy:port
export HTTPS_PROXY=http://proxy:port
agent-browser install

# 清理缓存
rm -rf ~/.cache/agent-browser
agent-browser install
```

### 问题：运行时错误

**可能原因**：
1. Chrome 版本不兼容
2. 系统依赖缺失

**解决方案**：
```bash
# 更新 Chrome
agent-browser install

# Linux 安装依赖
agent-browser install --with-deps
```
