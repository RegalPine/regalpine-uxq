import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RESOURCE_BUDGET,
  decideEvidencePlacement,
  evaluateResourceGuard,
  meetsBaseline,
  percentile,
  runBenchmark,
  runIsolated,
  summarizeSamples,
} from '../src/index.js';

describe('性能基线（3.6-A）', () => {
  it('百分位采用最近秩法', () => {
    const sorted = [10, 20, 30, 40, 50];
    expect(percentile(sorted, 50)).toBe(30);
    expect(percentile(sorted, 95)).toBe(50);
    expect(percentile([], 50)).toBe(0);
    expect(() => percentile(sorted, 101)).toThrow();
  });
  it('样本聚合区分失败并给出分布', () => {
    const summary = summarizeSamples([
      { label: 'a', durationMs: 100, ok: true },
      { label: 'a', durationMs: 200, ok: true },
      { label: 'a', durationMs: 300, ok: true },
      { label: 'a', durationMs: 50, ok: false },
    ]);
    expect(summary.count).toBe(4);
    expect(summary.okCount).toBe(3);
    expect(summary.failedCount).toBe(1);
    expect(summary.p50Ms).toBe(200);
    expect(summary.maxMs).toBe(300);
    expect(summary.meanMs).toBeCloseTo(200);
  });
  it('基准运行采集全部迭代，抛错记为失败样本', async () => {
    let clock = 0;
    const summary = await runBenchmark(
      'x',
      3,
      async (i) => {
        clock += 10;
        if (i === 1) throw new Error('boom');
      },
      () => clock,
    );
    expect(summary.count).toBe(3);
    expect(summary.failedCount).toBe(1);
  });
  it('基线目标判定：达标与越界违规', () => {
    const ok = summarizeSamples([
      { label: 'k', durationMs: 5, ok: true },
      { label: 'k', durationMs: 8, ok: true },
      { label: 'k', durationMs: 12, ok: true },
    ]);
    expect(meetsBaseline(ok, { label: 'k', maxP95Ms: 20, maxFailureRatio: 0 }).met).toBe(true);
    const bad = meetsBaseline(ok, { label: 'k', maxP95Ms: 10, maxFailureRatio: 0 });
    expect(bad.met).toBe(false);
    expect(bad.violations.join()).toContain('p95');
  });
});

describe('资源限制与优雅降级（3.6-B）', () => {
  it('水位内为 OK，保持满并发', () => {
    const d = evaluateResourceGuard(DEFAULT_RESOURCE_BUDGET, {
      heapUsedBytes: DEFAULT_RESOURCE_BUDGET.maxHeapBytes * 0.1,
      diskFreeBytes: DEFAULT_RESOURCE_BUDGET.minDiskFreeBytes * 10,
      elapsedMs: 0,
    });
    expect(d.level).toBe('OK');
    expect(d.concurrencyLimit).toBe(DEFAULT_RESOURCE_BUDGET.maxConcurrency);
  });
  it('内存越警告水位 → WARN + 降并发/外置证据', () => {
    const d = evaluateResourceGuard(DEFAULT_RESOURCE_BUDGET, {
      heapUsedBytes: DEFAULT_RESOURCE_BUDGET.maxHeapBytes * 0.8,
      diskFreeBytes: DEFAULT_RESOURCE_BUDGET.minDiskFreeBytes * 10,
      elapsedMs: 0,
    });
    expect(d.level).toBe('WARN');
    expect(d.actions).toContain('REDUCE_CONCURRENCY');
    expect(d.actions).toContain('OFFLOAD_EVIDENCE');
    expect(d.concurrencyLimit).toBeLessThan(DEFAULT_RESOURCE_BUDGET.maxConcurrency);
  });
  it('超时到达 → CRITICAL + STOP', () => {
    const d = evaluateResourceGuard(DEFAULT_RESOURCE_BUDGET, {
      heapUsedBytes: 0,
      diskFreeBytes: DEFAULT_RESOURCE_BUDGET.minDiskFreeBytes * 10,
      elapsedMs: DEFAULT_RESOURCE_BUDGET.runTimeoutMs,
    });
    expect(d.level).toBe('CRITICAL');
    expect(d.actions).toContain('STOP');
    expect(d.concurrencyLimit).toBe(1);
  });
});

describe('证据存储优化（3.6-C）', () => {
  it('超阈值外置，否则内联', () => {
    expect(decideEvidencePlacement(1024, 512)).toBe('OFFLOAD');
    expect(decideEvidencePlacement(100, 512)).toBe('INLINE');
    expect(() => decideEvidencePlacement(-1, 512)).toThrow();
    expect(() => decideEvidencePlacement(10, 0)).toThrow();
  });
});

describe('并发执行隔离（3.6-D）', () => {
  it('单任务失败不影响其它任务，结果保序', async () => {
    const outcomes = await runIsolated(
      [
        async () => 'a',
        async () => {
          throw new Error('bad');
        },
        async () => 'c',
      ],
      2,
    );
    expect(outcomes.map((o) => o.index)).toEqual([0, 1, 2]);
    expect(outcomes[0]).toMatchObject({ status: 'FULFILLED', value: 'a' });
    expect(outcomes[1]).toMatchObject({ status: 'REJECTED', error: 'bad' });
    expect(outcomes[2]).toMatchObject({ status: 'FULFILLED', value: 'c' });
  });
  it('并发上限内调度，全部完成', async () => {
    let active = 0;
    let peak = 0;
    const tasks = Array.from({ length: 6 }, (_, i) => async () => {
      active += 1;
      peak = Math.max(peak, active);
      await Promise.resolve();
      active -= 1;
      return i;
    });
    const outcomes = await runIsolated(tasks, 3);
    expect(outcomes.every((o) => o.status === 'FULFILLED')).toBe(true);
    expect(peak).toBeLessThanOrEqual(3);
  });
});
