/**
 * 关键路径性能基线生成器（UXQ-IMP-03-06 / 计划 3.6-A）。
 *
 * 在进程内对治理层关键路径采集延迟样本，与提交的目标基线比对，
 * 输出 artifacts/perf/baseline.json 并在回归时以非零码退出。
 *
 * 测量对象必须是真实代码路径（而非空闭包），否则基线数字不具备回归意义：
 * - resourceGuard.evaluate：对 evaluateResourceGuard 施加覆盖 OK/WARN/CRITICAL 三档的真实输入。
 * - concurrency.isolated：对 runIsolated 施加带确定性计算的异步任务，验证隔离调度吞吐。
 *
 * 用法（需先 `pnpm build` 生成 packages/execution/dist）：
 *   node scripts/perf-baseline.mjs [--update]
 *   --update：依据本次实测生成/刷新 docs/implementation/performance-baseline.json 目标（含 3x 机器差异容差）。
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import path from 'node:path';
import {
  DEFAULT_RESOURCE_BUDGET,
  evaluateResourceGuard,
  meetsBaseline,
  runBenchmark,
  runIsolated,
} from '../packages/execution/dist/index.js';

const baselineFile = path.resolve('docs/implementation/performance-baseline.json');
const artifactFile = path.resolve('artifacts/perf/baseline.json');
const update = process.argv.includes('--update');
const TOLERANCE = 3; // 目标上限 = 实测 × 容差，吸收跨机器波动。
// 关键路径为亚毫秒级纯计算，实测受 GC / 调度噪声主导：本机连续三轮 guard p95 为
// 0.0005~0.0011ms、并发耗时 4.9~8.2ms（约 1.7x 漂移）。若上限贴近实测，CI 必然因噪声误红，
// 因此给出量级下限：仅捕获数量级退化（如同步 IO、二次复杂度），不追微秒差异。
const GUARD_P95_FLOOR_MS = 5;
const ISOLATED_DURATION_FLOOR_MS = 500;

const GUARD_ITERATIONS = 20000;
const ISOLATED_TASKS = 5000;
const ISOLATED_CONCURRENCY = 8;

/**
 * 构造覆盖三档水位（OK / WARN / CRITICAL）的守卫输入，使基准测到的是守卫判定本身，
 * 而不是空调用；输入在机器间保持确定。
 */
function buildGuardSnapshots(count) {
  const { maxHeapBytes, minDiskFreeBytes, runTimeoutMs } = DEFAULT_RESOURCE_BUDGET;
  return Array.from({ length: count }, (_, i) => ({
    // heapUsed 覆盖预算的 0% ~ 105%，跨 warnRatio(0.75) 与 criticalRatio(0.9) 水位。
    heapUsedBytes: Math.round((maxHeapBytes * (i % 105)) / 100),
    // diskFree 交替落在 minDisk 之上/之下，触发 OFFLOAD_EVIDENCE 分支。
    diskFreeBytes: Math.round(minDiskFreeBytes * [1.2, 0.8, 0.4][i % 3]),
    // elapsed 覆盖 0% ~ 110% 超时预算，触发 WARN/CRITICAL 时间分支。
    elapsedMs: Math.round((runTimeoutMs * ((i % 11) * 10)) / 100),
  }));
}

/** 带真实计算的异步任务，避免微任务空转导致吞吐基准失真。 */
function makeIsolatedTasks(count) {
  return Array.from({ length: count }, (_, i) => async () => {
    let acc = i + 1;
    for (let k = 0; k < 64; k++) acc = (acc * 1103515245 + 12345) % 2147483648;
    await Promise.resolve();
    return acc;
  });
}

