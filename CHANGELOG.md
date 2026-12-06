# 更新日志

本项目的所有重要更改都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
并且本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

本文件遵循 UXQ-IMP-03-05（计划 3.5-B）版本发布与兼容性治理规范：
每次发布必须提供按 `新增 / 变更 / 废弃 / 移除 / 修复` 分类的结构化变更记录，
并关联对应的改进规范编号，便于变更影响与兼容性追溯。
版本层的独立演进策略与兼容性矩阵见 `docs/architecture/versioning.md`。

## [Unreleased]

### 新增

Phase 1 — 核心正确性与安全（UXQ-IMP-01 系列）

- 机器可读的六维 Dimension Catalog（`packages/contracts/src/dimension-catalog.ts`，UXQ-IMP-01-01）
- `effectiveMinimumCoverage = max(global, dimension)` 覆盖率校验与 INSUFFICIENT 状态阻断（UXQ-IMP-01-02）
- 缺失数据处置策略 `EXCLUDE_WITH_DISCLOSURE` 与数据状态枚举（UXQ-IMP-01-03）
- 四层重复计分检测与聚合幂等性保证（UXQ-IMP-01-04）
- 浏览器重定向逐跳安全校验（Origin 白名单 / 私网拒绝 / 降级拦截 / 循环检测，UXQ-IMP-01-05）
- 12 项 Required Gates 质量门禁单一真源与 CI 阻断（UXQ-IMP-01-06），含 RG-08 Browser E2E 硬阻断
- 门禁降级豁免机制 `docs/implementation/gate-waivers.json`（原因/影响/风险/批准人/失效日期/替代验证/恢复条件 + 治理测试双向校验，UXQ-IMP-01-06 §18.2/§18.3/§18.5）；当前无活跃豁免

Phase 2 — 测量可信与诊断（UXQ-IMP-02 系列）

- Diagnostic Finding 生命周期状态机与非法转换拒绝（UXQ-IMP-02-01）
- FindingTemplate 映射替代硬编码，severity/priority/confidence 独立定义（UXQ-IMP-02-02）
- Evidence Provenance 来源链与评分可追溯链，证据完整性哈希校验（UXQ-IMP-02-03）
- Metric 测量有效性元数据、测量类型分类与代理指标披露（UXQ-IMP-02-04）
- 评分校准 Score Scale / Calibration Profile / 百分位排名（UXQ-IMP-02-05）
- 回归结果可比性判定与真实变化 / 口径变化归因分析（UXQ-IMP-02-06）

Phase 3 — 架构演进与产品化（UXQ-IMP-03 系列）

- 包架构分层矩阵、依赖方向约束与循环检测纳入架构测试（UXQ-IMP-03-01）
- Metric / Rule / EvidenceCollector Provider 扩展接口与 Capability Registry（UXQ-IMP-03-02）
- AI 辅助诊断边界守卫、来源区分与 Prompt 版本管理（UXQ-IMP-03-03）
- UX Quality Dashboard（质量总览 / Finding 治理 / 改进闭环，UXQ-IMP-03-04）
- 多层版本策略、契约 Shape Breaking 检测与发布分类（`packages/contracts/src/versioning.ts`，UXQ-IMP-03-05）
- 发布流程自动化（`.github/workflows/release.yml`，制品关联 Git SHA，计划 3.5-D）
- 关键路径性能基线、资源守卫、证据外置与并发隔离（`packages/execution/src/performance.ts`，UXQ-IMP-03-06）

### 变更

- 硬编码维度枚举统一为 Dimension Catalog 引用（UXQ-IMP-01-01）
- 评分结果增加 `scoringModelVersion` 与有效指标数量披露（UXQ-IMP-01-02 / 01-03）
- 扩展门禁编号由 `EG-01` 改为 `EG-11`，避让 UXQ-IMP-01-06 §7.2 已固定的 EG-01=Cross-browser Matrix

### 修复

- 修正 `tests/e2e/browser/e2e-05-cli-pipeline.spec.ts` 与现行 CLI 契约的失配：按文档展开统一响应的 `data` 层、
  按 kind+action 选取采集步骤并将页面定义收敛为单指标确定算术、适配 `PIECEWISE_LINEAR` 控制点与
  `compare` 不可比较的 `CONTRACT_ERROR(5)` 退出码；全量 Browser E2E 本地 44 例全绿（计划 1.6-B 据此恢复阻断）
- 修正 3.6-A 性能基线脚本测量空闭包的问题：`scripts/perf-baseline.mjs` 改为对
  `evaluateResourceGuard` / `runIsolated` 的真实路径采样，并将并发目标纳入回归判定
- 修复 `scripts/verify.mjs` 在 Windows 下 `spawnSync('pnpm', …)` 无法解析导致统一门禁入口不可用
- 修复 35 个预存在的 typecheck 契约漂移错误（`FindingTemplate`、`ExitCode`、`StoredRun`、e2e 枚举迁移）

## [0.1.0] - 未发布（基线版本）

> 说明：`package.json` 声明的产品版本为 0.1.0，但仓库尚未创建任何 `v*` tag，
> 因此本节记录的是本次改进开始前的基线能力，而非一次已发布的版本。
> 首次发布时应按 `docs/architecture/versioning.md` 的发布流程打 tag 并补齐日期。

### 新增

- pnpm monorepo 架构支持
- 21 个核心领域包
- 4 个应用程序（CLI、Inspector、Playground、Reference）
- JSON Schema 定义和验证
- 契约类型自动生成
- 证据追溯系统、回归检测功能、诊断和建议引擎
- 多种报告输出格式（JSON、Markdown、HTML）
- Playwright 端到端测试与架构依赖检查
- Skill 工作流文档与 CONTRIBUTING.md 贡献指南

### 技术栈

- Node.js 24.x
- TypeScript 5.9.x
- pnpm 10.x
- Vitest 4.x（单元测试）
- Playwright 1.64.x（E2E 测试）
- ESLint 9.x + Prettier 3.x

[Unreleased]: https://github.com/RegalPine/regalpine-uxq/compare/f5fb9a8...HEAD
