# 验证码模式参考文档

## 概述

验证码处理脚本用于检测和处理页面中的验证码，提供处理建议并协助用户完成验证。

## 验证码类型

### 1. reCAPTCHA

**识别特征**：
- Google 提供的验证码服务
- 通常显示"我不是机器人"复选框
- 可能显示图像选择任务

**DOM 特征**：
```html
<iframe src="https://www.google.com/recaptcha/..."></iframe>
<div class="g-recaptcha" data-sitekey="..."></div>
<script src="https://www.google.com/recaptcha/api.js"></script>
```

**处理策略**：
1. 等待用户手动完成验证
2. 检查是否有"我不是机器人"复选框
3. 如果有音频验证码选项，可尝试使用
4. 考虑使用页面交互触发验证

**用户提示**：
> "检测到 reCAPTCHA 验证码，请在浏览器中完成验证，完成后告诉我继续。"

---

### 2. hCaptcha

**识别特征**：
- 隐私友好的验证码替代方案
- 通常显示图像选择任务
- 界面风格与 reCAPTCHA 类似

**DOM 特征**：
```html
<iframe src="https://js.hcaptcha.com/..."></iframe>
<div class="h-captcha" data-sitekey="..."></div>
<script src="https://js.hcaptcha.com/1/api.js"></script>
```

**处理策略**：
1. 等待用户手动完成验证
2. 检查是否有图像选择任务
3. 考虑使用页面交互触发验证

**用户提示**：
> "检测到 hCaptcha 验证码，请在浏览器中完成验证，完成后告诉我继续。"

---

### 3. FunCaptcha

**识别特征**：
- Arkose Labs 提供的验证码服务
- 通常显示图像拼图或旋转任务
- 常见于高安全要求的网站

**DOM 特征**：
```html
<iframe src="https://client-api.arkoselabs.com/..."></iframe>
<div id="FunCaptcha"></div>
```

**处理策略**：
1. 等待用户手动完成验证
2. 检查是否有图像拼图任务
3. 考虑使用页面交互触发验证

**用户提示**：
> "检测到 FunCaptcha 验证码，请在浏览器中完成验证，完成后告诉我继续。"

---

### 4. 图像验证码

**识别特征**：
- 显示扭曲的图像文本
- 需要用户识别并输入
- 通常用于表单提交

**DOM 特征**：
```html
<img src="/captcha.png" alt="验证码">
<input type="text" name="captcha" placeholder="请输入验证码">
```

**处理策略**：
1. 使用截图功能获取验证码图片
2. 尝试使用 OCR 服务识别
3. 如果识别失败，请求用户协助

**用户提示**：
> "检测到图像验证码，请识别并输入验证码。"

---

### 5. 滑块验证码

**识别特征**：
- 需要拖动滑块到正确位置
- 通常显示拼图形状
- 需要精准的鼠标操作

**DOM 特征**：
```html
<div class="slider-captcha">
  <div class="slider-track">
    <div class="slider-thumb"></div>
  </div>
</div>
```

**处理策略**：
1. 模拟鼠标拖动滑块
2. 尝试找到滑块的起始和结束位置
3. 考虑使用页面交互触发验证

**用户提示**：
> "检测到滑块验证码，请手动完成滑块验证。"

---

### 6. GeeTest

**识别特征**：
- 极验提供的验证码服务
- 通常显示滑块或点击任务
- 常见于中国网站

**DOM 特征**：
```html
<div class="geetest_"></div>
<div id="gt_container"></div>
<script src="https://static.geetest.com/gt.js"></script>
```

**处理策略**：
1. 等待用户手动完成验证
2. 检查是否有滑块任务
3. 考虑使用页面交互触发验证

**用户提示**：
> "检测到 GeeTest 验证码，请在浏览器中完成验证，完成后告诉我继续。"

---

### 7. 文本验证码

**识别特征**：
- 需要输入特定文本
- 通常用于表单验证
- 验证码文本可能在页面中

**DOM 特征**：
```html
<input type="text" name="captcha" placeholder="请输入验证码">
<span class="captcha-text">ABCD1234</span>
```

**处理策略**：
1. 使用 OCR 服务识别文本
2. 尝试使用截图功能获取验证码图片
3. 请求用户协助输入

**用户提示**：
> "检测到文本验证码，请识别并输入验证码。"

