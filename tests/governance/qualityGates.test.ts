/**
 * 质量门禁治理测试（UXQ-IMP-01-06 / RG 单一真源）
 *
 * 校验 scripts/quality-gates.mjs 声明的阻断门禁确实被 CI 强制执行：
 * - ci.yml 不得存在 continue-on-error（不得有静默失败）
 * - 每个 blocking 门禁命令字符串出现在 ci.yml 中
 * - merge-gate 的 needs 覆盖全部 blocking job
 * - 任何降级（continue-on-error）必须有结构化豁免记录（§18.2/18.3/18.5，计划 1.6-E）
 *
 * 注：以文本方式读取 .mjs 清单，避免 tsc（未开 allowJs）因导入 .mjs 报错。
 */

import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import gateWaivers from '../../docs/implementation/gate-waivers.json';

const here = dirname(fileURLToPath(import.meta.url));
const ci = await readFile(resolve(here, '../../.github/workflows/ci.yml'), 'utf8');
const gateSrc = await readFile(resolve(here, '../../scripts/quality-gates.mjs'), 'utf8');

interface GateRow {
  id: string;
  command: string;
  blocking: boolean;
  ciJob: string;
}
// 逐个 gate 对象块解析，兼容 Prettier 将对象展开为多行后的排版。
const gateRows: GateRow[] = [...gateSrc.matchAll(/\{\s*id:\s*'(RG-\d+)'[\s\S]*?\}/g)].map((m) => {
  const block = m[0];
  return {
    id: /id:\s*'(RG-\d+)'/.exec(block)?.[1] ?? '',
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

  it('browser-e2e 为阻断门禁：无 continue-on-error 且 merge-gate 计入阻断', () => {
    // RG-08 已恢复硬阻断（WAIVER-001 已关闭，ADR-001 Superseded）。
    expect(jobBlock('browser-e2e'), 'browser-e2e 不得静默失败').not.toMatch(/continue-on-error/);
    const gate = gateRows.find((g) => g.ciJob === 'browser-e2e')!;
    expect(gate.blocking, 'RG-08 必须保持阻断').toBe(true);
    // merge-gate 必须把 browser-e2e 当作 blocking pair 循环处理，而非仅告警。
    expect(ci).toMatch(/for pair in "offline:\$OFFLINE" "browser-e2e:\$BROWSER_E2E"/);
    expect(ci, '降级告警残留：WAIVER-001 已关闭').not.toMatch(/::warning::browser-e2e/);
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

/** ci.yml 中使用了 continue-on-error 的 job 名列表（即被降级的门禁）。 */
function degradedJobs(): string[] {
  const names = [...ci.matchAll(/^\s\s([\w-]+):\s*$/gm)].map((m) => m[1]!);
  return names.filter((name) => jobBlock(name).includes('continue-on-error'));
}

/** 单条豁免记录（UXQ-IMP-01-06 §18.2 字段集）。 */
interface GateWaiver {
  exceptionId: string;
  gateId: string;
  ciJob: string;
  reason: string;
  impact: string;
  risk: string;
  approvedBy: string;
  createdAt: string;
  expiresAt: string;
  restorationCondition: string;
  alternativeVerification: string[];
}

describe('门禁豁免治理（UXQ-IMP-01-06 §18.2/§18.3/§18.5，计划 1.6-E）', () => {
  // 显式标注：JSON 里 waivers 为空数组时 TS 会推断成 never[]，导致后续属性访问报错。
  const waivers = gateWaivers.waivers as unknown as GateWaiver[];

  it('豁免记录的 gateId 必须存在于门禁清单、为非阻断且 ciJob 一致', () => {
    for (const w of waivers) {
      const gate = gateRows.find((g) => g.id === w.gateId);
      expect(gate, `${w.exceptionId} 指向未登记的 gate：${w.gateId}`).toBeDefined();
      // 已阻断的门禁不得挂豁免；豁免只能针对确实降级为非阻断的项。
      expect(gate!.blocking, `${w.gateId} 已是阻断门禁，应删除豁免记录`).toBe(false);
      expect(gate!.ciJob, `${w.exceptionId}.ciJob 与门禁清单不一致`).toBe(w.ciJob);
    }
  });

  it('每条豁免包含 §18.2 要求的全部字段且非空', () => {
    const required = [
      'exceptionId',
      'gateId',
      'ciJob',
      'reason',
      'impact',
      'risk',
      'approvedBy',
      'createdAt',
      'expiresAt',
      'restorationCondition',
    ] as const;
    if (degradedJobs().length > 0) {
      expect(waivers.length, '存在降级门禁时必须登记豁免').toBeGreaterThan(0);
    }
    for (const w of waivers) {
      for (const field of required) {
        const value = (w as unknown as Record<string, unknown>)[field];
        expect(typeof value, `${w.exceptionId}.${field} 缺失`).toBe('string');
        expect((value as string).length, `${w.exceptionId}.${field} 为空`).toBeGreaterThan(0);
      }
      expect(
        Array.isArray(w.alternativeVerification) && w.alternativeVerification.length,
        `${w.exceptionId} 缺少替代验证措施`,
      ).toBeTruthy();
    }
  });

  it('豁免必须有失效日期且尚未过期（不允许无限期豁免）', () => {
    for (const w of waivers) {
      const created = Date.parse(w.createdAt);
      const expires = Date.parse(w.expiresAt);
      expect(Number.isNaN(created), `${w.exceptionId}.createdAt 非法`).toBe(false);
      expect(Number.isNaN(expires), `${w.exceptionId}.expiresAt 非法`).toBe(false);
      expect(expires, `${w.exceptionId} 失效日期早于创建日期`).toBeGreaterThan(created);
      expect(
        expires,
        `${w.exceptionId} 已于 ${w.expiresAt} 过期：须恢复阻断或显式续期并说明理由`,
      ).toBeGreaterThan(Date.now());
    }
  });

  it('降级 job 与豁免记录必须一一对应，且豁免在 CI 输出中披露', () => {
    const degraded = degradedJobs();
    // 反向约束：恢复阻断后必须删除豁免记录，否则留下僵尸豁免（§18.3）。
    for (const w of waivers) {
      expect(degraded, `${w.exceptionId} 指向的 ${w.ciJob} 已不再降级，应删除该豁免记录`).toContain(
        w.ciJob,
      );
    }
    for (const job of degraded) {
      const w = waivers.find((x) => x.ciJob === job);
      expect(w, `${job} 使用 continue-on-error 但未登记豁免`).toBeDefined();
      // §18.5 披露：不得静默隐藏，CI 必须引用 Exception ID。
      expect(ci, `ci.yml 未披露豁免 ${w!.exceptionId}`).toContain(w!.exceptionId);
    }
  });

  it('豁免不得覆盖任何 blocking job（阻断门禁不得被静默降级）', () => {
    const blockingJobs = [...new Set(gateRows.filter((g) => g.blocking).map((g) => g.ciJob))];
    for (const job of blockingJobs) {
      expect(degradedJobs(), `blocking job ${job} 不得包含 continue-on-error`).not.toContain(job);
    }
  });
});
