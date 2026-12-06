/**
 * 质量门禁单一真源（UXQ-IMP-01-06 / RG-01~RG-12）
 *
 * 该清单是 CI 阻断、本地 verify 与门禁治理测试的共同依据：
 * - command：出现在 .github/workflows/ci.yml 中的可读命令子串（用于治理测试校验）
 * - args：本地 verify.mjs 通过 `pnpm <args>` 执行的参数（仅 local=true 的项）
 * - blocking：true 表示必须阻断合并；merge-gate 必须覆盖其 ciJob
 * - ciJob：该门禁在 CI 中归属的 job
 */

/** @typedef {{ id: string; title: string; command: string; args: string[]; blocking: boolean; ciJob: string | null; local: boolean }} QualityGate */

/** @type {QualityGate[]} */
export const REQUIRED_GATES = [
  {
    id: 'RG-01',
    title: 'Repository Integrity',
    command: 'pnpm verify',
    args: [],
    blocking: false,
    ciJob: null,
    local: false,
  },
  {
    id: 'RG-02',
    title: 'Format and Lint',
    command: 'pnpm lint',
    args: ['lint'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-03',
    title: 'Type Safety',
    command: 'pnpm typecheck',
    args: ['typecheck'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-04',
    title: 'Schema Contract',
    command: 'pnpm contracts:check',
    args: ['contracts:check'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-05',
    title: 'Unit Testing',
    command: 'pnpm exec vitest run',
    args: [
      'exec',
      'vitest',
      'run',
      '--reporter=default',
      '--reporter=json',
      '--outputFile=artifacts/verification/unit-tests.json',
    ],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-06',
    title: 'Architecture Testing',
    command: 'pnpm exec vitest run tests/architecture',
    args: ['exec', 'vitest', 'run', 'tests/architecture'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-07',
    title: 'Core Integration',
    command: 'pnpm exec vitest run',
    args: [],
    blocking: false,
    ciJob: 'offline',
    local: false,
  },
  {
    id: 'RG-08',
    title: 'Browser E2E',
    command: 'npx playwright test',
    args: [],
    blocking: false,
    ciJob: 'browser-e2e',
    local: false,
  },
  {
    id: 'RG-09',
    title: 'Golden Regression',
    command: 'pnpm test:golden',
    args: ['test:golden'],
    blocking: true,
    ciJob: 'golden',
    local: false,
  },
  {
    id: 'RG-10',
    title: 'Browser Security',
    command: 'pnpm test:security',
    args: ['test:security'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-11',
    title: 'Build Validation',
    command: 'pnpm build',
    args: ['build'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
  {
    id: 'RG-12',
    title: 'Governance Validation',
    command: 'pnpm test:governance',
    args: ['test:governance'],
    blocking: true,
    ciJob: 'offline',
    local: true,
  },
];

/** merge-gate 必须依赖的全部阻断 job（去重）。 */
export const BLOCKING_JOBS = [
  ...new Set(REQUIRED_GATES.filter((g) => g.blocking).map((g) => g.ciJob)),
];

/**
 * 扩展门禁（UXQ-IMP-03-06 / 计划 3.6-E）：周期性执行、性能基准类，不作为合并阻断。
 * 与 REQUIRED_GATES（RG-）分离，避免污染阻断门禁清单与 merge-gate 聚合。
 */
export const EXTENDED_GATES = [
  {
    id: 'EG-01',
    title: 'Performance Baseline',
    command: 'pnpm test:perf',
    blocking: false,
    ciJob: 'performance',
    cadence: 'scheduled-weekly',
  },
];

/** 本地 verify 应执行的 `pnpm <args>` 参数序列（与上方 RG 目录同文件维护，保证单一真源）。 */
export const LOCAL_CHECKS = [
  ['format:check'],
  ['contracts:check'],
  ['lint'],
  ['typecheck'],
  [
    'exec',
    'vitest',
    'run',
    '--reporter=default',
    '--reporter=json',
    '--outputFile=artifacts/verification/unit-tests.json',
  ],
  ['exec', 'vitest', 'run', 'tests/architecture'],
  ['test:security'],
  ['test:governance'],
  ['build'],
];
