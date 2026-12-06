# Implementation Decisions

本文件是改进决策（ADR）的权威记录。每条 ADR 需含以下小节：
Meta（状态 / 日期 / 决策人 / 关联任务 / 关联规范）、Context、Decision Drivers、
Considered Options、Decision、Consequences、Risks、恢复条件（Removal Criteria）、Migration Impact、Related。
UXQ-IMP-00-02 §6.2 要求：影响契约、评价模型或质量门禁阻断力的决策必须留下 ADR；
门禁豁免另须登记 `docs/implementation/gate-waivers.json`（UXQ-IMP-01-06 §18.2）。

## M0.1 Initial Setup

Decision: Project initialized with pnpm monorepo structure.

---

## ADR-001: Browser E2E 门禁暂降级为非阻断告警

- 状态：Superseded（2026-12-06 同日撤销：降级前提经复核不成立，RG-08 已恢复硬阻断，WAIVER-001 已关闭）
- 日期：2026-12-06
- 决策人：maintainer
- 关联任务：UXQ-IMP-006（计划 1.6-B / 1.6-E）
- 关联规范：UXQ-IMP-01-06 §6c、§17.4、§18.2、§18.3、§18.5
- 关联豁免：WAIVER-001（已关闭，保留在 `docs/implementation/gate-waivers.json` 的 `closedWaivers`）

### Context

计划 1.6-B 要求「Core Browser E2E 纳入阻断门禁」，规范最终要求 #5 亦规定核心 E2E 必须具备阻断能力。

实施时把 RG-08 置为 `blocking: true` 后，CI 立即变红：`tests/e2e/browser/e2e-05-cli-pipeline.spec.ts`
的 5 个用例均失败（读到的 `evaluation` 为 `undefined`）。当时判定为“execution 存储层的预存在结构性缺口”，
该判定**错误**，详见下文「复核纠正」。

约束：若强行阻断，任何 PR 都无法合入，且 CI 的红灯不再具备区分「新增回归」与「已知历史缺陷」的能力。

### Decision Drivers

1. 门禁的价值在于暴露新回归；长期红灯会使告警失效（alert fatigue）。
2. 规范要求豁免必须可见、有时限、有替代验证（§18.2 / §18.3 / §18.5），而非静默跳过。
3. 修复范围（执行存储层的跨进程结算）超出 Phase 1 六项 IMP 边界。

### Considered Options

- **A. 立即硬阻断 RG-08**：符合计划理想态，但 CI 永远红，阻塞全部后续工作。否决。
- **B. 先修 execution 存储再阻断**：正确但会把 Phase 1 范围扩张到非 IMP 条目。延后。
- **C. 非阻断 + 显式豁免记录 + 失效日期 + 替代验证**：保留 offline/golden 硬阻断能力，
  使退化可见且不可无限期存在。**采纳**。

### Decision

RG-08 暂置 `blocking: false`，`ci.yml` 的 `browser-e2e` 保留 `continue-on-error: true`，
merge-gate 输出 `::warning::` 并把结果写入 PR Gate Summary；同时在
`docs/implementation/gate-waivers.json` 登记 WAIVER-001（含原因、影响、风险、批准人、
失效日期 2027-03-31、替代验证与恢复条件），由 `tests/governance/qualityGates.test.ts` 强制校验。

### 复核纠正（2026-12-06，推翻上述降级前提）

实际根因全在测试侧，与 execution 存储无关，评价链路本身运行正常（修正后可看到 coverage 10/9 的真实评价结果）：

1. CLI 统一响应把命令输出嵌套在 `data` 下（skills/uxq-ux-evaluation/references/cli.md 已文档化），
   而 `cli()` 投影按顶层字段访问，导致 `runId`/`evaluation`/`report` 全为 `undefined`。
2. `init --url` 的页面 profile 已重写为 10 指标 / `cap-*` 步骤，不再产生 `stepId: 'capture'` 的单指标定义，
   使步骤选取（`stepId === 'capture'`）与单指标算术失效。
3. 枚举与退出码演进：`LINEAR_HIGHER` 已迁为 `PIECEWISE_LINEAR`（映射由 controlPoints 而非 `max` 决定）；
   不可比较的 `compare` 返回 `CONTRACT_ERROR(5)` 而非 `EXECUTION_ERROR(4)`；布尔值指标不参与数值评分（仅 `number` 可评分）。

修正后的验证：`npx playwright test` 本地 44 例全绿。因此 RG-08 恢复 `blocking: true`，
删除 `continue-on-error` 与 WAIVER-001（已移入 `gate-waivers.json` 的 `closedWaivers`），
merge-gate 将 browser-e2e 计入阻断。

经验：将门禁失败归因为“预存在产品缺陷”前必须先复现并定位到具体代码路径；
否则会把契约漂移固化为长期豁免，使门禁失去阻断力。

### Consequences（仅描述已撤销的降级态，不代表当前状态）

- 正面（豁免期间）：12 项门禁中其余 9 项阻断项仍真实阻断（RG-01/RG-07 设计为非阻断）；E2E 退化对每个 PR 可见、可追溯。
- 负面（已消除）：合并阶段不再强制验证真实浏览器链路。当前 RG-08 为 `blocking: true`。
- 中性：`pnpm verify` 的本地 9 项检查不包含 E2E，行为不变。

### Risks（豁免期间登记，随撤销失效）

| 风险                       | 可能性 | 严重程度                        | 缓解措施（现状）                                           |
| -------------------------- | ------ | ------------------------------- | ---------------------------------------------------------- |
| 浏览器链路回归进入主干     | 中     | 中（评价结果链路有单元/Golden） | 已失效：RG-08 恢复阻断，CI 直接拦下                        |
| 豁免无限期存在             | 中     | 高（违反 §18.3）                | 已失效：无活跃豁免；治理测试保留 `expiresAt` 未过期断言    |
| 降级被误读为「E2E 已达标」 | 中     | 中                              | 已失效：traceability UXQ-IMP-006 为 IMPLEMENTED_UNVERIFIED |

### 恢复条件与执行结果（2026-12-06 已执行）

原条件：

1. `e2e-05` 缺陷修复——复核证明并非「跨进程结算缺陷」，而是测试侧契约漂移；已修复 ✅
2. CI 连续两次运行 browser-e2e 全绿——**尚未验证**（本地 `npx playwright test` 44 例全绿，CI 侧待推送后确认）⚠

已执行的恢复动作：删除 `continue-on-error`；`RG-08.blocking = true`；merge-gate 改 `::error::` 并计入 status；
删除 WAIVER-001 活跃记录（移入 `gate-waivers.json` 的 `closedWaivers`；`qualityGates.test.ts` 已双向校验降级 job 与豁免记录一一对应，无需改断言）。

> 若 CI 侧 browser-e2e 仍失败，须重新开新豁免记录（不得复用 WAIVER-001）并附失败日志与定位结论。

### Migration Impact

无数据迁移；仅改变 CI 阻断语义，历史评价结果不受影响。回滚即恢复上述三项 CI/门禁配置并重新登记豁免。

### Related

- 关联 ADR：无
- 关联 Spec：`docs/improv/UXQ-IMP-01-06`
- 关联文件：`scripts/quality-gates.mjs`、`.github/workflows/ci.yml`、`docs/implementation/gate-waivers.json`
