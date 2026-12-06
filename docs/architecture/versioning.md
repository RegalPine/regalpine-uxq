# UXQ 版本发布与兼容性治理（UXQ-IMP-03-05）

> 本文件是版本发布与兼容性治理（计划 3.5）的权威说明。
> 版本判定与 Breaking 检测逻辑由 `packages/contracts/src/versioning.ts` 实现，
> 由 `packages/contracts/tests/versioning.test.ts` 验证；
> 发布流程由 `.github/workflows/release.yml` 自动化（3.5-D）；
> 本文件与上述实现的一致性由 `tests/governance/releaseGovernance.test.ts` 纳入治理门禁。

## 1. 多层版本策略（3.5-A）

UXQ 的评价模型具有业务语义，不能用单一 npm 包版本表达。以下版本层各自独立演进，
每一层都必须是合法的语义化版本（`MAJOR.MINOR.PATCH`），由 `validateVersionManifest` 校验：

| 版本层     | 含义                                                           | 变更触发条件                         |
| ---------- | -------------------------------------------------------------- | ------------------------------------ |
| `product`  | 产品对外发布版本（本仓库 `package.json#version`）              | 一次正式发布                         |
| `schema`   | `schemas/uxq.schema.json` 结构版本                             | 评价结果 JSON 结构变化               |
| `contract` | `packages/contracts` 生成契约（类型 / 枚举 / 状态机）版本      | 领域契约 Shape 变化                  |
| `scoring`  | 评分模型版本（`scoringModelVersion`，UXQ-IMP-01-02 / 02-05）   | 评分算法、覆盖率或校准策略变化       |
| `metric`   | 指标定义与维度目录版本（Dimension Catalog / MetricDefinition） | 指标口径、维度归属或有效性元数据变化 |

各层互不影响：例如仅 `scoring` / `metric` 升级不会推动 `schema` / `contract` 变化。
`compareVersionManifests` 逐层比对，任一 `schema` 或 `contract` 层变化都会标记 `incompatible = true`，
提示需要人工确认历史评价的可读性与可比性。

## 2. Breaking Change 检测（3.5-C）

`diffContractShape(prev, next)` 对同名契约做字段级形状 diff，按下表归类变更级别，
再由 `classifyRelease(level)` 映射到发布号：

| 变更类型              | 兼容性级别          | 建议发布号 |
| --------------------- | ------------------- | ---------- |
| 移除字段              | BREAKING            | MAJOR      |
| 新增必填字段          | BREAKING            | MAJOR      |
| 可选字段变为必填      | BREAKING            | MAJOR      |
| 字段类型变化          | BREAKING            | MAJOR      |
| 枚举删除取值          | BREAKING            | MAJOR      |
| 必填放宽为可选        | BEHAVIORAL_CHANGE   | MINOR      |
| 枚举新增取值          | BEHAVIORAL_CHANGE   | MINOR      |
| 新增可选字段 / 无变化 | BACKWARD_COMPATIBLE | PATCH      |

## 3. 发布流程自动化（3.5-D）

发布由 `.github/workflows/release.yml` 完成，触发方式为推送 `v*` tag 或手动 `workflow_dispatch`。
发布流水线遵循「Release 与 Deployment 分离」及「制品可信来源」原则：

1. **前置门禁**：依次执行 `pnpm contracts:check`、`pnpm typecheck`、`pnpm exec vitest run`、
   `pnpm exec vitest run tests/architecture`、`pnpm build`，任一失败即中止，不合规不发布。
2. **制品关联 Git SHA**：将 `version` / `gitSha`（`GITHUB_SHA`）/ `builtAt` 写入 `release-info.json`，
   连同构建产物打包为 `uxq-dist-<version>.tar.gz`，供下载方核验制品来源。
3. **发布与公告**：上传制品并（仅在 tag 触发时）通过 GitHub Release 发布公告，正文引用版本号与 Git SHA。

版本号与内容摘要（Git SHA）同时记录，弥补「仅有版本号不足以确定制品内容」的缺陷。
已发布版本不可修改；错误版本通过新增补丁版本处置，恢复路径记录于 CHANGELOG。

## 4. 兼容性矩阵（3.5-E）

### 4.1 已知兼容范围

| 制品 / 契约     | 当前版本层 | 兼容声明                                                               |
| --------------- | ---------- | ---------------------------------------------------------------------- |
| 评价结果 Schema | `schema`   | 历史数据以版本化读取 + 兼容迁移脚本（`migrations.ts`）维持可读         |
| 生成契约        | `contract` | 仅向后兼容变更可在同 MAJOR 内合并；BREAKING 需 MAJOR                   |
| 评分模型        | `scoring`  | 跨 `scoring` 版本结果不直接比较（UXQ-IMP-02-05/02-06）                 |
| 指标 / 维度目录 | `metric`   | 口径变化触发回归可比性标注（COMPARABLE_WITH_CAVEATS / NOT_COMPARABLE） |

### 4.2 Host Runtime 与 Extension API 兼容矩阵

扩展（`extensions.ts` 的 Capability Registry）依据 semver 声明兼容性，不兼容扩展不得静默加载：

| Host Runtime（contract） | Extension API | 兼容状态             |
| ------------------------ | ------------- | -------------------- |
| 1.x                      | 1.x           | 按兼容规则加载       |
| 2.x                      | 1.x           | 需兼容适配或显式拒绝 |
| 2.x                      | 2.x           | 按新契约验证后加载   |

不兼容时须说明：不兼容原因、所需升级版本、是否存在兼容适配器、是否影响历史评价。

## 5. 变更约束

新增或调整版本层、Breaking 检测规则、发布流水线时须同步：

1. 更新本文件的矩阵与说明；
2. 同步 `versioning.ts` 及其测试；
3. 在 CHANGELOG 的 `[Unreleased]` 追加结构化条目并关联规范编号；
4. 影响契约或评价模型时在 `docs/implementation/decisions.md` 补 ADR（参照 ADR-001 的小节结构）。
