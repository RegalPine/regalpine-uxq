/**
 * 质量门禁治理测试（UXQ-IMP-01-06 / RG 单一真源）
 *
 * 校验 scripts/quality-gates.mjs 声明的阻断门禁确实被 CI 强制执行：
 * - ci.yml 不再存在 continue-on-error（不得有静默失败）
 * - 每个 blocking 门禁命令字符串出现在 ci.yml 中
 * - merge-gate 的 needs 覆盖全部 blocking job
 *
 * 注：以文本方式读取 .mjs 清单，避免 tsc（未开 allowJs）因导入 .mjs 报错。
 */

import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const ci = await readFile(resolve(here, '../../.github/workflows/ci.yml'), 'utf8');
const gateSrc = await readFile(resolve(here, '../../scripts/quality-gates.mjs'), 'utf8');

interface GateRow {
  command: string;
  blocking: boolean;
  ciJob: string;
}
// 逐个 gate 对象块解析，兼容 Prettier 将对象展开为多行后的排版。
const gateRows: GateRow[] = [...gateSrc.matchAll(/\{\s*id:\s*'(RG-\d+)'[\s\S]*?\}/g)].map((m) => {
  const block = m[0];
  return {
    command: /command:\s*'([^']+)'/.exec(block)?.[1] ?? '',
    blocking: /blocking:\s*true/.test(block),
    ciJob: /ciJob:\s*'([^']+)'/.exec(block)?.[1] ?? '',
  };
});

/** 按 2 空格缩进的 job 头部切出单个 job 块文本。 */
function jobBlock(name: string): string {
  const lines = ci.split('\n');
  const start = lines.findIndex((l) => l === `  ${name}:`);
  if (start < 0) return '';
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s\s[\w-]+:\s*$/.test(lines[i]!)) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

describe('质量门禁单一真源与 CI 一致性', () => {
  it('清单声明了 12 项门禁', () => {
    expect(gateRows).toHaveLength(12);
  });

  it('硬阻断 job（offline、golden）不得包含 continue-on-error', () => {
    expect(jobBlock('offline'), 'offline 不得静默失败').not.toMatch(/continue-on-error/);
    expect(jobBlock('golden'), 'golden 不得静默失败').not.toMatch(/continue-on-error/);
  });

  it('browser-e2e 处于降级路径：merge-gate 以 ::warning:: 呈现', () => {
    // 前置（Playwright 连续两次全绿）尚未满足，§6c 降级：非阻断但必须显式告警。
    expect(ci).toMatch(/::warning::browser-e2e/);
  });

  it('每个 blocking 门禁命令在 CI 中出现', () => {
    const blocking = gateRows.filter((g) => g.blocking);
    expect(blocking.length).toBeGreaterThan(0);
    for (const gate of blocking) {
      expect(ci, `${gate.command} 未出现在 ci.yml`).toContain(gate.command);
    }
  });

  it('merge-gate 的 needs 覆盖全部 blocking job', () => {
    const needsLine = ci.split('\n').find((l) => l.trim().startsWith('needs: ['));
    expect(needsLine, '未找到 merge-gate 的 needs 数组').toBeDefined();
    const blockingJobs = [...new Set(gateRows.filter((g) => g.blocking).map((g) => g.ciJob))];
    for (const job of blockingJobs) {
      expect(needsLine, `merge-gate 未依赖 blocking job: ${job}`).toContain(job);
    }
  });
});
