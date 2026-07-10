---
domain: x.com
aliases: [Twitter, X, 推特]
updated: 2026-07-10
---

## 平台特征

- **网站类型**：社交媒体平台
- **访问限制**：需要登录态才能访问完整内容
- **前端框架**：React SPA，大量使用 data-testid 属性
- **登录要求**：必须登录才能查看时间线和搜索结果

## 工具选择

| 场景 | 推荐工具 | 备选工具 |
|------|----------|----------|
| 搜索推文 | agent-reach (twitter-cli) | CDP 浏览器模式 |
| 查看时间线 | CDP 浏览器模式 | - |
| 提取推文内容 | CDP 浏览器模式 + eval | - |
| 获取用户主页 | CDP 浏览器模式 | - |

**工具选择说明**：
- **twitter-cli**：搜索更快，零配置（需配置 cookies）
- **CDP 浏览器**：登录态自动继承，适合需要交互的场景

**agent-reach twitter-cli 使用**：
```bash
# 搜索推文
twitter search "query" -n 10

# 需要配置 cookies
agent-reach configure twitter-cookies "PASTED_STRING"
```

**详细文档**：`references/agent-reach-social.md`

## 有效模式

### URL 模式

| 场景 | URL |
|------|-----|
| 首页/时间线 | `https://x.com/home` |
| 搜索 | `https://x.com/search?q={关键词}&src=typed_query` |
| 搜索（最新） | `https://x.com/search?q={关键词}&src=typed_query&f=live` |
| 用户主页 | `https://x.com/{username}` |
| 单条推文 | `https://x.com/{username}/status/{tweet_id}` |

### 搜索页面

搜索结果页有 5 个标签页：
- **Top** - 综合排序（默认）
- **Latest** - 最新排序
- **People** - 用户搜索
- **Media** - 媒体内容
- **Lists** - 列表

### 核心选择器

#### 推文容器
```css
article[data-testid="tweet"]
```

#### 推文内部元素

| 选择器 | 说明 |
|--------|------|
| `[data-testid="tweetText"]` | 推文正文 |
| `[data-testid="User-Name"]` | 作者名（含 @ 和认证标记） |
| `[data-testid="Tweet-User-Avatar"]` | 头像 |
| `time` | 发布时间（datetime 属性） |
| `[data-testid="reply"]` | 回复按钮 |
| `[data-testid="retweet"]` | 转推按钮 |
| `[data-testid="like"]` | 点赞按钮 |
| `[data-testid="bookmark"]` | 书签按钮 |
| `[data-testid="tweetPhoto"]` | 图片内容 |
| `[data-testid="videoPlayer"]` | 视频播放器 |
| `[data-testid="icon-verified"]` | 认证徽章 |

#### 导航元素

| 选择器 | 功能 |
|--------|------|
| `AppTabBar_Home_Link` | 首页 |
| `AppTabBar_Explore_Link` | 探索 |
| `AppTabBar_Notifications_Link` | 通知 |
| `AppTabBar_Profile_Link` | 个人主页 |
| `SideNav_NewTweet_Button` | 发推按钮 |

#### 搜索元素

| 选择器 | 功能 |
|--------|------|
| `SearchBox_Search_Input` | 搜索输入框 |
| `searchFiltersAdvancedSearch` | 高级搜索筛选 |

## 提取推文数据的 eval 示例

```javascript
(() => {
  const tweets = document.querySelectorAll('article[data-testid="tweet"]');
  return Array.from(tweets).map(tweet => ({
    text: tweet.querySelector('[data-testid="tweetText"]')?.innerText,
    author: tweet.querySelector('[data-testid="User-Name"]')?.innerText,
    time: tweet.querySelector('time')?.getAttribute('datetime'),
    hasPhoto: !!tweet.querySelector('[data-testid="tweetPhoto"]'),
    hasVideo: !!tweet.querySelector('[data-testid="videoPlayer"]'),
    isVerified: !!tweet.querySelector('[data-testid="icon-verified"]'),
    replyCount: tweet.querySelector('[data-testid="reply"] [data-testid="app-text-transition-container"]')?.innerText,
    retweetCount: tweet.querySelector('[data-testid="retweet"] [data-testid="app-text-transition-container"]')?.innerText,
    likeCount: tweet.querySelector('[data-testid="like"] [data-testid="app-text-transition-container"]')?.innerText,
  }));
})()
```

## 已知陷阱

1. **搜索框键盘事件**（2026-07-10 发现）
   - 搜索框的键盘事件（dispatchEvent Enter）不会触发导航
   - 解决方案：直接使用 URL 导航到搜索页面

2. **推文 ID 格式**（2026-07-10 发现）
   - 推文 ID 在 URL 和 aria-labelledby 中使用随机前缀 + 哈希格式
   - 如：`id__pw52me02jf`

3. **Premium 推广**（2026-07-10 发现）
   - 页面底部有 "Subscribe to Premium" 提示
   - 不影响内容浏览

4. **登录态要求**（2026-07-10 发现）
   - 必须登录才能访问完整内容
   - 使用 CDP 模式可自动继承浏览器登录态

## 推荐流程

1. 使用 CDP 模式打开 Twitter
2. 如需搜索，直接导航到搜索 URL（`/search?q=xxx`）
3. 使用 eval 提取推文数据
4. 如需更多内容，使用滚动加载
5. 关闭创建的 tab
