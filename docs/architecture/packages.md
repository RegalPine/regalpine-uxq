# UXQ 包架构与依赖治理（UXQ-IMP-03-01）

> 本文件是包分类清单（3.1-A）与包职责文档（3.1-F）的权威来源。
> 允许的依赖方向由 `tests/architecture/dependencies.test.ts` 自动验证（3.1-B/3.1-C/3.1-D/3.1-E）。

## 三层定位

UXQ 采用三层架构。依赖方向只允许从高层指向低层或同层，禁止反向。

| Tier | 定位                                    | 包                                                                                                                                                                                                                     |
| ---- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | Domain Foundation（领域基础）           | `core`、`contracts`                                                                                                                                                                                                    |
| 1    | Evaluation Domain（评价领域）           | `measurement`、`metrics`、`rules`、`tasks`、`evidence`、`scoring`、`diagnostic`、`browser`、`regression`、`reporting`、`cognition`、`research`、`accessibility`、`conformance`、`tokens`、`theme`、`color`、`geometry` |
| 2    | Application & Integration（应用与集成） | `execution`；`apps/*`（`cli`、`inspector`、`reference`）                                                                                                                                                               |

## 包职责

### Tier 0 — Domain Foundation

- **core**：零外部依赖的通用原语——`invariant`/`UxqError`、`digest`/`sha256`、`newId`、`parseId`/`parseTimestamp`、时钟。
- **contracts**：唯一契约权威来源。Schema 校验注册表（`registry.ts`）、领域不变量（`invariants.ts`）、完整性断言（`integrity.ts`）、状态机（`transitions.ts`）、维度目录（`dimension-catalog.ts`）、能力清单（`capabilities.ts`）、扩展机制（`extensions.ts`）、迁移桥接（`migrations.ts`）。

### Tier 1 — Evaluation Domain

- **measurement**：采样与观测聚合原语。
- **metrics**：指标计算与测量有效性（`validity.ts`，UXQ-IMP-02-04）。
- **rules**：规则表达式求值与判定。
- **tasks**：任务流执行核验。
- **evidence**：证据领域对象、来源链与追溯（`provenance.ts`，UXQ-IMP-02-03）、完整性验证。
- **scoring**：结算、覆盖率、缺失数据策略、评分校准（`calibration.ts`，UXQ-IMP-02-05）。
- **diagnostic**：Finding 生命周期与 FindingTemplate 映射（UXQ-IMP-02-01/02）。
- **browser**：真实浏览器采集与网络策略（重定向安全，UXQ-IMP-01-05）。
- **regression**：基线管理与可比性判定/变化归因（UXQ-IMP-02-06）。
- **reporting**：报告投影与渲染（不重算评分）。
- **cognition / research / accessibility / conformance / tokens / theme / color / geometry**：专项评价能力子域。

### Tier 2 — Application & Integration

- **execution**：编排采集→观测→指标→规则→评分→快照/报告，落盘存储与基线持久化。
- **apps/cli**：命令入口，组合所有领域包；对外契约命令。
- **apps/inspector / apps/reference**：辅助与参考实现。

## 允许的依赖方向矩阵

由 `dependencies.test.ts` 的 `allowed` 与 `tiers` 双表强制：

- `core` → ∅
- `contracts` → core
- 各 Tier 1 包 → { core, contracts }（`measurement` 加自身依赖链、`tasks` 可依赖 `browser`、`theme` 可依赖 `tokens`）
- `execution` → 所有领域包
- `apps/*` → 任意包（不受 `allowed` 限制，但仍受无环与公开入口约束）

## 公开 API 边界（3.1-D）

- 跨包引用只允许使用包名根入口（`@uxq/<pkg>`），禁止深路径导入内部实现。
- 内部实现文件不得经由 `index` 无差别导出；新公共符号须显式在 `index.ts` 声明。
- 公共枚举/状态类型（`RunStatus`、`EvaluationStatus`、`OverallOutcome`、`FindingLifecycleStatus` 等）只在 `contracts` 定义，其他包不得重复定义（测试强制）。

## 循环依赖（3.1-E）

`dependencies.test.ts` 对包依赖图做 DFS 环检测，存在循环即失败，纳入 `pnpm verify` 门禁。

## 变更约束

新增包或调整依赖方向须：

1. 更新本文件的分类与职责；
2. 同步 `dependencies.test.ts` 的 `allowed` 与 `tiers`；
3. 影响评价维度或契约时在 `docs/implementation/decisions.md` 补 ADR（参照 ADR-001 的小节结构）。