## 检测方法

### 1. DOM 选择器检测

```javascript
const captchaSelectors = [
  'iframe[src*="recaptcha"]',
  '.g-recaptcha',
  '[data-sitekey]',
  'iframe[src*="hcaptcha"]',
  '.h-captcha',
  'img[src*="captcha"]',
  'input[name*="captcha"]',
];
```

### 2. 脚本 URL 检测

```javascript
const captchaScripts = [
  'recaptcha/api.js',
  'recaptcha/enterprise.js',
  'hcaptcha.com/1/api.js',
  'funcaptcha.com',
  'gt.js',
  'geetest.com',
];
```

### 3. 正则模式检测

```javascript
const captchaPatterns = [
  /recaptcha/i,
  /grecaptcha/i,
  /hcaptcha/i,
  /captcha/i,
  /verify/i,
  /verification/i,
];
```

## 处理流程

```
1. 检测页面中的验证码
   ├── 检测到验证码 → 获取验证码类型
   └── 未检测到 → 继续正常操作
2. 获取处理建议
3. 如果需要用户协助 → 提示用户
4. 等待用户完成验证
5. 继续后续操作
```

## 命令行使用

### 检测验证码

```bash
node "${CLAUDE_SKILL_DIR}/scripts/captcha-handler.mjs detect -t <target-id>
```

**输出示例**：
```json
{
  "success": true,
  "detected": true,
  "captchaTypes": [
    {
      "type": "reCAPTCHA",
      "detected": true,
      "methods": ["selector", "script"],
      "confidence": "high"
    }
  ],
  "pageTitleHasCaptcha": false,
  "urlHasCaptcha": false
}
```

### 提取验证码图片

```bash
node "${CLAUDE_SKILL_DIR}/scripts/captcha-handler.mjs extract -t <target-id>
```

**输出示例**：
```json
{
  "success": true,
  "images": [
    {
      "src": "https://example.com/captcha.png",
      "width": 200,
      "height": 60,
      "alt": "验证码"
    }
  ],
  "inputs": [
    {
      "name": "captcha",
      "id": "captcha-input",
      "placeholder": "请输入验证码"
    }
  ]
}
```

### 获取处理建议

```bash
node "${CLAUDE_SKILL_DIR}/scripts/captcha-handler.mjs advice -a "Image Captcha"
```

**输出示例**：
```json
{
  "success": true,
  "description": "图像验证码",
  "suggestions": [
    "使用截图功能获取验证码图片",
    "尝试使用 OCR 服务识别",
    "如果识别失败，请求用户协助"
  ],
  "userAction": "请识别并输入验证码"
}
```

## 与 browser-act 的集成

### 验证码辅助功能

browser-act 提供验证码辅助功能，当遇到验证码时：
1. 自动检测验证码类型
2. 尝试自动解决（如果可能）
3. 如果无法自动解决，请求用户协助
4. 记录验证码类型和处理策略

### 使用建议

1. **优先使用轻量级提取**：避免触发验证码
2. **使用 CDP 模式**：如果必须与需要验证码的页面交互
3. **用户协助**：当无法自动解决时，请求用户协助
4. **记录经验**：将验证码处理经验保存到站点经验文件

## 故障排除

### 问题：无法检测验证码

**可能原因**：
1. 验证码类型未识别
2. 页面结构复杂
3. 验证码动态加载

**解决方案**：
- 尝试使用截图功能
- 检查页面是否有其他验证码特征
- 使用 CDP 模式

### 问题：验证码无法自动解决

**可能原因**：
1. 验证码类型需要人工识别
2. 验证码图像质量差
3. 验证码有时间限制

**解决方案**：
- 请求用户协助
- 使用 OCR 服务
- 尝试多次识别

### 问题：用户无法完成验证

**可能原因**：
1. 验证码太复杂
2. 用户操作不熟悉
3. 页面加载缓慢

**解决方案**：
- 提供详细的操作指导
- 使用截图展示验证码
- 尝试其他验证方式

## 最佳实践

### 1. 预防验证码

- 使用轻量级提取替代 CDP 模式
- 降低请求频率
- 使用代理 IP

### 2. 处理验证码

- 自动检测验证码类型
- 提供清晰的用户提示
- 记录处理经验

### 3. 用户体验

- 详细的操作指导
- 截图展示验证码
- 提供替代方案