async function measure() {
  const snapshots = buildGuardSnapshots(GUARD_ITERATIONS);
  // 使用 performance.now 以获得亚毫秒分辨率（Date.now 会让 p95 退化为 0）。
  const guard = await runBenchmark(
    'resourceGuard.evaluate',
    GUARD_ITERATIONS,
    (i) => Promise.resolve(evaluateResourceGuard(DEFAULT_RESOURCE_BUDGET, snapshots[i])),
    () => performance.now(),
  );

  const startedAt = performance.now();
  const outcomes = await runIsolated(makeIsolatedTasks(ISOLATED_TASKS), ISOLATED_CONCURRENCY);
  const isolatedMs = performance.now() - startedAt;

  const round = (n) => Number(n.toFixed(4));
  return {
    snapshot: {
      recordedAt: new Date().toISOString(),
      node: process.version,
      platform: process.platform,
      measured: {
        'resourceGuard.evaluate': {
          p50Ms: round(guard.p50Ms),
          p95Ms: round(guard.p95Ms),
          p99Ms: round(guard.p99Ms),
          meanMs: round(guard.meanMs),
          count: guard.count,
          failureRatio: round(guard.failedCount / guard.count),
        },
        'concurrency.isolated': {
          durationMs: round(isolatedMs),
          opsPerSecond: Math.round((ISOLATED_TASKS / isolatedMs) * 1000),
          tasks: ISOLATED_TASKS,
          concurrency: ISOLATED_CONCURRENCY,
          fulfilled: outcomes.filter((o) => o.status === 'FULFILLED').length,
        },
      },
    },
    // 保留真实 LatencySummary，回归判定基于实测分布而非重建字段。
    guard,
    isolatedMs,
  };
}

const { snapshot, guard, isolatedMs } = await measure();
await mkdir(path.dirname(artifactFile), { recursive: true });
// 结尾补换行：产物纳入 format:check 门禁，JSON.stringify 不产生结尾换行会导致 prettier 失败。
await writeFile(artifactFile, `${JSON.stringify(snapshot, null, 2)}\n`);

if (update) {
  const target = {
    updatedAt: snapshot.recordedAt,
    node: snapshot.node,
    platform: snapshot.platform,
    tolerance: TOLERANCE,
    targets: {
      'resourceGuard.evaluate': {
        maxP95Ms: Math.max(GUARD_P95_FLOOR_MS, Number((guard.p95Ms * TOLERANCE).toFixed(3))),
        maxFailureRatio: 0,
      },
      'concurrency.isolated': {
        maxDurationMs: Math.max(ISOLATED_DURATION_FLOOR_MS, Math.ceil(isolatedMs * TOLERANCE)),
      },
    },
  };
  await writeFile(baselineFile, `${JSON.stringify(target, null, 2)}\n`);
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
    const guardVerdict = meetsBaseline(guard, {
      label: 'resourceGuard.evaluate',
      maxP95Ms: target.targets['resourceGuard.evaluate'].maxP95Ms,
      maxFailureRatio: target.targets['resourceGuard.evaluate'].maxFailureRatio,
    });
    // 并发关键路径同样纳入回归判定（此前只记录不判定，目标形同虚设）。
    const maxDurationMs = target.targets['concurrency.isolated'].maxDurationMs;
    const isolatedViolations =
      isolatedMs > maxDurationMs
        ? [`并发耗时 ${isolatedMs.toFixed(2)}ms 超过上限 ${maxDurationMs}ms`]
        : [];
    const verdict = {
      resourceGuard: guardVerdict,
      concurrency: {
        label: 'concurrency.isolated',
        met: isolatedViolations.length === 0,
        durationMs: Number(isolatedMs.toFixed(4)),
        maxDurationMs,
        violations: isolatedViolations,
      },
      met: guardVerdict.met && isolatedViolations.length === 0,
      violations: [...guardVerdict.violations, ...isolatedViolations],
    };
    console.log(JSON.stringify({ measured: snapshot.measured, verdict }, null, 2));
    if (!verdict.met) {
      console.error('性能基线回归：', verdict.violations.join('; '));
      process.exitCode = 1;
    }
  }
}
