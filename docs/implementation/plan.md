# Implementation Plan

## Milestones

| ID   | Task                                      | Status      | Date      |
| ---- | ----------------------------------------- | ----------- | --------- |
| M0.1 | Initial setup                             | Done        | —         |
| M1   | Core Correctness and Security             | Mostly Done | See below |
| M2   | Measurement Trust and Diagnosis           | Planned     | —         |
| M3   | Architecture Evolution and Productization | Planned     | —         |

## Phase 1 Status (UXQ-IMP-01 series)

| Task        | Title                  | Status      | Evidence                                                                                                                      |
| ----------- | ---------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------- |
| UXQ-IMP-001 | Dimension Catalog 统一 | IMPLEMENTED | `packages/contracts/src/dimension-catalog.ts`                                                                                 |
| UXQ-IMP-002 | 评分覆盖率修复         | IMPLEMENTED | `packages/scoring/src/index.ts#effectiveMinimumCoverage`                                                                      |
| UXQ-IMP-003 | 缺失数据策略修复       | IMPLEMENTED | `packages/scoring/src/missing.ts`                                                                                             |
| UXQ-IMP-004 | 重复计分检查修复       | IMPLEMENTED | `packages/scoring/src/index.ts#checkDuplicateScoring`                                                                         |
| UXQ-IMP-005 | 浏览器重定向安全       | IMPLEMENTED | `packages/browser/src/playwright.ts`                                                                                          |
| UXQ-IMP-006 | CI/CD 质量门禁         | IMPLEMENTED | 12 项 RG + CI 四条 job；RG-08 Browser E2E 已恢复硬阻断（无活跃豁免，WAIVER-001 已关闭；`npx playwright test` 本地 44 例全绿） |

## Phase 2 Status (UXQ-IMP-02 series)

| Task        | Title                       | Status      | Evidence                                                                                                   |
| ----------- | --------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------- |
| UXQ-IMP-007 | Diagnostic Finding 生命周期 | IMPLEMENTED | `packages/diagnostic/src/index.ts#transitionFinding`                                                       |
| UXQ-IMP-008 | FindingTemplate 与置信度    | IMPLEMENTED | `generateSignals(ruleDefinitions)` + `evaluation.ts` 按 ruleId 应用模板                                    |
| UXQ-IMP-009 | Evidence Provenance         | IMPLEMENTED | `resolveProvenance`/`explainEvaluation`/`verifyEvidenceIntegrity`（`packages/evidence/src/provenance.ts`） |
| UXQ-IMP-010 | UX Metric 测量有效性        | IMPLEMENTED | `packages/metrics/src/validity.ts`（分类/代理标记/构念效度披露）                                           |
| UXQ-IMP-011 | 评分校准                    | IMPLEMENTED | `packages/scoring/src/calibration.ts`（Score Band/Profile/percentile/threshold）                           |
| UXQ-IMP-012 | 回归结果可比性              | IMPLEMENTED | `checkComparability` + `attributeMetricChanges`（2.6-B）+ 基线版本元数据（2.6-C）                          |

### 本轮工程一致性修复

- 修正 e2e-05 与现行 CLI 契约的失配（响应嵌套 `data` 的投影、init profile 无 `capture` 步骤、`PIECEWISE_LINEAR` 控制点、`compare` 不可比较返回 5）：Browser E2E 本地全绿，RG-08 恢复阻断。
- 修复 35 个预存在 typecheck 契约漂移错误（`FindingTemplate` 放宽 entityId/scenarioId；`ExitCode` 标注；`StoredRun` 扩展并持久化 dimensions/signals/findings；e2e `missingPolicy`/`normalization` 枚举迁移）。
- 契约再生成一致：`pnpm generate` / `contracts:check` 通过（101 契约）。
- 全量单测 554 通过、typecheck 清零、build 通过（`pnpm verify` 九项本地门禁 exit 0）。

## Phase 3 Status (UXQ-IMP-03 series)

| Task          | Title                | Status      | Evidence                                                                                               |
| ------------- | -------------------- | ----------- | ------------------------------------------------------------------------------------------------------ |
| UXQ-IMP-03-01 | 包架构与依赖治理     | IMPLEMENTED | `tests/architecture/dependencies.test.ts`（分层矩阵/依赖方向/环检测）+ `docs/architecture/packages.md` |
| UXQ-IMP-03-02 | 评价能力扩展机制     | IMPLEMENTED | `packages/contracts/src/extensions.ts`（Provider 接口/Capability Registry/生命周期状态机）             |
| UXQ-IMP-03-03 | AI 辅助诊断与建议    | IMPLEMENTED | `packages/diagnostic/src/ai.ts`（边界守卫/AI 标注/来源区分/改进关联/Prompt 版本）                      |
| UXQ-IMP-03-04 | UX Quality Dashboard | IMPLEMENTED | `apps/dashboard/`（零依赖 HTTP 服务 + 面板，读取同一 EvaluationSnapshot，浏览器验证通过）              |
| UXQ-IMP-03-05 | 版本发布与兼容性治理 | IMPLEMENTED | `packages/contracts/src/versioning.ts`（多层版本/Shape diff/Breaking 检测/发布分类）                   |
| UXQ-IMP-03-06 | 性能容量与规模化     | IMPLEMENTED | `packages/execution/src/performance.ts`（基线/资源守卫/证据外置/并发隔离）+ `test:perf` 扩展门禁       |

### Phase 3 说明

- 3.4 Dashboard 为可运行 Web 交付物：`node apps/dashboard/src/server.mjs` 启动，浏览器验证质量总览/维度/趋势/Finding 治理/改进闭环均正常渲染；集成冒烟测试见 `tests/dashboard/dashboard.test.ts`。
- 3.6-E 性能基准作为**扩展门禁**（`EXTENDED_GATES` / `EG-11`，CI `performance` job 周期执行，含 `pnpm perf:baseline` 回归判定），不并入 12 项阻断 Required Gates。编号避让 UXQ-IMP-01-06 §7.2 已固定的 EG-01=Cross-browser Matrix。
- 新增 workspace 包 `@uxq/dashboard`（无外部依赖），`pnpm-lock.yaml` 已同步（29 workspace projects）。

## Governance Infrastructure

| ID     | Task                           | Status         |
| ------ | ------------------------------ | -------------- |
| GOV-01 | 改进任务追踪 traceability.json | DONE           |
| GOV-02 | 现状验证清单模板               | NOT_APPLICABLE |
| GOV-03 | ADR 模板                       | NOT_APPLICABLE |

GOV-02 / GOV-03 的独立模板文件已删除：跟踪信息直接写入 `docs/implementation/traceability.json`，
ADR 结构内联说明并首个实例为 `docs/implementation/decisions.md#adr-001`，不再维护模板工件。
