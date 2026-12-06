/**
 * 性能容量与规模化治理（UXQ-IMP-03-06 / 计划 3.6）。
 *
 * 该模块提供与真实浏览器解耦、可确定性测试的容量治理原语：
 * - 3.6-A 关键路径性能基线：采样、百分位汇总、吞吐基准。
 * - 3.6-B 资源限制策略：内存 / 磁盘 / 超时阈值与优雅降级决策。
 * - 3.6-C Evidence 存储优化：大体积证据外置（offload）判定，避免拖慢主流程。
 * - 3.6-D 并发执行隔离：单个任务失败不导致整批失败（settle 语义 + 预算内并发调度）。
 *
 * 3.6-E（性能测试纳入 Extended Gates）由 `pnpm test:perf` 与 CI 周期性 `performance` job 承载，
 * 不进入阻断门禁清单，见 scripts/quality-gates.mjs 的 EXTENDED_GATES。
 */

import { invariant } from '@uxq/core';

// ────────────────────────────── 3.6-A 性能基线 ──────────────────────────────

/** 单次观测样本（毫秒）。 */
export interface PerfSample {
  readonly label: string;
  readonly durationMs: number;
  readonly ok: boolean;
}

/** 延迟分布汇总。 */
export interface LatencySummary {
  readonly count: number;
  readonly okCount: number;
  readonly failedCount: number;
  readonly meanMs: number;
  readonly p50Ms: number;
  readonly p95Ms: number;
  readonly p99Ms: number;
  readonly maxMs: number;
  readonly totalMs: number;
}

/** 计算第 percentile（0-100）分位点，采用最近秩法。 */
export function percentile(sorted: readonly number[], pct: number): number {
  invariant(pct >= 0 && pct <= 100, 'PCT_RANGE', 'percentile 必须在 0-100 之间');
  if (sorted.length === 0) return 0;
  const rank = Math.max(1, Math.ceil((pct / 100) * sorted.length));
  return sorted[rank - 1]!;
}

/** 将样本聚合为延迟分布（3.6-A 基线指标）。 */
export function summarizeSamples(samples: readonly PerfSample[]): LatencySummary {
  const okDurations = samples
    .filter((s) => s.ok)
    .map((s) => s.durationMs)
    .sort((a, b) => a - b);
  const totalMs = okDurations.reduce((acc, d) => acc + d, 0);
  const count = samples.length;
  const okCount = samples.filter((s) => s.ok).length;
  return {
    count,
    okCount,
    failedCount: count - okCount,
    meanMs: okDurations.length === 0 ? 0 : totalMs / okDurations.length,
    p50Ms: percentile(okDurations, 50),
    p95Ms: percentile(okDurations, 95),
    p99Ms: percentile(okDurations, 99),
    maxMs: okDurations.length === 0 ? 0 : okDurations[okDurations.length - 1]!,
    totalMs,
  };
}

/**
 * 顺序重复执行异步任务并采集性能样本（3.6-A 基线建立）。
 * 抛错记为失败样本而不中断基准。
 */
export async function runBenchmark(
  label: string,
  iterations: number,
  task: (index: number) => Promise<unknown>,
  now: () => number = () => Date.now(),
): Promise<LatencySummary> {
  invariant(
    Number.isInteger(iterations) && iterations > 0,
    'BENCH_ITERS',
    'iterations 必须为正整数',
  );
  const samples: PerfSample[] = [];
  for (let i = 0; i < iterations; i++) {
    const start = now();
    try {
      await task(i);
      samples.push({ label, durationMs: now() - start, ok: true });
    } catch {
      samples.push({ label, durationMs: now() - start, ok: false });
    }
  }
  return summarizeSamples(samples);
}

// ────────────────────────────── 3.6-A 基线目标与回归判定 ──────────────────────────────

/** 关键路径基线目标（可提交、可版本化）。 */
export interface BaselineTarget {
  readonly label: string;
  /** p95 延迟上限（毫秒）。 */
  readonly maxP95Ms: number;
  /** 失败率上限（0-1）。 */
  readonly maxFailureRatio: number;
}

/** 基线达成判定结果。 */
export interface BaselineVerdict {
  readonly label: string;
  readonly met: boolean;
  readonly p95Ms: number;
  readonly failureRatio: number;
  readonly violations: readonly string[];
}

/**
 * 将一次基准结果与目标比对（3.6-A）。超阈值即 met=false 并列出违规项，
 * 供 CI 周期性基准回归检测使用；不改变样本本身。
 */
export function meetsBaseline(summary: LatencySummary, target: BaselineTarget): BaselineVerdict {
  const failureRatio = summary.count === 0 ? 0 : summary.failedCount / summary.count;
  const violations: string[] = [];
  if (summary.p95Ms > target.maxP95Ms) {
    violations.push(`p95 ${summary.p95Ms}ms 超过上限 ${target.maxP95Ms}ms`);
  }
  if (failureRatio > target.maxFailureRatio) {
    violations.push(
      `失败率 ${(failureRatio * 100).toFixed(1)}% 超过上限 ${(target.maxFailureRatio * 100).toFixed(1)}%`,
    );
  }
  return {
    label: target.label,
    met: violations.length === 0,
    p95Ms: summary.p95Ms,
    failureRatio,
    violations,
  };
}

// ────────────────────────────── 3.6-B 资源限制策略 ──────────────────────────────

/** 降级动作（优雅降级而非硬失败）。 */
export type DegradationAction =
  'REDUCE_CONCURRENCY' | 'OFFLOAD_EVIDENCE' | 'SKIP_NON_ESSENTIAL_STEPS' | 'STOP';

