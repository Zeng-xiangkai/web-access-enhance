#!/usr/bin/env node

/**
 * 轻量级内容提取脚本
 * 使用 Jina 代理服务提取网页内容，无需打开浏览器会话
 * 适用于：文章、博客、文档等静态内容
 */

import { parseArgs } from 'node:util';

const JINA_BASE_URL = 'https://r.jina.ai';
const JINA_RATE_LIMIT = 20; // 20 RPM

/**
 * 使用 Jina 提取网页内容
 * @param {string} url - 目标 URL
 * @param {string} format - 输出格式 (markdown|text|html)
 * @param {number} timeout - 超时时间（毫秒）
 * @returns {Promise<object>} 提取结果
 */
async function extractWithJina(url, format = 'markdown', timeout = 30000) {
  const jinaUrl = `${JINA_BASE_URL}/${url.replace(/^https?:\/\//, '')}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(jinaUrl, {
      headers: {
        'Accept': format === 'markdown' ? 'text/markdown' : `text/${format}`,
        'X-Return-Format': format,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Jina API error: ${response.status} ${response.statusText}`);
    }

    const content = await response.text();

    return {
      success: true,
      url,
      format,
      content,
      length: content.length,
      source: 'jina',
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      return {
        success: false,
        url,
        error: 'Request timeout',
        source: 'jina',
      };
    }

    return {
      success: false,
      url,
      error: error.message,
      source: 'jina',
    };
  }
}

/**
 * 检查 URL 是否适合轻量级提取
 * @param {string} url - 目标 URL
 * @returns {boolean} 是否适合
 */
function isLightweightFriendly(url) {
  const domain = new URL(url).hostname;

  // 不适合轻量级提取的域名（需要登录态或动态加载）
  const blockedDomains = [
    'xiaohongshu.com',
    'weixin.qq.com',
    'instagram.com',
    'facebook.com',
    'twitter.com',
    'x.com',
    'linkedin.com',
    'tiktok.com',
  ];

  return !blockedDomains.some(d => domain.includes(d));
}

/**
 * 主函数
 */
async function main() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      format: {
        type: 'string',
        short: 'f',
        default: 'markdown',
      },
      timeout: {
        type: 'string',
        short: 't',
        default: '30000',
      },
      'check-only': {
        type: 'boolean',
        short: 'c',
        default: false,
      },
    },
    allowPositionals: true,
  });

  if (positionals.length === 0) {
    console.error('Usage: lightweight-extract.mjs <url> [options]');
    console.error('Options:');
    console.error('  -f, --format <format>   Output format (markdown|text|html)');
    console.error('  -t, --timeout <ms>      Timeout in milliseconds');
    console.error('  -c, --check-only        Only check if URL is suitable');
    process.exit(1);
  }

  const url = positionals[0];
  const format = values.format;
  const timeout = parseInt(values.timeout, 10);

  // 验证 URL
  try {
    new URL(url);
  } catch {
    console.error(`Error: Invalid URL - ${url}`);
    process.exit(1);
  }

  // 检查是否适合轻量级提取
  if (!isLightweightFriendly(url)) {
    if (values['check-only']) {
      console.log(JSON.stringify({
        suitable: false,
        url,
        reason: 'Domain requires browser CDP mode',
      }));
    } else {
      console.error(`Warning: ${url} is not suitable for lightweight extraction.`);
      console.error('Consider using CDP mode instead.');
      process.exit(1);
    }
    return;
  }

  if (values['check-only']) {
    console.log(JSON.stringify({
      suitable: true,
      url,
    }));
    return;
  }

  // 执行提取
  console.error(`Extracting content from ${url}...`);
  const result = await extractWithJina(url, format, timeout);

  if (result.success) {
    console.error(`Extracted ${result.length} characters`);
    console.log(result.content);
  } else {
    console.error(`Error: ${result.error}`);
    process.exit(1);
  }
}

// 运行主函数
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
