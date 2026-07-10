---
domain: weixin.sogou.com
aliases: [搜狗微信, Sogou WeChat, 微信公众号搜索]
updated: 2026-07-10
---

## 平台特征

- **网站类型**：微信公众号文章搜索引擎
- **访问限制**：无严格反爬，但频繁请求可能触发验证码
- **内容类型**：公众号文章、公众号账号
- **搜索结果**：包含标题、摘要、公众号名称、发布时间

## 有效模式

### 文章搜索
- URL: `https://weixin.sogou.com/weixin?type=2&query={关键词}`
- type=2 表示搜索文章
- type=1 表示搜索公众号

### 公众号搜索
- URL: `https://weixin.sogou.com/weixin?type=1&query={公众号名称}`

### 搜索结果提取
- 结果列表：`.news-list li` 或 `.txt-box`
- 文章标题：`.txt-box h3 a`
- 公众号名称：`.account` 或 `.s-p a`
- 发布时间：`.s2` 或 `.from`
- 内容摘要：`.txt-info`

## 已知陷阱

1. **公众号搜索结果**（2026-07-10 发现）
   - 搜索"深度学习"等通用词时，可能返回"暂无相关官方认证订阅号"
   - 但文章搜索可以找到相关内容
   - 建议：同时搜索公众号和文章

2. **时间筛选**（2026-07-10 发现）
   - 搜狗微信支持时间筛选，但选项有限
   - 可选：一天内、一周内、一月内、一年内
   - 筛选参数：`&tsn=1`（一天）、`&tsn=2`（一周）、`&tsn=3`（一月）、`&tsn=4`（一年）

3. **分页加载**（2026-07-10 发现）
   - 搜索结果默认显示10条
   - 翻页参数：`&page=2`
   - 最多显示约100页结果

## 推荐流程

1. 使用 WebFetch 或 CDP 访问搜索页面
2. 提取搜索结果列表
3. 如需详细内容，点击链接访问原文
4. 注意控制请求频率，避免触发验证码

## 常用搜索示例

```bash
# 搜索"机器学习"相关文章
curl -s "https://weixin.sogou.com/weixin?type=2&query=机器学习"

# 搜索最近一周的"ChatGPT"文章
curl -s "https://weixin.sogou.com/weixin?type=2&query=ChatGPT&tsn=2"

# 搜索"人民日报"公众号
curl -s "https://weixin.sogou.com/weixin?type=1&query=人民日报"
```
