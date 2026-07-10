---
domain: xiaohongshu.com
aliases: [小红书, XHS, RedNote, XiaoHongShu]
updated: 2026-07-10
---

## 平台特征

- Vue 3 应用，使用 SSR 渲染
- 反爬机制严格，检测行为模式而非技术手段
- 评论区使用虚拟列表（Virtual List），监听 WheelEvent 而非 scroll 事件
- 数据存储在 `window.__INITIAL_STATE__` 中
- **文字内容无需登录**（2026-07-10 测试：未登录可查看搜索结果文字）
- **图片有反爬检测**（2026-07-10 测试：图片显示为空白占位符）

## 工具选择

| 场景 | 推荐工具 |
|------|----------|
| 搜索笔记（文字） | CDP 浏览器模式 ✅ |
| 提取标题/作者/点赞 | CDP 浏览器模式 ✅ |
| 获取图片内容 | ⚠️ 需要 CloakBrowser 或 agent-reach |
| 完整功能（登录态） | CloakBrowser |

**重要发现**（2026-07-10 测试）：
- CDP 模式可正常访问小红书页面
- 未登录状态下可查看搜索结果（文字内容）
- 图片显示为空白占位符（反爬检测）
- 滚动加载可能有问题

## 浏览器配置（重要）

### 使用 CloakBrowser，不是 Chrome

小红书对自动化浏览器检测严格，必须使用 CloakBrowser：

```bash
# 启动命令（必须带 --user-data-dir 保留登录态）
/Users/cengxiangkai/.cloakbrowser/chromium-145.0.7632.109.2/Chromium.app/Contents/MacOS/Chromium \
  --remote-debugging-port=9222 \
  --user-data-dir="$HOME/.cloakbrowser/user-data" \
  --no-first-run &
```

### 登录态管理

- **必须使用固定用户数据目录**：`~/.cloakbrowser/user-data`
- Cookie 保存在 `~/.cloakbrowser/user-data/Default/Cookies`
- 不要每次启动新实例，否则登录态丢失
- 登录后会保存 `web_session`、`id_token` 等关键 cookie

## 有效模式

### 搜索功能
搜索 URL：`https://www.xiaohongshu.com/search_result?keyword=关键词`

搜索结果选择器：
```javascript
const notes = document.querySelectorAll("[class*=\"note-item\"], .search-result-item");
```

### 滚动加载（关键）
```javascript
// ❌ 错误：不会触发懒加载
window.scrollBy(0, 500);

// ✅ 正确：使用 WheelEvent
const container = document.querySelector('.note-scroller')
    || document.querySelector('.comments-container')
    || document.documentElement;

const wheelEvent = new WheelEvent('wheel', {
    deltaY: 300,
    deltaMode: 0,
    bubbles: true,
    cancelable: true,
    view: window
});
container.dispatchEvent(wheelEvent);
```

### 延迟策略
- 反应时间（点击前）：300-800ms 随机
- 悬停时间：100-300ms 随机
- 阅读时间（点击后）：500-1200ms 随机
- 滚动间隔：600ms + 0-300ms 随机抖动

### 数据提取
```javascript
// 优先使用 __INITIAL_STATE__ 而非 DOM 解析
const state = window.__INITIAL_STATE__;
if (state) {
    const noteData = state.note;
    const searchData = state.search;
}
```

## 已知陷阱

1. **必须用 CloakBrowser**：Chrome 会被检测为自动化浏览器
2. **必须带 --user-data-dir**：否则登录态丢失，每次都要重新登录
3. **scrollBy 无效**：评论区用虚拟列表，必须用 WheelEvent
4. **固定延迟被检测**：sleep(2) 这种固定间隔是机器人特征
5. **鼠标瞬移被检测**：点击前必须悬停，移动要平滑
6. **搜索需要登录态**：未登录状态下搜索结果无法提取，会显示登录弹窗
7. **DOM 选择器脆弱**：前端重构会导致选择器失效，优先用 __INITIAL_STATE__

## agent-reach OpenCLI 使用方法（推荐）

agent-reach 的 OpenCLI 后端可以完整支持小红书，包括图片下载（2026-07-10 测试确认）。

### 前置条件

1. agent-reach 已安装（v1.5.0+）
2. 首次使用需登录：`opencli xiaohongshu login`

### 搜索笔记

```bash
opencli xiaohongshu search "关键词" -f yaml
```

返回：排名、标题、作者、点赞数、URL（含 xsec_token）

### 获取笔记详情

```bash
opencli xiaohongshu note "<完整URL>" -f yaml
```

**注意**：必须使用包含 xsec_token 的完整 URL

返回：标题、作者、正文、点赞/收藏/评论数、标签

### 获取评论

```bash
opencli xiaohongshu comments "<完整URL>" -f yaml
```

### 下载图片/视频

```bash
opencli xiaohongshu download "<完整URL>" --output /tmp/xhs-download -f yaml
```

### 其他功能

| 功能 | 命令 |
|------|------|
| 首页推荐 | `opencli xiaohongshu feed` |
| 用户主页 | `opencli xiaohongshu user <id>` |
| 收藏列表 | `opencli xiaohongshu saved` |
| AI问答 | `opencli xiaohongshu ask <query>` |

## 推荐工具选择

| 场景 | 推荐工具 |
|------|----------|
| 搜索笔记 | agent-reach OpenCLI ✅ |
| 获取笔记详情 | agent-reach OpenCLI ✅ |
| 下载图片 | agent-reach OpenCLI ✅ |
| 仅需文字内容 | web-access CDP 可用 |

## 参考来源

- 知乎文章：https://zhuanlan.zhihu.com/p/2001304209748928427
- agent-reach 测试：2026-07-10 实测确认 OpenCLI 完整支持
