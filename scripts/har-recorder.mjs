#!/usr/bin/env node

/**
 * HAR 录制脚本
 * 扩展 CDP Proxy API，添加网络捕获和 HAR 录制功能
 * 用于发现隐藏 API、分析网络请求、调试
 */

import { parseArgs } from 'node:util';
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { existsSync } from 'node:fs';

const PROXY_BASE_URL = 'http://localhost:3456';

/**
 * 确保目录存在
 */
async function ensureDir(filePath) {
  const dir = dirname(filePath);
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
}

/**
 * 开始 HAR 录制
 * @param {string} targetId - 目标 tab ID
 * @param {string} outputPath - HAR 文件输出路径
 * @returns {Promise<object>} 录制状态
 */
async function startRecording(targetId, outputPath) {
  try {
    // 启用 Network 域
    const enableResponse = await fetch(`${PROXY_BASE_URL}/eval?target=${targetId}`, {
      method: 'POST',
      body: `
        // 注入网络监听器
        if (!window.__harRecorder) {
          window.__harRecorder = {
            entries: [],
            started: false,
            startTime: Date.now()
          };

          // 监听 fetch 请求
          const originalFetch = window.fetch;
          window.fetch = async (...args) => {
            const startTime = Date.now();
            const [input, init] = args;
            const url = typeof input === 'string' ? input : input.url;
            const method = init?.method || 'GET';

            try {
              const response = await originalFetch(...args);
              const endTime = Date.now();

              // 克隆响应以读取内容
              const clone = response.clone();
              let responseBody;
              try {
                const text = await clone.text();
                responseBody = text.substring(0, 10000); // 限制大小
              } catch {
                responseBody = '';
              }

              window.__harRecorder.entries.push({
                type: 'fetch',
                url,
                method,
                startTime,
                endTime,
                duration: endTime - startTime,
                status: response.status,
                statusText: response.statusText,
                responseBody,
                requestHeaders: init?.headers || {},
                responseHeaders: Object.fromEntries(response.headers.entries()),
              });

              return response;
            } catch (error) {
              const endTime = Date.now();
              window.__harRecorder.entries.push({
                type: 'fetch',
                url,
                method,
                startTime,
                endTime,
                duration: endTime - startTime,
                error: error.message,
                requestHeaders: init?.headers || {},
              });
              throw error;
            }
          };

          // 监听 XMLHttpRequest
          const originalXHROpen = XMLHttpRequest.prototype.open;
          const originalXHRSend = XMLHttpRequest.prototype.send;

          XMLHttpRequest.prototype.open = function(method, url, ...args) {
            this.__harInfo = { method, url, startTime: Date.now() };
            return originalXHROpen.call(this, method, url, ...args);
          };

          XMLHttpRequest.prototype.send = function(...args) {
            this.addEventListener('load', function() {
              if (this.__harInfo) {
                const endTime = Date.now();
                window.__harRecorder.entries.push({
                  type: 'xhr',
                  url: this.__harInfo.url,
                  method: this.__harInfo.method,
                  startTime: this.__harInfo.startTime,
                  endTime,
                  duration: endTime - this.__harInfo.startTime,
                  status: this.status,
                  statusText: this.statusText,
                  responseBody: this.responseText?.substring(0, 10000),
                  requestHeaders: args[0] || {},
                });
              }
            });
            return originalXHRSend.call(this, ...args);
          };

          window.__harRecorder.started = true;
        }

        // 返回录制状态
        JSON.stringify({
          started: window.__harRecorder.started,
          entryCount: window.__harRecorder.entries.length,
          startTime: window.__harRecorder.startTime,
        })
      `,
    });

    const result = await enableResponse.json();
    return {
      success: true,
      targetId,
      outputPath,
      result: JSON.parse(result),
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
 * 停止 HAR 录制
 * @param {string} targetId - 目标 tab ID
 * @param {string} outputPath - HAR 文件输出路径
 * @returns {Promise<object>} 录制结果
 */
async function stopRecording(targetId, outputPath) {
  try {
    // 获取录制数据
    const getEntriesResponse = await fetch(`${PROXY_BASE_URL}/eval?target=${targetId}`, {
      method: 'POST',
      body: `
        const entries = window.__harRecorder?.entries || [];
        const startTime = window.__harRecorder?.startTime || Date.now();

        // 清理录制器
        delete window.__harRecorder;

        JSON.stringify({
          entries,
          startTime,
          endTime: Date.now(),
          totalEntries: entries.length,
        })
      `,
    });

    const result = JSON.parse(await getEntriesResponse.json());
    const { entries, startTime, endTime, totalEntries } = result;

    // 构建 HAR 格式数据
    const harData = {
      log: {
        version: '1.2',
        creator: {
          name: 'web-skill-har-recorder',
          version: '1.0.0',
        },
        entries: entries.map(entry => ({
          startedDateTime: new Date(entry.startTime).toISOString(),
          time: entry.duration,
          request: {
            method: entry.method,
            url: entry.url,
            headers: Object.entries(entry.requestHeaders || {}).map(([name, value]) => ({
              name,
              value: String(value),
            })),
            postData: entry.method !== 'GET' ? {
              mimeType: 'application/json',
              text: entry.requestBody || '',
            } : undefined,
          },
          response: {
            status: entry.status || 0,
            statusText: entry.statusText || entry.error || '',
            headers: Object.entries(entry.responseHeaders || {}).map(([name, value]) => ({
              name,
              value: String(value),
            })),
            content: {
              size: entry.responseBody?.length || 0,
              mimeType: entry.responseHeaders?.['content-type'] || 'text/plain',
              text: entry.responseBody || '',
            },
          },
          timings: {
            send: 0,
            wait: entry.duration,
            receive: 0,
          },
        })),
      },
    };

    // 保存 HAR 文件
    await ensureDir(outputPath);
    await writeFile(outputPath, JSON.stringify(harData, null, 2), 'utf-8');

    return {
      success: true,
      targetId,
      outputPath,
      totalEntries,
      duration: endTime - startTime,
      harData,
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
 * 获取录制状态
 * @param {string} targetId - 目标 tab ID
 * @returns {Promise<object>} 录制状态
 */
async function getRecordingStatus(targetId) {
  try {
    const response = await fetch(`${PROXY_BASE_URL}/eval?target=${targetId}`, {
      method: 'POST',
      body: `
        const recorder = window.__harRecorder;
        JSON.stringify({
          recording: recorder?.started || false,
          entryCount: recorder?.entries?.length || 0,
          startTime: recorder?.startTime || null,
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
      output: {
        type: 'string',
        short: 'o',
        default: './network-capture.har',
      },
      status: {
        type: 'boolean',
        short: 's',
        default: false,
      },
    },
    allowPositionals: true,
  });

  const command = positionals[0];

  if (!command || !['start', 'stop'].includes(command)) {
    console.error('Usage: har-recorder.mjs <start|stop> [options]');
    console.error('Options:');
    console.error('  -t, --target <id>       Target tab ID');
    console.error('  -o, --output <path>     HAR file output path');
    console.error('  -s, --status            Get recording status');
    process.exit(1);
  }

  const targetId = values.target;

  if (!targetId) {
    console.error('Error: Target tab ID is required');
    console.exit(1);
  }

  const outputPath = values.output;

  let result;

  switch (command) {
    case 'start':
      console.error(`Starting HAR recording for target ${targetId}...`);
      result = await startRecording(targetId, outputPath);
      break;

    case 'stop':
      console.error(`Stopping HAR recording for target ${targetId}...`);
      result = await stopRecording(targetId, outputPath);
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
