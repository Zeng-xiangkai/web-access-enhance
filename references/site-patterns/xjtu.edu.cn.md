---
domain: xjtu.edu.cn
aliases: [西安交通大学, 西安交大, XJTU, Xi'an Jiaotong University]
updated: 2026-07-10
---

## 平台特征

- **网站类型**：高校官网，静态+动态内容混合
- **访问限制**：无反爬机制，可直接访问
- **内容结构**：多层级导航，子站点众多
- **主要子站点**：
  - 主站: www.xjtu.edu.cn
  - 教务处: jwc.xjtu.edu.cn
  - 研究生院: gs.xjtu.edu.cn
  - 就业信息网: job.xjtu.edu.cn
  - 图书馆: lib.xjtu.edu.cn

## 有效模式

### 主站首页
- URL: `https://www.xjtu.edu.cn`
- 导航菜单: `.nav-item` 或 `.menu-item`
- 新闻通知: `.news-list` 或 `.notice-list`
- 通知标题: `.news-title a` 或 `.notice-title a`

### 学校简介
- URL: `https://www.xjtu.edu.cn/xjjg/xkjj.htm`（交大概况 -> 交大简介）
- 正文内容: `.content` 或 `.article-content`
- 学校领导: `https://www.xjtu.edu.cn/xjjg/xxld.htm`

### 教务处
- URL: `https://jwc.xjtu.edu.cn/index.htm`
- 页面特点：JavaScript 动态渲染，需要浏览器环境
- 通知公告列表：页面中部的表格形式
- 通知标题：链接格式 `https://jwc.xjtu.edu.cn/info/{category}/{id}.htm`
- 通知分类：质量控制、教材建设、教改项目、考试安排、课程建设、实践教学、培养方案、专业辅修
- 新闻动态：页面下方的新闻列表

### 研究生院
- URL: `https://gs.xjtu.edu.cn`
- 招生信息网: `https://yz.xjtu.edu.cn`
- 主要内容：硕士/博士招生、推免、夏令营、港澳台招生
- 联系方式：研招办电话 (029)82668329、邮箱 yzb@xjtu.edu.cn
- 招生学院：共29个学院/部/中心，含电信学部下设7个学院

## 已知陷阱

1. **多站点结构**（2026-07-10 发现）
   - 西安交大由多个子站点组成，每个站点结构可能不同
   - 需要根据具体需求选择正确的子站点

2. **动态加载内容**（2026-07-10 发现）
   - 部分页面的通知列表使用动态加载
   - 需要等待页面完全加载后再提取

3. **PDF 文档链接**（2026-07-10 发现）
   - 许多通知以 PDF 形式发布
   - 需要识别并处理 PDF 链接

## 推荐流程

1. 根据需求确定目标子站点
2. 使用 WebFetch 或 CDP 访问页面
3. 提取通知列表或具体内容
4. 如需详细内容，访问具体通知页面
5. 如遇 PDF 链接，记录链接供用户下载

## 常用选择器

```javascript
// 通知列表
const notices = document.querySelectorAll('.news-list li, .notice-list li');

// 通知标题
const titles = document.querySelectorAll('.news-title a, .notice-title a');

// 发布时间
const dates = document.querySelectorAll('.news-date, .publish-time');

// 正文内容
const content = document.querySelector('.content, .article-content');
```
