---
domain: zhihu.com
aliases: [知乎, Zhihu]
updated: 2026-07-10
---

## 平台特征

- **反爬机制**：严格，直接访问（无登录态）返回 403 Forbidden
- **登录要求**：大多数内容需要登录态才能访问
- **内容类型**：问答、专栏文章、想法、视频
- **动态加载**：搜索结果、回答列表使用懒加载

## 有效模式

### 搜索页面
- URL: `https://www.zhihu.com/search?type=content&q={关键词}`
- 选择器: `.SearchResult-Card` 包含搜索结果
- 提取标题: `.ContentItem-title a`
- 提取摘要: `.ContentItem-more` 或 `.RichContent-inner`

### 问题页面
- URL: `https://www.zhihu.com/question/{id}`
- 回答选择器: `.AnswerItem` 或 `.List-item`
- 作者信息: `.AuthorInfo-content a`
- 投票数: `.VoteButton--up`（需要滚动触发懒加载）

### 专栏文章
- URL: `https://zhuanlan.zhihu.com/p/{id}`
- 标题: `.Post-Title`
- 正文: `.Post-RichTextContainer`
- 作者: `.AuthorInfo-head a`

### 用户主页
- URL: `https://www.zhihu.com/people/{user_id}`
- 用户名: `.ProfileHeader-title`
- 简介: `.ProfileHeader-detailItem`
- 关注者数: `.NumberBoard-itemValue`
- 文章列表: `.ContentItem`（在"文章"标签页下）
- 文章标题: `.ContentItem-title a`
- 文章摘要: `.ContentItem-more`

## 已知陷阱

1. **投票数懒加载**（2026-07-10 发现）
   - 投票按钮初始显示为 "N/A" 或不显示
   - 解决方案：先滚动页面（`/scroll?direction=bottom`），再重新提取
   - 限制：即使滚动后，投票数仍可能无法提取（知乎平台限制）

2. **搜索结果混合**（2026-07-10 发现）
   - 搜索结果包含专栏文章、问答、视频等多种类型
   - 高赞问答需要通过具体问题页面获取，搜索结果页主要展示专栏

3. **知乎直答 AI 总结**（2026-07-10 发现）
   - 搜索结果顶部可能有知乎 AI 总结（`"知乎直答"`）
   - 这是有价值的概览信息，值得提取

4. **被折叠回答**（2026-07-10 发现）
   - 知乎会自动折叠低质量或新回答
   - 被折叠的回答需要点击展开按钮才能查看
   - 选择器：`.CollapsedAnswers-button` 或包含"查看全部X个回答"的按钮

## 推荐流程

1. 先用 CDP 打开搜索页面
2. 提取搜索结果中的问题链接
3. 并行打开多个问题页面（使用 `/new`）
4. 每个页面先滚动触发懒加载
5. 提取回答内容、作者、投票数
6. 关闭所有创建的 tab
