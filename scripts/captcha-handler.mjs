#!/usr/bin/env node

/**
 * 验证码处理脚本
 * 实现验证码检测和辅助处理功能
 * 当遇到验证码时，提示用户协助完成
 */

import { parseArgs } from 'node:util';

const PROXY_BASE_URL = 'http://localhost:3456';

/**
 * 常见验证码类型
 */
const CAPTCHA_TYPES = {
  RECAPTCHA: 'reCAPTCHA',
  HCAPTCHA: 'hCaptcha',
  FUNCAPTCHA: 'FunCaptcha',
  IMAGE_CAPTCHA: 'Image Captcha',
  SLIDER_CAPTCHA: 'Slider Captcha',
  GEETEST: 'GeeTest',
  TEXT_CAPTCHA: 'Text Captcha',
};

/**
 * 检测页面中的验证码
 * @param {string} targetId - 目标 tab ID
 * @returns {Promise<object>} 检测结果
 */
async function detectCaptcha(targetId) {
  try {
    const response = await fetch(`${PROXY_BASE_URL}/eval?target=${targetId}`, {
      method: 'POST',
      body: `
        const captchaIndicators = {
          // reCAPTCHA 检测
          recaptcha: {
            selector: 'iframe[src*="recaptcha"], .g-recaptcha, [data-sitekey]',
            scripts: ['recaptcha/api.js', 'recaptcha/enterprise.js'],
            patterns: [/recaptcha/i, /grecaptcha/i],
          },
          // hCaptcha 检测
          hcaptcha: {
            selector: 'iframe[src*="hcaptcha"], .h-captcha, [data-hcaptcha-widget-id]',
            scripts: ['hcaptcha.com/1/api.js'],
            patterns: [/hcaptcha/i, /h-captcha/i],
          },
          // FunCaptcha 检测
          funcaptcha: {
            selector: 'iframe[src*="funcaptcha"], #FunCaptcha',
            scripts: ['funcaptcha.com'],
            patterns: [/funcaptcha/i, /Arkose/i],
          },
          // 验证码图片检测
          imageCaptcha: {
            selector: 'img[src*="captcha"], img[src*="verify"], img[alt*="captcha"], img[alt*="verification"]',
            patterns: [/captcha/i, /verify/i, /verification/i],
          },
          // 滑块验证码检测
          sliderCaptcha: {
            selector: '.slider-captcha, .slide-verify, [class*="captcha-slider"]',
            patterns: [/slider.*captcha/i, /slide.*verify/i],
          },
          // GeeTest 检测
          geetest: {
            selector: '.geetest_*, #gt_container, [class*="geetest"]',
            scripts: ['gt.js', 'geetest.com'],
            patterns: [/geetest/i],
          },
          // 文本验证码检测
          textCaptcha: {
            selector: 'input[name*="captcha"], input[name*="verify"], input[placeholder*="captcha"]',
            patterns: [/please.*enter.*captcha/i, /请输入.*验证码/i],
          },
        };

        const results = [];
        const html = document.documentElement.outerHTML;
        const scripts = Array.from(document.querySelectorAll('script[src]')).map(s => s.src);

        // 检测各种验证码类型
        for (const [type, config] of Object.entries(captchaIndicators)) {
          // DOM 选择器检测
          if (config.selector) {
            const elements = document.querySelectorAll(config.selector);
            if (elements.length > 0) {
              results.push({
                type,
                method: 'selector',
                confidence: 'high',
                elements: Array.from(elements).map(el => ({
                  tag: el.tagName,
                  id: el.id,
                  classes: el.className,
                  src: el.src || el.getAttribute('src'),
                })),
              });
            }
          }

          // 脚本 URL 检测
          if (config.scripts) {
            const matchedScripts = scripts.filter(s =>
              config.scripts.some(pattern => s.includes(pattern))
            );
            if (matchedScripts.length > 0) {
              results.push({
                type,
                method: 'script',
                confidence: 'high',
                scripts: matchedScripts,
              });
            }
          }

          // 正则模式检测
          if (config.patterns) {
            const matchedPatterns = config.patterns.filter(p => p.test(html));
            if (matchedPatterns.length > 0) {
              results.push({
                type,
                method: 'pattern',
                confidence: 'medium',
                patterns: matchedPatterns.map(p => p.source),
              });
            }
          }
        }

        // 去重并合并结果
        const uniqueTypes = [...new Set(results.map(r => r.type))];
        const dedupedResults = uniqueTypes.map(type => {
          const typeResults = results.filter(r => r.type === type);
          return {
            type,
            detected: true,
            methods: typeResults.map(r => r.method),
            confidence: typeResults.some(r => r.confidence === 'high') ? 'high' : 'medium',
            details: typeResults,
          };
        });

        // 页面标题和 URL 中的验证码提示
        const titleHasCaptcha = /captcha|verify|verification/i.test(document.title);
        const urlHasCaptcha = /captcha|verify|verification/i.test(window.location.href);

        JSON.stringify({
          detected: dedupedResults.length > 0,
          captchaTypes: dedupedResults,
          pageTitleHasCaptcha: titleHasCaptcha,
          urlHasCaptcha,
          pageUrl: window.location.href,
          pageTitle: document.title,
        })
      `,
    });

    const result = JSON.parse(await response.json());
    return {
      success: true,
      targetId,
      ...result,
    };
  } catch (error) {
    return {
      success: false,
      targetId,
      error: error.message,
    };
  }
}

/**
 * 提取验证码图片（用于视觉识别）
 * @param {string} targetId - 目标 tab ID
 * @returns {Promise<object>} 提取结果
 */