/** 资源预算（可配置、可版本化）。 */
export interface ResourceBudget {
  readonly maxConcurrency: number;
  readonly maxHeapBytes: number;
  readonly minDiskFreeBytes: number;
  readonly runTimeoutMs: number;
  /** 触发降级的水位（占预算比例，0-1）。 */
  readonly warnRatio: number;
  readonly criticalRatio: number;
}

export const DEFAULT_RESOURCE_BUDGET: ResourceBudget = Object.freeze({
  maxConcurrency: 4,
  maxHeapBytes: 1024 * 1024 * 1024,
  minDiskFreeBytes: 256 * 1024 * 1024,
  runTimeoutMs: 10 * 60 * 1000,
  warnRatio: 0.75,
  criticalRatio: 0.9,
});

/** 运行时资源快照。 */
export interface ResourceSnapshot {
  readonly heapUsedBytes: number;
  readonly diskFreeBytes: number;
  readonly elapsedMs: number;
}

/** 守卫评估结果。 */
export interface GuardDecision {
  readonly level: 'OK' | 'WARN' | 'CRITICAL';
  readonly actions: readonly DegradationAction[];
  /** WARN/CRITICAL 时建议的实际并发上限。 */
  readonly concurrencyLimit: number;
}

/**
 * 依据预算与快照给出降级决策（3.6-B）。
 * 内存/磁盘/超时任一超水位即触发对应降级，CRITICAL 优先级最高。
 */
export function evaluateResourceGuard(
  budget: ResourceBudget,
  snapshot: ResourceSnapshot,
): GuardDecision {
  invariant(
    budget.warnRatio < budget.criticalRatio,
    'BUDGET_RATIO',
    'warnRatio 必须小于 criticalRatio',
  );
  const heapRatio = snapshot.heapUsedBytes / budget.maxHeapBytes;
  const diskLow = snapshot.diskFreeBytes < budget.minDiskFreeBytes;
  const diskCritical =
    snapshot.diskFreeBytes < budget.minDiskFreeBytes * (1 - budget.criticalRatio);
  const timeCritical = snapshot.elapsedMs >= budget.runTimeoutMs;
  const timeWarn = snapshot.elapsedMs >= budget.runTimeoutMs * budget.warnRatio;

  const actions = new Set<DegradationAction>();
  let level: GuardDecision['level'] = 'OK';

  if (diskCritical || heapRatio >= budget.criticalRatio || timeCritical) {
    level = 'CRITICAL';
  } else if (diskLow || heapRatio >= budget.warnRatio || timeWarn) {
    level = 'WARN';
  }

  if (heapRatio >= budget.criticalRatio || diskLow) actions.add('OFFLOAD_EVIDENCE');
  else if (heapRatio >= budget.warnRatio) actions.add('OFFLOAD_EVIDENCE');

  if (level === 'CRITICAL') {
    actions.add('STOP');
  } else if (level === 'WARN') {
    actions.add('REDUCE_CONCURRENCY');
    actions.add('SKIP_NON_ESSENTIAL_STEPS');
  }

  const concurrencyLimit =
    level === 'CRITICAL'
      ? 1
      : level === 'WARN'
        ? Math.max(1, Math.floor(budget.maxConcurrency / 2))
        : budget.maxConcurrency;

  return { level, actions: [...actions], concurrencyLimit };
}

// ────────────────────────────── 3.6-C Evidence 存储优化 ──────────────────────────────

/** 证据放置策略。 */
export type EvidencePlacement = 'INLINE' | 'OFFLOAD';

/**
 * 依据字节阈值决定证据内联还是外置（3.6-C）。
 * 大体积截图 / Trace 外置，主流程仅保留引用，避免内存与序列化拖慢。
 */
export function decideEvidencePlacement(
  byteLength: number,
  inlineThresholdBytes: number,
): EvidencePlacement {
  invariant(byteLength >= 0, 'BYTES_RANGE', 'byteLength 不能为负');
  invariant(inlineThresholdBytes > 0, 'THRESHOLD_RANGE', 'inlineThresholdBytes 必须为正');
  return byteLength > inlineThresholdBytes ? 'OFFLOAD' : 'INLINE';
}

// ────────────────────────────── 3.6-D 并发执行隔离 ──────────────────────────────

/** 单个任务的隔离结果。 */
export interface TaskOutcome<T> {
  readonly index: number;
  readonly status: 'FULFILLED' | 'REJECTED';
  readonly value?: T;
  readonly error?: string;
}

/**
 * 预算内并发调度并隔离失败（3.6-D）。
 * 采用 settle 语义：单个任务抛错记为 REJECTED，不影响其它任务，也不 reject 整体。
 * 返回结果顺序与输入一致，便于确定性断言。
 */
export async function runIsolated<T>(
  tasks: readonly (() => Promise<T>)[],
  concurrency: number,
): Promise<TaskOutcome<T>[]> {
  invariant(
    Number.isInteger(concurrency) && concurrency >= 1,
    'CONCURRENCY_RANGE',
    'concurrency 必须 >=1 的整数',
  );
  const outcomes: TaskOutcome<T>[] = new Array(tasks.length);
  let cursor = 0;

  async function worker(): Promise<void> {
    while (true) {
      const index = cursor++;
      if (index >= tasks.length) return;
      try {
        const value = await tasks[index]!();
        outcomes[index] = { index, status: 'FULFILLED', value };
      } catch (error) {
        outcomes[index] = {
          index,
          status: 'REJECTED',
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  }

  const lanes = Math.min(concurrency, Math.max(1, tasks.length));
  await Promise.all(Array.from({ length: lanes }, () => worker()));
  return outcomes;
}
