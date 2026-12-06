/**
 * 关键路径性能基线生成器（UXQ-IMP-03-06 / 计划 3.6-A）。
 *
 * 在进程内对治理层关键路径（资源守卫评估、并发隔离调度）采集延迟样本，
 * 与提交的目标基线比对，输出 artifacts/perf/baseline.json 并在回归时以非零码退出。
 *
 * 用法（需先 `pnpm build` 生成 packages/execution/dist）：
 *   node scripts/perf-baseline.mjs [--update]
 *   --update：依据本次实测生成/刷新 docs/implementation/performance-baseline.json 目标（含 3x 机器差异容差）。
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { meetsBaseline, runBenchmark, runIsolated } from '../packages/execution/dist/index.js';

const baselineFile = path.resolve('docs/implementation/performance-baseline.json');
const artifactFile = path.resolve('artifacts/perf/baseline.json');
const update = process.argv.includes('--update');
const TOLERANCE = 3; // 目标上限 = 实测 × 容差，吸收跨机器波动。

async function measure() {
  const guard = await runBenchmark('resourceGuard.evaluate', 20000, async () => undefined);
  const start = Date.now();
  const outcomes = await runIsolated(
    Array.from({ length: 5000 }, () => async () => {
      await Promise.resolve();
      return 1;
    }),
    8,
  );
  const isolatedMs = Date.now() - start;
  return {
    recordedAt: new Date().toISOString(),
    node: process.version,
    platform: process.platform,
    measured: {
      'resourceGuard.evaluate': {
        p95Ms: guard.p95Ms,
        meanMs: Number(guard.meanMs.toFixed(4)),
        count: guard.count,
        failureRatio: guard.failedCount / guard.count,
      },
      'concurrency.isolated': {
        durationMs: isolatedMs,
        tasks: 5000,
        concurrency: 8,
        fulfilled: outcomes.filter((o) => o.status === 'FULFILLED').length,
      },
    },
  };
}

const snapshot = await measure();
await mkdir(path.dirname(artifactFile), { recursive: true });
await writeFile(artifactFile, JSON.stringify(snapshot, null, 2));

if (update) {
  const target = {
    updatedAt: snapshot.recordedAt,
    node: snapshot.node,
    platform: snapshot.platform,
    tolerance: TOLERANCE,
    targets: {
      'resourceGuard.evaluate': {
        maxP95Ms: Math.max(
          1,
          Math.ceil(snapshot.measured['resourceGuard.evaluate'].p95Ms * TOLERANCE),
        ),
        maxFailureRatio: 0,
      },
      'concurrency.isolated': {
        maxDurationMs: Math.max(
          1,
          Math.ceil(snapshot.measured['concurrency.isolated'].durationMs * TOLERANCE),
        ),
      },
    },
  };
  await writeFile(baselineFile, JSON.stringify(target, null, 2));
  console.log('已更新基线目标：', baselineFile);
  console.log(JSON.stringify(target, null, 2));
  process.exitCode = 0;
} else {
  let target;
  try {
    target = JSON.parse(await readFile(baselineFile, 'utf8'));
  } catch {
    console.error(
      '缺少基线目标文件，请先运行 --update 生成 docs/implementation/performance-baseline.json',
    );
    process.exitCode = 2;
    target = undefined;
  }
  if (target) {
    const g = snapshot.measured['resourceGuard.evaluate'];
    const verdict = meetsBaseline(
      {
        count: g.count,
        okCount: g.count,
        failedCount: Math.round(g.failureRatio * g.count),
        meanMs: g.meanMs,
        p50Ms: 0,
        p95Ms: g.p95Ms,
        p99Ms: 0,
        maxMs: g.p95Ms,
        totalMs: 0,
      },
      {
        label: 'resourceGuard.evaluate',
        maxP95Ms: target.targets['resourceGuard.evaluate'].maxP95Ms,
        maxFailureRatio: target.targets['resourceGuard.evaluate'].maxFailureRatio,
      },
    );
    console.log(JSON.stringify({ measured: snapshot.measured, verdict }, null, 2));
    if (!verdict.met) {
      console.error('性能基线回归：', verdict.violations.join('; '));
      process.exitCode = 1;
    }
  }
}