async function extractCaptchaImage(targetId) {
  try {
    const response = await fetch(`${PROXY_BASE_URL}/eval?target=${targetId}`, {
      method: 'POST',
      body: `
        // 查找验证码图片
        const captchaSelectors = [
          'img[src*="captcha"]',
          'img[src*="verify"]',
          'img[alt*="captcha"]',
          'img[alt*="verification"]',
          'img[src*="data:image"]', // Base64 编码的验证码
          '.captcha img',
          '.verify img',
          '[class*="captcha"] img',
        ];

        const images = [];
        for (const selector of captchaSelectors) {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            if (el.src && el.offsetWidth > 50 && el.offsetHeight > 50) {
              images.push({
                src: el.src,
                width: el.offsetWidth,
                height: el.offsetHeight,
                alt: el.alt,
                selector,
              });
            }
          });
        }

        // 查找验证码输入框
        const inputSelectors = [
          'input[name*="captcha"]',
          'input[name*="verify"]',
          'input[placeholder*="captcha"]',
          'input[placeholder*="验证码"]',
          'input[id*="captcha"]',
        ];

        const inputs = [];
        inputSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          elements.forEach(el => {
            inputs.push({
              name: el.name,
              id: el.id,
              placeholder: el.placeholder,
              type: el.type,
              selector,
            });
          });
        });

        JSON.stringify({
          images,
          inputs,
          totalImages: images.length,
          totalInputs: inputs.length,
        })
      `,
    });

    const result = JSON.parse(await response.json());
    return {
      success: true,
      targetId,
      ...result,
    };
  } catch (error) {
    return {
      success: false,
      targetId,
      error: error.message,
    };
  }
}

/**
 * 获取验证码处理建议
 * @param {string} captchaType - 验证码类型
 * @returns {object} 处理建议
 */
function getCaptchaHandlingAdvice(captchaType) {
  const advice = {
    [CAPTCHA_TYPES.RECAPTCHA]: {
      description: 'Google reCAPTCHA 验证码',
      suggestions: [
        '等待用户手动完成验证',
        '检查是否有"我不是机器人"复选框',
        '如果页面有音频验证码选项，可尝试使用',
        '考虑使用页面交互触发验证',
      ],
      userAction: '请在浏览器中完成 reCAPTCHA 验证，完成后点击"验证成功"按钮',
    },
    [CAPTCHA_TYPES.HCAPTCHA]: {
      description: 'hCaptcha 验证码',
      suggestions: [
        '等待用户手动完成验证',
        '检查是否有图像选择任务',
        '考虑使用页面交互触发验证',
      ],
      userAction: '请在浏览器中完成 hCaptcha 验证，完成后点击"验证成功"按钮',
    },
    [CAPTCHA_TYPES.IMAGE_CAPTCHA]: {
      description: '图像验证码',
      suggestions: [
        '使用截图功能获取验证码图片',
        '尝试使用 OCR 服务识别',
        '如果识别失败，请求用户协助',
      ],
      userAction: '请识别并输入验证码',
    },
    [CAPTCHA_TYPES.SLIDER_CAPTCHA]: {
      description: '滑块验证码',
      suggestions: [
        '模拟鼠标拖动滑块',
        '尝试找到滑块的起始和结束位置',
        '考虑使用页面交互触发验证',
      ],
      userAction: '请手动完成滑块验证',
    },
    [CAPTCHA_TYPES.TEXT_CAPTCHA]: {
      description: '文本验证码',
      suggestions: [
        '使用 OCR 服务识别文本',
        '尝试使用截图功能获取验证码图片',
        '请求用户协助输入',
      ],
      userAction: '请识别并输入验证码',
    },
  };

  return advice[captchaType] || {
    description: '未知类型验证码',
    suggestions: ['请用户手动完成验证'],
    userAction: '请在浏览器中完成验证',
  };
}

/**
 * 主函数
 */
async function main() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      target: {
        type: 'string',
        short: 't',
      },
      extract: {
        type: 'boolean',
        short: 'e',
        default: false,
      },
      advice: {
        type: 'string',
        short: 'a',
      },
    },
    allowPositionals: true,
  });

  const command = positionals[0];

  if (!command || !['detect', 'extract', 'advice'].includes(command)) {
    console.error('Usage: captcha-handler.mjs <detect|extract|advice> [options]');
    console.error('Commands:');
    console.error('  detect   Detect captcha on page');
    console.error('  extract  Extract captcha image for recognition');
    console.error('  advice   Get handling advice for captcha type');
    console.error('Options:');
    console.error('  -t, --target <id>       Target tab ID');
    console.error('  -a, --advice <type>     Get advice for captcha type');
    process.exit(1);
  }

  const targetId = values.target;

  if (!targetId && command !== 'advice') {
    console.error('Error: Target tab ID is required');
    process.exit(1);
  }

  let result;

  switch (command) {
    case 'detect':
      console.error(`Detecting captcha on target ${targetId}...`);
      result = await detectCaptcha(targetId);
      break;

    case 'extract':
      console.error(`Extracting captcha image from target ${targetId}...`);
      result = await extractCaptchaImage(targetId);
      break;

    case 'advice':
      if (!values.advice) {
        console.error('Error: Captcha type is required for advice command');
        console.error('Usage: captcha-handler.mjs advice -a <captcha-type>');
        console.error('Available types:', Object.values(CAPTCHA_TYPES).join(', '));
        process.exit(1);
      }
      result = {
        success: true,
        ...getCaptchaHandlingAdvice(values.advice),
      };
      break;
  }

  console.log(JSON.stringify(result, null, 2));

  if (!result.success) {
    process.exit(1);
  }
}

// 运行主函数
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
