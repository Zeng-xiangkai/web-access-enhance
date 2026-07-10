---
domain: xueqiu.com
aliases: [雪球, Xueqiu, 雪球财经]
updated: 2026-07-10
---

## 平台特征

- **网站类型**：股票投资社交平台
- **访问限制**：行情数据无需登录，发帖/加自选需要登录
- **前端框架**：Vue.js SPA
- **数据类型**：股票行情、讨论帖、用户观点

## 工具选择

| 场景 | 推荐工具 |
|------|----------|
| 查询股票行情 | CDP 浏览器模式（URL导航） |
| 搜索股票 | CDP 浏览器模式（URL导航） |
| 浏览讨论帖 | CDP 浏览器模式 |
| 发帖/加自选 | CDP 浏览器模式（需登录） |

**重要**：雪球行情数据无需登录即可获取，使用 URL 导航方式最可靠。

## 有效模式

### URL 模式

| 场景 | URL |
|------|-----|
| 首页 | `https://xueqiu.com` |
| 搜索 | `https://xueqiu.com/k?q={关键词}` |
| 股票详情 | `https://xueqiu.com/S/{股票代码}` |
| 用户主页 | `https://xueqiu.com/u/{user_id}` |

**股票代码格式**：
- 上海：`SH600519`（贵州茅台）
- 深圳：`SZ000858`（五粮液）
- 港股：`HK00700`（腾讯）
- 美股：`AAPL`（苹果）

### 搜索页面

搜索结果包含：
- 股票卡片（实时价格、涨跌幅）
- AI 摘要（热门、都在问）
- 讨论列表

标签页筛选：综合 | 讨论 | 股票 | 组合 | 用户

### 核心选择器

#### 搜索结果页 (`/k?q=xxx`)

| 选择器 | 用途 |
|--------|------|
| `.search__tabs__border` | 标签页容器 |
| `.search__stock__bd` | 股票信息卡片 |
| `.search__stock__bd .name strong` | 股票名称 |
| `.search__stock__bd__code` | 股票代码 |
| `.search__stock__ai__table` | AI摘要表格 |
| `article.timeline__item` | 讨论帖 |
| `.timeline__item__main` | 帖子正文 |

#### 股票详情页 (`/S/SHxxxxxx`)

| 选择器 | 用途 |
|--------|------|
| `.stock-price.stock-fall` / `.stock-price.stock-rise` | 价格+涨跌 |
| `[class*=stock-current]` | 当前价格 |
| `[class*=stock-change]` | 涨跌额+涨跌幅 |
| `.stock-info` | 股票信息面板 |
| `article.timeline__item` | 讨论帖 |
| `.follow__control` | 加自选按钮 |

#### 搜索框

| 选择器 | 用途 |
|--------|------|
| `input[name=q]` | 通用搜索框 |
| `input[placeholder="搜索股票名称/代码/拼音"]` | 股票搜索框 |

## 可获取的行情数据

股票详情页可获取的完整数据：

| 数据项 | 说明 |
|--------|------|
| 当前价 | 实时价格 |
| 涨跌额/涨跌幅 | 日内变动 |
| 最高/最低 | 当日最高最低 |
| 今开/昨收 | 开盘价/收盘价 |
| 涨停/跌停 | 涨跌停价格 |
| 成交量/成交额 | 交易数据 |
| 市盈率(动/TTM/静) | 估值指标 |
| 市净率 | 估值指标 |
| 每股收益 | 盈利指标 |
| 股息/股息率 | 分红指标 |
| 总股本/总市值 | 规模指标 |
| 流通股/流通值 | 流通数据 |
| 52周最高/最低 | 历史价格 |
| 每股净资产 | 净资产 |
| 振幅/换手 | 交易活跃度 |

## 已知陷阱

1. **搜索下拉框问题**（2026-07-10 发现）
   - 搜索下拉框 DOM 存在但高度为 0
   - `.click()` 不触发跳转
   - 解决方案：直接导航到搜索 URL（`/k?q=xxx`）

2. **SPA 路由**（2026-07-10 发现）
   - 页面切换使用 Vue Router
   - 部分导航需要等待 SPA 渲染完成

3. **价格 class 动态变化**（2026-07-10 发现）
   - 价格元素的 class 会在 `.stock-fall` 和 `.stock-rise` 之间切换
   - 选择器需兼容两种状态

4. **实时数据更新**（2026-07-10 发现）
   - 交易时间内数据实时更新
   - 提取数据时注意时间戳

## 提取股票行情的 eval 示例

```javascript
(() => {
  const price = document.querySelector('[class*=stock-current]');
  const change = document.querySelector('[class*=stock-change]');
  const stockInfo = document.querySelector('.stock-info');
  
  return {
    price: price?.innerText,
    change: change?.innerText,
    info: stockInfo?.innerText,
  };
})()
```

## 推荐流程

1. 使用 CDP 模式打开雪球
2. 如需查询股票，直接导航到搜索 URL（`/k?q=股票名`）
3. 从搜索结果点击进入股票详情页
4. 使用 eval 提取行情数据
5. 如需讨论帖，滚动加载更多
6. 关闭创建的 tab
