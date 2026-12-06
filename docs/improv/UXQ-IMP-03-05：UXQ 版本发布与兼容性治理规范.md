# UXQ-IMP-03-05：UXQ 版本发布与兼容性治理规范

**文档编号**：UXQ-IMP-03-05  
**文档名称**：UXQ 版本发布与兼容性治理规范  
**英文名称**：UXQ Release and Compatibility Governance Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：发布工程规范 / 版本兼容性规范 / 软件供应链治理规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范
- UXQ-IMP-01-03：缺失数据处理与评分完整性规范
- UXQ-IMP-01-04：评分聚合与重复计分防护规范
- UXQ-IMP-01-05：浏览器网络访问与重定向安全规范
- UXQ-IMP-01-06：CI/CD 质量门禁与测试治理规范
- UXQ-IMP-02-01：Diagnostic Finding 生命周期规范
- UXQ-IMP-02-02：FindingTemplate 与诊断置信度规范
- UXQ-IMP-02-03：Evidence Provenance 证据溯源规范
- UXQ-IMP-02-04：UX Metric 测量有效性规范
- UXQ-IMP-02-05：UX 评价评分校准规范
- UXQ-IMP-02-06：UX 回归评价与结果可比性规范
- UXQ-IMP-03-01：UXQ 包架构与依赖治理规范
- UXQ-IMP-03-02：UXQ 评价能力扩展机制规范
- UXQ-IMP-03-03：AI 辅助诊断与改进建议规范
- UXQ-IMP-03-04：UX Quality Dashboard 与治理流程规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 是由多个 Package、Application、Integration、Schema 和 Agent Skill 组成的 Monorepo 工程。

随着项目不断演进，需要同时管理不同层次的版本：

- npm Package Version。
- Workspace Package Dependency Version。
- Public API Version。
- Schema Version。
- Contract Version。
- Extension API Version。
- Capability Contract Version。
- Metric Definition Version。
- Dimension Catalog Version。
- Measurement Protocol Version。
- ScoringPolicy Version。
- Calibration Profile Version。
- FindingTemplate Version。
- Prompt Version。
- Evaluation Definition Version。
- CLI Version。
- Inspector Version。
- UXQ Product Release Version。

这些版本对象具有不同的演进周期和兼容性要求。

如果只使用一个整体版本号，可能出现：

1. 一个 Package 的破坏性变化被隐藏在另一个整体版本号中。
2. 不同 Package 的发布节奏受到不必要的限制。
3. Schema 发生变化，但消费者没有收到兼容性提示。
4. Extension API 升级导致第三方扩展无法正常运行。
5. ScoringPolicy 变化影响历史评价结果解释。
6. Metric Definition 更新导致前后评价口径不一致。
7. CLI 输出结构变化破坏脚本。
8. Workspace 内部依赖版本不一致。
9. 发布制品与 Git Source 无法建立可信关联。
10. 错误发布后无法确定恢复路径。

因此，需要建立统一的 UXQ Release Governance Framework。

### 1.2 规范目标

本规范定义：

1. Release Architecture。
2. Package Versioning。
3. Semantic Versioning。
4. Independent Package Versioning。
5. Workspace Release Strategy。
6. Product Release Train。
7. Public API Compatibility。
8. Schema Evolution。
9. Extension API Compatibility。
10. Capability Contract Compatibility。
11. Evaluation Definition Versioning。
12. Data Migration。
13. Deprecation Policy。
14. Release Channel。
15. Release Notes。
16. Changelog Governance。
17. Artifact Provenance。
18. SBOM。
19. Supply Chain Security。
20. Release Validation。
21. Rollback Strategy。
22. Historical Compatibility。

### 1.3 核心目标

建立能够支持持续演进的发布体系，使 UXQ：

- 各 Package 可以独立演进。
- 相关 Package 能够协调发布。
- 公共 API 具有明确兼容性。
- Schema 和历史数据可以安全演进。
- Extension 可以判断自身是否兼容。
- 评价模型变化能够被识别。
- 发布制品具有完整来源记录。
- 错误版本可以及时处置。
- 历史评价能够继续读取和解释。
- 产品级发布具有一致的验收流程。

### 1.4 核心原则

**版本号表达兼容性承诺，Release 表达经过验证的交付结果。**

二者相关，但不能混为一体。

---

## 2. Release Architecture 总体架构

### 2.1 发布治理的三个层次

UXQ 应将发布治理分为三个层次。

#### L1：Package Release

管理单个 npm Package 的：

- Version。
- Public API。
- Dependencies。
- Build Artifact。
- Changelog。
- Publish Status。

#### L2：Product Release

管理一组相关 Package 和应用组成的 UXQ 产品版本。

例如：

- Core Package Set。
- Evaluation Runtime。
- CLI。
- Inspector。
- Extension Runtime。

#### L3：Ecosystem Release

管理需要跨版本协调的外部生态：

- Extension API。
- Capability Contract。
- Extension SDK。
- Third-Party Extensions。
- Schema Compatibility。
- Integration Compatibility。

### 2.2 总体架构

```text
┌────────────────────────────────────────┐
│            UXQ Product Release          │
│                                        │
│  Release Train / Release Manifest      │
│  Product Validation / Release Notes    │
└─────────────────────┬──────────────────┘
                      |
          +-----------+------------+
          |                        |
          v                        v
┌───────────────────┐   ┌─────────────────────┐
│ Package Release   │   │ Application Release │
│                   │   │                     │
│ Core / Contracts  │   │ CLI                 │
│ Measurement       │   │ Inspector           │
│ Scoring           │   │ Playground          │
│ Browser           │   │ Reference            │
│ Extension         │   │                     │
└─────────┬─────────┘   └──────────┬──────────┘
          |                        |
          +------------+-----------+
                       |
                       v
┌────────────────────────────────────────┐
│         Release Governance Pipeline    │
│                                        │
│ Change Intent / Version Plan           │
│ Compatibility / Build / Tests          │
│ Artifact / SBOM / Provenance            │
│ Publish / Verify / Rollback             │
└─────────────────────┬──────────────────┘
                      |
                      v
┌────────────────────────────────────────┐
│          Release Registry              │
│                                        │
│ Package Versions                       │
│ Product Release Manifest               │
│ Schema Versions                        │
│ Contract Versions                      │
│ Evaluation Model Versions              │
│ Artifact References                    │
└────────────────────────────────────────┘
```

### 2.3 Release Governance

统一治理以下工作：

- 变更识别。
- 版本影响分析。
- 变更意图记录。
- 版本计算。
- 兼容性检查。
- 质量门禁。
- 制品构建。
- 发布审批。
- 制品发布。
- 发布验证。
- 发布公告。
- 异常处理。

### 2.4 Release Registry

Release Registry 应能回答：

- 哪些 Package 已发布？
- 每个 Package 当前版本是什么？
- 某个 Product Release 包含哪些 Package？
- 某个 Extension 支持哪些 API？
- 某个 Schema 是否仍可读取历史数据？
- 某次 Evaluation 使用了哪些模型版本？
- 某个制品来自哪个 Git Commit？
- 某个版本是否已经弃用或撤销？

### 2.5 Release 与 Deployment 分离

Release 表示制品已经发布。

Deployment 表示制品被部署到某个运行环境。

两者不能等同。

例如：

某个 Inspector 版本已经发布，但某个企业环境可能仍在运行上一个版本。

需要分别记录：

- Release Version。
- Deployment Version。
- Runtime Configuration。
- Extension Set。

---

## 3. 版本体系与版本对象

### 3.1 版本体系

UXQ 不得只依赖单个 `version` 字段表达全部版本信息。

必须明确以下版本对象：

| 版本对象                      | 作用                 |
| ----------------------------- | -------------------- |
| Package Version               | npm Package 版本     |
| Product Version               | UXQ 产品级版本       |
| Public API Version            | 公共接口版本         |
| Schema Version                | 数据结构版本         |
| Contract Version              | 契约兼容版本         |
| Extension API Version         | 扩展运行 API 版本    |
| Capability Contract Version   | 能力输入输出契约版本 |
| Metric Definition Version     | 指标语义版本         |
| Dimension Catalog Version     | 维度目录版本         |
| Measurement Protocol Version  | 测量执行协议版本     |
| ScoringPolicy Version         | 评分策略版本         |
| Calibration Profile Version   | 校准配置版本         |
| Evaluation Definition Version | 评价定义版本         |
| Prompt Version                | AI 提示词版本        |

### 3.2 版本身份

每种版本对象必须具备：

- Stable ID。
- Version。
- Status。
- Effective Time（适用时）。
- Compatibility Metadata。
- Change Reference。

### 3.3 版本独立性

不同版本对象不应被强制同步升级。

例如：

修改一个 CLI 参数，不一定要求修改 Measurement Protocol。

修改一个 Prompt，不一定要求升级所有 npm Package。

修改 Dimension Catalog，不一定要求发布一个新的 Browser Package。

### 3.4 版本依赖关系

版本之间可以具有依赖约束。

例如：

```text
Product Release
    |
    +-- Package Versions
    |
    +-- Extension API Version
    |
    +-- Capability Contract Versions
    |
    +-- Schema Versions
    |
    +-- Evaluation Model Versions
    |
    +-- Runtime Environment
```

### 3.5 不可变版本

已经正式发布并被外部消费者使用的版本必须不可变。

需要修改时必须发布新版本。

### 3.6 版本号与内容摘要

仅有版本号不足以确定制品内容。

对于正式发布物，应同时记录：

- Version。
- Artifact Hash。
- Source Revision。
- Build Reference。
- Provenance Reference。

---

## 4. Semantic Versioning 语义化版本规范

### 4.1 基本格式

正式 Package Version 采用：

`MAJOR.MINOR.PATCH`

例如：

- `1.0.0`
- `1.1.0`
- `1.1.1`
- `2.0.0`

### 4.2 MAJOR

当公共 API 出现不兼容变化时，升级 MAJOR。

例如：

- 删除公开导出。
- 修改公开方法签名，导致已有调用失败。
- 改变公开类型语义。
- 删除已承诺支持的配置字段。
- 修改 Extension API 的必需方法。
- 修改公开 CLI 参数且旧用法失效。
- 改变公开 JSON 输出结构，导致已有消费者无法解析。
- 改变公开错误协议且影响消费者处理逻辑。

### 4.3 MINOR

当增加向后兼容功能时，升级 MINOR。

例如：

- 新增公共方法。
- 新增可选配置。
- 新增独立能力。
- 新增兼容的 CLI 命令。
- 新增向后兼容的 Schema 字段。
- 新增可选 Extension Capability。
- 新增新的 Report Format。

### 4.4 PATCH

当进行向后兼容修复时，升级 PATCH。

例如：

- 修复计算错误。
- 修复边界条件。
- 修复不影响公共语义的内部缺陷。
- 修复构建问题。
- 修复符合原契约的实现错误。

### 4.5 版本升级判断

必须基于公共 API 和实际消费者影响判断。

不能仅根据修改文件数量确定版本升级类型。

### 4.6 Public API 定义

每个可发布 Package 必须具有明确的 Public API。

包括：

- Exported Functions。
- Exported Classes。
- Exported Interfaces。
- Exported Types。
- Exported Constants。
- Runtime Behavior。
- Configuration Contract。
- Supported Events。
- Documented Error Behavior。

公开 API 不仅是 `index.ts` 中导出的类型，也包含公开文档承诺的行为。

### 4.7 类型兼容性

TypeScript 公共类型属于 Public API。

以下变化需要进行兼容性分析：

- 必填字段变成可选字段。
- 可选字段变成必填字段。
- 属性类型变化。
- Generic 约束变化。
- Function Parameter 变化。
- Return Type 变化。
- Enum 或 Union 变化。
- 类型导出删除。
- Discriminated Union 语义变化。

### 4.8 Enum 扩展

向公开 Enum 或封闭 Union 添加值，可能使消费者的穷尽匹配代码失效。

因此：

- 新增值必须进行消费者影响分析。
- 不能默认认定为完全兼容。
- 需要采用的开放扩展模式必须提前在契约中定义。
- 对无法保证兼容的消费者，按破坏性变化治理。

### 4.9 Major Version Zero

处于 `0.x` 阶段时，API 尚未承诺完全稳定。

但仍然必须记录重要变化。

不能因为版本是 `0.x`，就忽略类型、安全和数据兼容性测试。

### 4.10 Pre-release Version

预发布版本可以使用：

- `alpha`。
- `beta`。
- `rc`。

例如：

- `1.0.0-alpha.1`
- `1.0.0-beta.2`
- `1.0.0-rc.1`

预发布版本不能被误认为稳定发布。

### 4.11 Build Metadata

可以使用 Build Metadata 记录构建信息。

但 Build Metadata 不应该替代唯一制品摘要或 Git Revision。

### 4.12 已发布版本不可修改

已经发布的 Package Version 不能重新打包成不同内容后再次发布同一个版本。

即使新内容只是修复一个文件，也必须增加新版本。

---

## 5. Package Versioning 策略

### 5.1 独立版本策略

UXQ 默认采用 Package Independent Versioning。

每个可发布 Package 根据自身公共 API 的变化独立升级。

例如：

```text
@uxq/core          1.3.0
@uxq/contracts     1.4.0
@uxq/measurement   1.2.1
@uxq/scoring       1.5.0
@uxq/browser       1.1.2
@uxq/diagnostic    1.3.0
```

上面只是版本组织示例，不表示仓库当前版本状态。

### 5.2 不采用全量 Lockstep

不建议所有 Package 每次发布都统一升级同一个版本号。

原因：

- Package 职责不同。
- API 变化频率不同。
- 依赖范围不同。
- 消费者不同。
- 发布风险不同。

### 5.3 固定版本组

对于确实紧密耦合、必须共同发布的 Package，可以建立 Fixed Version Group。

例如：

- 由同一生成流程产生且必须完全匹配的运行时和绑定包。
- 无法独立消费的底层二进制与适配包。

加入固定版本组必须说明理由。

不能将所有 Package 机械地放入同一个版本组。

### 5.4 Package Release Matrix

建议建立：

| Package            | Version Policy  | Publish Policy     |
| ------------------ | --------------- | ------------------ |
| `@uxq/core`        | Independent     | 按 API 变更发布    |
| `@uxq/contracts`   | Independent     | 按契约变化发布     |
| `@uxq/measurement` | Independent     | 按测量 API 发布    |
| `@uxq/scoring`     | Independent     | 按评分 API 发布    |
| `@uxq/evidence`    | Independent     | 按证据 API 发布    |
| `@uxq/diagnostic`  | Independent     | 按诊断 API 发布    |
| `@uxq/regression`  | Independent     | 按回归 API 发布    |
| `@uxq/browser`     | Independent     | 按适配器 API 发布  |
| `@uxq/execution`   | Independent     | 按运行时 API 发布  |
| Applications       | Product Version | 按产品发布流程交付 |
| Integrations       | Independent     | 按集成 API 发布    |

该矩阵是目标策略。

实际是否公开发布仍需依据 Package 的 `private`、依赖和发布属性逐个核验。

### 5.5 私有 Package

私有 Workspace Package 也应有明确内部版本策略，尤其是被多个包依赖时。

但不要求所有私有包都发布到 npm。

### 5.6 内部依赖

Workspace 内部依赖必须采用明确的 Workspace Protocol。

例如：

```json
{
  "dependencies": {
    "@uxq/core": "workspace:*",
    "@uxq/contracts": "workspace:*"
  }
}
```

发布时必须验证 Workspace Protocol 能正确转换为消费者可解析的依赖范围。

### 5.7 依赖版本传播

如果被依赖 Package 发布了不兼容变化，需要分析所有直接和间接消费者。

但不应仅因为底层 Package PATCH 升级，就无条件重发所有上层 Package。

是否需要升级消费者，取决于：

- 依赖范围。
- 实际兼容性。
- 构建产物是否需要更新。
- 上层 Package 是否重新打包。
- 运行时是否存在行为变化。

### 5.8 Package Ownership

每个重要 Package 应有明确维护责任人或责任团队。

维护责任应覆盖：

- API。
- 版本。
- 发布。
- 缺陷。
- 安全问题。
- 废弃通知。

---

## 6. Product Release Train 产品级发布

### 6.1 目标

独立 Package Version 不代表产品层面可以缺少统一发布管理。

UXQ 应建立 Product Release Train。

### 6.2 定义

Product Release Train 是对一组经过集成验证的 Package、Application 和 Runtime 版本进行统一交付的管理机制。

### 6.3 Product Release

一个 Product Release 应明确：

- Product Release ID。
- Product Version。
- Release Date。
- Git Commit。
- Package Set。
- Application Set。
- Extension API Version。
- Schema Set。
- Evaluation Model Set。
- Supported Runtime。
- Release Notes。

### 6.4 Product Version

建议使用独立产品版本：

`UXQ Product Version`

其含义是整个产品交付组合的版本，而不是某一个 npm Package 的版本。

### 6.5 Package 与 Product Version

例如：

```text
UXQ Product Release: 2.0.0

Packages:
  @uxq/core          1.4.0
  @uxq/contracts     1.6.0
  @uxq/measurement   1.3.2
  @uxq/scoring       2.0.0
  @uxq/evidence      1.5.0
  @uxq/diagnostic    1.7.0
  @uxq/browser       1.3.0
  @uxq/execution     1.8.0

Applications:
  uxq-cli            2.0.0
  uxq-inspector      2.0.0
```

这说明一个 Product Release 可以包含不同版本号的 Package。

### 6.6 Release Manifest

每个正式 Product Release 必须有机器可读的 Release Manifest。

它是本次交付内容的权威清单。

### 6.7 Release Train

可以按照固定周期或功能成熟度组织发布。

建议支持：

- Continuous Release。
- Scheduled Release。
- Coordinated Release。
- Hotfix Release。

### 6.8 Continuous Release

适用于独立且兼容的 Package。

### 6.9 Scheduled Release

适用于具有固定发布节奏的产品版本。

### 6.10 Coordinated Release

适用于多个 Package、应用和 Extension API 需要协同升级的场景。

### 6.11 Hotfix Release

适用于已发布版本的关键缺陷或安全修复。

### 6.12 发布边界

不要求所有 Package 每次 Product Release 都必须升级。

只要其版本和依赖仍满足兼容性要求，就可以保持原版本。

---

## 7. Release Channel 发布通道

### 7.1 通道定义

UXQ 应支持：

- STABLE。
- ALPHA。
- BETA。
- RC。
- CANARY（适用时）。

### 7.2 STABLE

正式稳定版本。

只有通过发布质量门禁和审批的制品才可以进入 Stable。

### 7.3 ALPHA

早期功能验证。

允许存在尚未稳定的 API，但必须明确风险。

### 7.4 BETA

功能已经基本完整，进入较广范围验证。

### 7.5 RC

候选正式版本。

除非发现阻断问题，否则不应继续进行高风险功能变更。

### 7.6 CANARY

用于有限范围试用的版本通道。

其使用范围和回退策略必须明确。

### 7.7 Dist Tag

npm Distribution Tag 可以用于区分不同发布通道。

例如：

- `latest`。
- `next`。
- `beta`。
- `canary`。

标签变化不能改变已发布版本内容。

### 7.8 通道升级

Alpha 到 Beta、Beta 到 RC、RC 到 Stable 必须经过相应验证。

### 7.9 通道限制

不允许把不兼容的预发布版本错误地标记成 Stable。

### 7.10 通道隔离

不同发布通道必须具有明确的版本选择和依赖解析规则。

消费者不能在不知情的情况下从稳定通道升级到预发布通道。

---

## 8. Release Management 工具治理

### 8.1 工具目标

版本计算和变更记录应尽量自动化。

UXQ 不应依赖开发人员手动修改多个 Package Manifest 并自行推测依赖影响。

### 8.2 支持的方案

对于 pnpm Monorepo，可以考虑：

- Changesets。
- pnpm Workspace 原生 Versioning。

两者均可以承担变更意图、版本更新和 Workspace 发布管理职责。

### 8.3 工具选择原则

必须根据仓库实际锁定的 pnpm 版本和 CI 环境确认可用能力。

不能因为当前 pnpm 官方文档提供某项能力，就假设仓库现有 pnpm 版本已经支持。

### 8.4 单一版本权威

正式工程中只能有一套权威版本计算流程。

如果选择 Changesets：

- Changesets 负责变更意图。
- Changesets 负责版本计划。
- Changesets 负责 Changelog 更新。
- 发布流程由明确的 CI Job 完成。

如果选择 pnpm 原生 Versioning：

- 使用其兼容的变更意图文件。
- 统一执行版本计划和版本更新。
- 由相应 Workspace 配置控制依赖传播。
- 发布由统一发布工作流完成。

不得让两个工具同时修改相同 Package 的版本号或 Changelog。

### 8.5 推荐策略

对于采用 Changesets 的工程，可以使用：

```bash
pnpm changeset
pnpm changeset status
pnpm changeset version
pnpm -r build
pnpm test
pnpm changeset publish
```

以上命令为采用 Changesets 时的示例流程。

对于已锁定版本支持原生 Workspace Versioning 的工程，也可以采用对应的 pnpm 原生命令，但必须独立验证其版本计算和发布语义。

### 8.6 Change Intent

每一个影响可发布 Package 的重要变更，都应声明变更意图。

示例：

```markdown
---
'@uxq/measurement': minor
'@uxq/execution': patch
---

Added an additional measurement result validation capability.
```

### 8.7 变更类型审查

Change Intent 中的 MAJOR、MINOR、PATCH 必须与实际 API 变化一致。

不能只根据开发人员主观判断。

### 8.8 无需发布的变化

纯文档、测试或内部重构，如果没有影响公共 API 和消费者行为，可以不升级 Package Version。

但仍然必须通过相应测试。

### 8.9 发布预览

正式执行版本更新前，应先生成 Version Plan。

预览必须显示：

- 哪些包将升级。
- 目标版本。
- 变更类型。
- 依赖传播。
- 固定版本组变化。
- 可能的 Breaking Change。

### 8.10 版本计划审批

重要 Major Release 必须进行额外审查。

---

## 9. Public API Compatibility

### 9.1 目标

确保 Package 的升级不会在没有明确版本声明的情况下破坏消费者。

### 9.2 API 清单

每个可发布 Package 应维护或生成 Public API 清单。

包括：

- Public Export。
- Function Signature。
- Class Signature。
- Public Type。
- Configuration Interface。
- Runtime Contract。
- Supported Error。
- Public Events。

### 9.3 API Extraction

可以通过 API Report、Type Declaration 或等价工具生成公共 API 基线。

### 9.4 API Diff

发布前应比较：

- 当前版本 API。
- 上一个正式版本 API。
- 新增 API。
- 删除 API。
- 类型变化。
- 参数变化。
- 导出变化。

### 9.5 Breaking Change

以下情况通常应视为 Breaking Change：

- 删除公开导出。
- 修改参数语义。
- 修改返回结果结构。
- 将可选字段改为必填。
- 删除已支持的配置。
- 改变公开行为。
- 修改错误码含义。
- 改变必要运行环境。
- 修改公开类的继承与构造行为。

### 9.6 行为兼容性

API 签名相同并不保证行为兼容。

例如：

旧版本允许空数组输入，新版本改为抛出错误。

虽然函数签名没有变化，但对消费者而言属于行为变化，需要进行兼容性分析。

### 9.7 类型兼容性

必须关注 TypeScript 使用者的实际编译和运行行为。

### 9.8 Internal API

内部 API 可以在不影响公共接口的情况下重构。

但必须确保没有外部消费者通过深层导入依赖它。

遵循 UXQ-IMP-03-01。

### 9.9 API Baseline

正式发布后应保存对应 Public API Baseline。

未来发布必须能够与其进行比较。

### 9.10 Compatibility Report

兼容性报告必须说明：

- API Changes。
- Breaking Changes。
- Deprecations。
- Consumer Impact。
- Migration Requirements。
- Compatibility Decision。

---

## 10. Schema Evolution 数据契约演进

### 10.1 目标

UXQ 必须保证 JSON Schema 和关联数据结构能够安全演进。

### 10.2 Schema 类型

至少区分：

- Public API Schema。
- Evaluation Schema。
- Evidence Schema。
- Finding Schema。
- Metric Definition Schema。
- Scoring Schema。
- Extension Manifest Schema。
- Reporting Schema。
- Configuration Schema。

### 10.3 Schema Version

每种正式 Schema 应具有独立版本身份。

### 10.4 兼容性分类

建议分为：

- BACKWARD_COMPATIBLE。
- FORWARD_COMPATIBLE。
- FULLY_COMPATIBLE。
- BREAKING。
- UNKNOWN。

实际兼容性必须根据数据生产者与消费者的行为确定。

### 10.5 向后兼容变化

通常可以采用：

- 新增可选字段。
- 增加有明确默认行为的非关键元数据。
- 新增不影响现有消费者的描述属性。
- 增加独立可选扩展区。

但需要检查实际消费模式。

### 10.6 破坏性变化

通常包括：

- 删除字段。
- 修改字段类型。
- 修改字段语义。
- 修改关键必填条件。
- 修改 Enum 语义。
- 修改默认值，导致历史结果解释变化。
- 修改单位或测量尺度。

### 10.7 Enum 演进

为公开 Enum 添加新值时，必须考虑消费端是否采用封闭分支和穷尽处理。

可以提前使用 Unknown 或 Extension Value 机制，但不能在已经承诺封闭语义的契约中静默扩展。

### 10.8 未知字段

消费者对非关键未知字段，应根据契约策略决定忽略、保留或拒绝。

不能采用一条规则处理所有 Schema。

### 10.9 Schema Registry

应建立 Schema Registry 或等价目录。

每个 Schema 必须具备：

- Schema ID。
- Schema Version。
- Source。
- Compatibility Status。
- Effective Version。
- Migration Reference。

### 10.10 生成类型

TypeScript 类型必须从正式权威 Schema 生成，或通过明确的契约治理流程保证同步。

不能出现 Schema 与 TypeScript 类型长期漂移。

### 10.11 Schema Compatibility Tests

必须对每个重要 Schema 执行：

- 新旧结构对比。
- 历史样本解析。
- 缺失字段处理。
- 未知字段处理。
- 类型边界。
- 默认值。
- 语义变化审查。

---

## 11. Extension API 与 Capability Contract 兼容性

### 11.1 版本分离

必须分离：

- Extension Package Version。
- Extension API Version。
- Capability Contract Version。
- Provider Version。

这些版本不应共用一个数字。

### 11.2 Extension API Version

表示宿主与扩展之间的基础运行交互协议。

### 11.3 Capability Contract Version

表示单个能力输入输出和执行语义。

### 11.4 Provider Version

表示某个 Provider 实现本身的版本。

### 11.5 Extension Version

表示扩展整体的 Package 或分发版本。

### 11.6 兼容性检查

扩展加载时必须检查：

- Host API Version。
- Capability Contract Version。
- Provider Version。
- Required Capability。
- Runtime Version。
- Permission Profile。

### 11.7 兼容性矩阵

应维护 Host 与 Extension API 的兼容矩阵。

例如：

| Host Runtime | Extension API | 兼容状态           |
| ------------ | ------------- | ------------------ |
| 1.x          | 1.x           | 按兼容规则         |
| 2.x          | 1.x           | 需要兼容适配或拒绝 |
| 2.x          | 2.x           | 按新契约验证       |

以上仅为结构示例。

### 11.8 不兼容处理

不兼容扩展不得静默加载。

应说明：

- 不兼容原因。
- 所需升级版本。
- 是否存在兼容适配器。
- 是否影响历史评价。

### 11.9 Extension SDK

SDK 升级必须明确其支持的 Host API 和 Capability Contract 版本。

### 11.10 Extension Migration Guide

Extension API 发生重大变化时，应提供：

- 旧接口。
- 新接口。
- 删除内容。
- 替代方式。
- 迁移步骤。
- 兼容性测试方法。

### 11.11 版本支持政策

应明确：

- 当前支持的 Extension API。
- 旧版本的维护期限。
- 迁移窗口。
- 停止支持时间。

不得无限期保留所有旧版本 API。

---

## 12. Evaluation Model Versioning

### 12.1 核心要求

UXQ 的评价模型是具有业务语义的数据对象，不应只使用 npm Package Version 管理。

### 12.2 必须独立版本化的对象

至少包括：

- Dimension Catalog。
- Metric Definition。
- Measurement Protocol。
- FindingTemplate。
- ScoringPolicy。
- Calibration Profile。
- Regression Threshold。
- Evaluation Definition。
- Report Schema。
- AI Prompt。
- Extension Capability Definition。

### 12.3 Metric Definition Version

当构念、操作性定义、观察变量或测量含义发生实质变化时，必须升级 Metric Definition Version。

### 12.4 Measurement Protocol Version

测量执行方式、步骤、采集边界或误差处理发生实质变化时，必须升级 Protocol Version。

### 12.5 ScoringPolicy Version

发生以下变化时，应升级：

- Metric Weight。
- Dimension Weight。
- Required Metric。
- Required Dimension。
- Coverage Threshold。
- Aggregation Rule。
- 缺失处理方式。

### 12.6 Calibration Profile Version

发生以下变化时，必须独立升级：

- 评分锚点。
- Mapping Function。
- 权重校准依据。
- Threshold。
- Reference Dataset。
- Calibration Method。

### 12.7 Prompt Version

提示词语义发生变化时，必须升级。

Prompt 版本不得与模型版本混为一体。

### 12.8 Evaluation Definition Version

当评价使用的指标集合、任务配置或流程编排变化时，应升级评价定义。

### 12.9 评价版本组合

正式 Evaluation Snapshot 必须保存其使用的全部重要模型版本。

### 12.10 语义变化与软件补丁分离

一个 Package 的 PATCH Release 并不代表其所有 Metric Definition 或 ScoringPolicy 都可以保持不变。

反过来，一个 Metric Definition 变更也不一定需要升级所有相关 npm Package。

必须分别治理。

---

## 13. 数据迁移与历史兼容

### 13.1 建立目标

UXQ 必须在模型持续演进的同时，保留历史 Evaluation、Evidence、Finding、Score 和 Comparison 的可解释能力。

### 13.2 历史数据原则

历史数据必须保留：

- 原始 Schema Version。
- 原始模型 Version。
- 原始 Evaluation Snapshot。
- 原始 Evidence References。
- 原始评分和校准版本。

### 13.3 不可静默迁移

不能在加载历史数据时无记录地修改其业务语义。

所有重要迁移必须有明确来源、目标版本和转换规则。

### 13.4 Migration Definition

每个正式迁移应定义：

- Migration ID。
- Source Version。
- Target Version。
- Migration Version。
- Migration Logic。
- Preconditions。
- Postconditions。
- Validation Rules。
- Rollback Strategy。

### 13.5 迁移方式

支持：

**READ-TIME UPCAST**

读取历史数据时，在内存中转换成当前可消费结构。

原始持久化记录保持不变。

**OFFLINE MIGRATION**

通过正式迁移任务改变持久化数据结构。

必须在执行前备份、验证和记录。

**DUAL-READ**

在迁移窗口内同时支持旧结构和新结构读取。

**DUAL-WRITE**

在有明确一致性方案的场景下，短期写入两种结构。

必须防止双写不一致。

### 13.6 推荐策略

历史 Evaluation Snapshot 优先采用不可变存储和受控读取转换。

对于长期保留的业务对象，应根据性能和维护成本选择迁移方式。

### 13.7 迁移幂等性

正式 Migration 应当具备可验证的幂等性。

重复执行不能造成重复数据或不可预测的状态变化。

### 13.8 迁移验证

迁移后必须验证：

- Schema Validity。
- Field Integrity。
- Reference Integrity。
- Value Semantics。
- Relationship Integrity。
- Historical Query。
- Scoring Interpretation。

### 13.9 迁移失败

迁移失败必须能够：

- 定位失败记录。
- 保留失败原因。
- 阻止错误结果进入正式查询。
- 按计划恢复。
- 继续处理未完成数据。

### 13.10 旧版本读取

对于已弃用但仍需读取的历史结构，可以保留专用 Reader。

旧版本写入能力应当根据风险逐步关闭。

### 13.11 迁移与重新评分

Schema Migration 不等于 Score Recalculation。

重新评分必须执行独立的评分和校准流程，生成新的结果记录。

### 13.12 历史重算

需要用新版本模型重新评价历史数据时，应保留：

- Original Result。
- Recalculated Result。
- Original Model Version。
- Current Model Version。
- Recalculation Reason。
- Transformation Evidence。

遵循 UXQ-IMP-02-06。

---

## 14. Deprecation Policy 废弃治理

### 14.1 目标

为即将停止支持的 API、Package、Schema 和 Extension Contract 提供明确迁移路径。

### 14.2 废弃对象

可以包括：

- Public API。
- Package。
- Configuration Field。
- CLI Command。
- Schema Field。
- Extension API。
- Capability Contract。
- Evaluation Model。
- Report Format。

### 14.3 废弃状态

建议采用：

- ACTIVE。
- DEPRECATED。
- UNSUPPORTED。
- RETIRED。

### 14.4 DEPRECATED

表示不再推荐新增使用，但在规定窗口内继续支持。

### 14.5 UNSUPPORTED

表示不再提供常规维护，但可能仍能通过兼容机制使用。

### 14.6 RETIRED

正式停止支持。

不能再作为新的正式消费者依赖。

### 14.7 废弃声明

必须说明：

- Deprecated Version。
- Reason。
- Replacement。
- Migration Guide。
- Support Window。
- Removal Version。
- Risk。

### 14.8 废弃期限

公共 API 应提供合理迁移窗口。

具体时间由产品版本策略和消费者影响决定，不为所有对象设定同一个固定期限。

### 14.9 废弃通知

可以通过：

- Changelog。
- Release Notes。
- API Documentation。
- CLI Warning。
- Inspector Warning。
- Extension Compatibility Report。

通知消费者。

### 14.10 移除门禁

正式移除之前，应检查：

- 是否仍有活跃消费者。
- 是否存在未完成迁移。
- 是否影响历史数据读取。
- 是否影响公开 Extension。
- 是否影响 CI/CD。

### 14.11 历史读取例外

某个数据格式停止写入后，不代表必须立即停止读取所有历史记录。

对于历史数据，必须保留合理读取或转换能力。

---

## 15. Changelog 与 Release Notes

### 15.1 Changelog 目标

每个发布版本都必须能够回答：

- 发生了哪些变化？
- 哪些功能新增？
- 修复了哪些问题？
- 是否存在 Breaking Change？
- 消费者是否需要迁移？
- 哪些内容已经废弃？

### 15.2 Changelog 分类

建议使用：

- Added。
- Changed。
- Fixed。
- Deprecated。
- Removed。
- Security。
- Migration。
- Compatibility。

### 15.3 Package Changelog

可发布 Package 应保留与自身版本相匹配的 Changelog。

### 15.4 Product Release Notes

Product Release Notes 从 Package Changelogs 和应用变更中汇总。

不能简单复制所有 Package 的完整变更列表，而应提供面向产品使用者的说明。

### 15.5 Breaking Changes

必须独立列出。

至少说明：

- 旧行为。
- 新行为。
- 受影响消费者。
- 替代方式。
- 迁移步骤。

### 15.6 模型变更说明

评价模型变化必须披露：

- Metric Definition Changes。
- ScoringPolicy Changes。
- Calibration Changes。
- Schema Changes。
- Compatibility Impact。

### 15.7 AI 相关变更

应明确模型 Provider、Prompt、Tool Contract 和诊断输出语义的变化。

### 15.8 Changelog Automation

可以由 Change Intent 自动生成初稿。

但是正式 Changelog 必须经过发布审查。

自动生成的文字不能替代兼容性说明。

### 15.9 Changelog 不可变性

已发布版本的 Changelog 不应被静默修改。

如需更正，必须保留更正记录。

---

## 16. Release Artifact 制品管理

### 16.1 制品定义

Release Artifact 是正式发布流程产生的可交付文件。

包括：

- npm Package Tarball。
- CLI Bundle。
- Inspector Bundle。
- Schema Bundle。
- Extension Package。
- Documentation Artifact。
- 容器镜像（适用时）。

### 16.2 制品构建唯一性

正式发布应当采用经过验证的构建产物。

应避免在不同阶段重复构建不同内容却使用相同版本号。

建议采用：

```text
Source Revision
      |
      v
Build
      |
      v
Artifact Validation
      |
      v
Artifact Hash
      |
      v
Artifact Attestation
      |
      v
Publish
      |
      v
Post-Publish Verification
```

### 16.3 Build Once, Promote Many

对于相同版本向不同环境推广时，优先使用同一已验证制品。

不能为了部署到另一个环境就重新构建一个内容不一致的同版本制品。

### 16.4 Artifact Metadata

每个正式制品必须记录：

- Artifact ID。
- Artifact Name。
- Package Version。
- Product Release ID。
- Source Revision。
- Build Workflow。
- Build Environment。
- Dependency Lockfile。
- Build Timestamp。
- Content Hash。
- Provenance Reference。

### 16.5 Hash

建议对制品计算 SHA-256 或组织认可的强哈希摘要。

Hash 用于识别制品内容变化。

不能单独证明制品的来源真实性。

### 16.6 Artifact Integrity

下载或部署前应验证摘要。

不匹配时必须拒绝使用。

### 16.7 不可变制品

正式发布制品应当进入不可覆盖的制品存储或正式 Registry。

### 16.8 制品保留

应根据制品类型确定保留策略。

正式版本应保留足够信息以支持：

- 历史安装。
- 安全审查。
- 回滚。
- 故障复现。
- 供应链审计。

---

## 17. SBOM 与软件供应链安全

### 17.1 SBOM 定义

Software Bill of Materials 用于描述软件制品的组件和依赖组成。

### 17.2 适用范围

对于正式可发布制品，应根据发布风险和部署场景生成 SBOM。

### 17.3 SBOM 内容

至少应包括适用的：

- Package Name。
- Package Version。
- Dependency Relationship。
- Component Identity。
- License（适用时）。
- Supplier（可识别时）。
- Known Vulnerability Reference（适用时）。

### 17.4 格式

可以采用组织认可的标准格式，例如：

- SPDX。
- CycloneDX。

同一个发布制品应明确其 SBOM 格式和版本。

### 17.5 依赖漏洞检查

发布前应检查直接和传递依赖中的已知漏洞。

对关键漏洞应有阻断或例外审批机制。

### 17.6 License 治理

所有发布依赖必须接受许可审查。

不能只检查第一层依赖。

### 17.7 依赖锁定

正式构建应使用经过审查的锁文件。

不得在正式 Release Pipeline 中无约束地重新解析依赖并产生不可追溯结果。

### 17.8 最低依赖原则

不能仅为了节省发布成本而忽略高风险或不必要的传递依赖。

### 17.9 SBOM 与源码

SBOM 必须关联具体 Release Artifact。

不能只保存一份与实际制品无关的全仓库依赖清单。

### 17.10 安全修复

发现依赖安全问题时，应能够：

- 定位受影响版本。
- 定位受影响 Package。
- 检查使用范围。
- 制定修复版本。
- 记录风险处置。

---

## 18. Build Provenance 与发布可信性

### 18.1 Provenance 目标

Build Provenance 用于记录制品来自何处，以及通过什么过程构建。

### 18.2 需要关联的信息

包括：

- Source Repository。
- Git Commit。
- Release Tag。
- Build Workflow。
- Workflow Run ID。
- Build Runner。
- Build Dependencies。
- Build Inputs。
- Artifact Digest。
- Build Timestamp。

### 18.3 Artifact Attestation

对于支持的环境，可以使用 Artifact Attestation 建立制品来源证明。

### 18.4 SLSA Provenance

可以参考 SLSA Build Provenance 的结构和要求，逐步提高软件构建供应链保障水平。

不应仅凭存在一份 Provenance 文件，就宣称已经达到某个 SLSA 等级。

### 18.5 npm Trusted Publishing

如果 UXQ 使用 npm 发布公开 Package，优先评估基于 OIDC 的 Trusted Publishing。

其目的是减少长期保存的发布写入令牌。

### 18.6 发布凭据

必须避免：

- 将 npm 写入 Token 写入仓库。
- 将长期密钥写入 Workflow 文件。
- 将密钥输出到日志。
- 在不必要的 Job 中授权发布能力。

### 18.7 最小权限

只有实际执行发布的 Workflow 才应具有发布权限。

构建、测试、文档和普通 PR Workflow 不应获得发布写入权限。

### 18.8 自动 Provenance

如果所选 Registry 和 CI 平台支持自动 Provenance，应优先使用官方机制。

具体可用条件应在正式配置时核验。

### 18.9 Provenance 限制

Provenance 表明制品与声明的源码和构建流程之间存在可验证关联。

它不能单独证明：

- 源码没有恶意代码。
- 依赖没有漏洞。
- 构建流程完全安全。
- 发布内容符合全部产品需求。

### 18.10 发布身份

正式发布必须能够确定：

- 哪个工作流执行发布。
- 使用什么身份发布。
- 发布了哪些 Package。
- 对应哪个 Commit。
- 最终发布了什么制品。

---

## 19. Release Pipeline 发布流程

### 19.1 总体流程

正式 Release Pipeline 应包含：

1. Change Collection。
2. Release Planning。
3. Version Calculation。
4. Compatibility Validation。
5. Build Validation。
6. Test Validation。
7. Artifact Generation。
8. SBOM Generation。
9. Provenance Generation。
10. Release Approval。
11. Package Publishing。
12. Product Release Assembly。
13. Post-Release Verification。
14. Release Announcement。
15. Monitoring。

### 19.2 Phase 1：Change Collection

收集：

- Change Intent。
- Package Changes。
- Schema Changes。
- API Changes。
- Security Fixes。
- Documentation Changes。
- Evaluation Model Changes。

### 19.3 Phase 2：Release Planning

生成版本计划：

- Target Versions。
- Changed Packages。
- Dependent Packages。
- Product Release Composition。
- Breaking Change List。
- Migration Requirements。

### 19.4 Phase 3：Compatibility Validation

执行：

- API Compatibility。
- Schema Compatibility。
- Extension API Compatibility。
- Package Dependency Compatibility。
- Historical Data Compatibility。
- CLI Compatibility。

### 19.5 Phase 4：Quality Gates

执行 UXQ-IMP-01-06 定义的质量门禁。

必须确保：

- 必需测试通过。
- 关键浏览器安全测试通过。
- 关键回归测试通过。
- 构建完整。
- 类型检查通过。
- 架构测试通过。
- 治理检查通过。

### 19.6 Phase 5：Build

在受控环境中构建 Release Artifact。

必须记录构建输入和依赖锁定文件。

### 19.7 Phase 6：Artifact Validation

检查：

- Manifest。
- Package Exports。
- Runtime Files。
- Type Declarations。
- Dependencies。
- License。
- Version。
- Artifact Hash。

### 19.8 Phase 7：Security and Provenance

生成：

- SBOM。
- Artifact Hash。
- Build Provenance。
- Attestation（适用时）。

### 19.9 Phase 8：Approval

发布审批应基于：

- Change Summary。
- Compatibility Report。
- Quality Gate。
- Security Report。
- Artifact Validation。
- Migration Plan。
- Rollback Plan。

### 19.10 Phase 9：Publishing

发布制品。

发布步骤必须具备重复执行保护，避免同一版本误发或重复覆盖。

### 19.11 Phase 10：Post-Publish Verification

发布后验证：

- Registry 可访问。
- Package Version 正确。
- Tarball 可下载。
- Manifest 正确。
- Dependencies 可解析。
- Public API 正常。
- 安装和构建测试通过。
- Provenance 可验证（适用时）。

### 19.12 Phase 11：Release Announcement

生成 Package Changelog 和 Product Release Notes。

### 19.13 Phase 12：Monitoring

监控：

- 安装失败。
- 运行时异常。
- API 兼容性问题。
- Extension 加载失败。
- 评价执行失败。
- 用户反馈。
- 安全事件。

---

## 20. Release Gate 发布质量门禁

### 20.1 门禁层次

建议建立四级 Gate：

- G0：Change Readiness。
- G1：Package Readiness。
- G2：Product Release Readiness。
- G3：Supply Chain Readiness。

### 20.2 G0：Change Readiness

必须检查：

- 变更意图完整。
- 影响分析完整。
- 版本升级类型正确。
- 公共 API 已审查。
- 迁移影响已评估。

### 20.3 G1：Package Readiness

必须检查：

- Package Build。
- Typecheck。
- Unit Tests。
- Contract Tests。
- Architecture Tests。
- API Diff。
- Package Exports。
- Package Manifest。

### 20.4 G2：Product Release Readiness

必须检查：

- 集成测试。
- Browser E2E。
- Evaluation Pipeline。
- Scoring Regression。
- Evidence Integrity。
- Extension Compatibility。
- CLI Smoke Tests。
- Inspector Tests。
- Historical Compatibility。

### 20.5 G3：Supply Chain Readiness

必须检查：

- Dependency Audit。
- License Audit。
- SBOM。
- Provenance。
- Artifact Hash。
- Release Credentials。
- Publication Authorization。

### 20.6 阻断策略

关键 Gate 失败时必须阻断发布。

不能通过关闭测试、跳过兼容性检查或隐藏失败报告绕过。

### 20.7 例外策略

例外必须：

- 有审批。
- 有风险记录。
- 有责任人。
- 有有效期限。
- 有缓解方案。
- 可以追溯。

### 20.8 Release Readiness Report

每次正式 Release 必须生成发布准备报告。

报告应明确列出通过、失败、跳过和例外项。

SKIPPED 不能自动等同于 PASS。

---

## 21. Release Manifest 产品发布清单

### 21.1 定义

Release Manifest 是一个 Product Release 的完整组成清单。

### 21.2 核心字段

```typescript
interface ProductReleaseManifest {
  releaseId: string;

  productId: string;

  productVersion: string;

  releaseChannel: string;

  sourceRevision: string;

  releaseDate: string;

  packages: PackageReleaseEntry[];

  applications: ApplicationReleaseEntry[];

  schemas: SchemaReleaseEntry[];

  extensionApiVersion: string;

  capabilityContracts: ContractReleaseEntry[];

  evaluationModels: EvaluationModelEntry[];

  runtimeRequirements: RuntimeRequirement[];

  artifacts: ReleaseArtifactEntry[];

  provenanceReferences: string[];

  sbomReferences: string[];

  releaseNotesReference: string;

  status: 'DRAFT' | 'VALIDATING' | 'APPROVED' | 'RELEASED' | 'DEPRECATED' | 'REVOKED';
}
```

### 21.3 Package Release Entry

每个 Package 至少记录：

- Name。
- Version。
- Registry。
- Artifact Digest。
- Dependency References。
- Public API Version。
- Changelog Reference。

### 21.4 Application Release Entry

每个应用应记录：

- Application Name。
- Version。
- Build ID。
- Package Composition。
- Runtime Requirement。
- Artifact Digest。

### 21.5 Evaluation Model Entry

记录：

- Metric Definition Versions。
- Dimension Catalog Version。
- Measurement Protocol Versions。
- ScoringPolicy Version。
- Calibration Profile Versions。
- FindingTemplate Versions。
- Regression Threshold Versions。

### 21.6 Manifest 不可变

正式 Product Release 发布后，Release Manifest 应冻结。

错误信息需要通过新的修正记录处理。

### 21.7 查询用途

任何历史 Evaluation 都可以关联到对应 Product Release Manifest，帮助解释当时的运行环境与模型组成。

---

## 22. Release Rollback 与异常恢复

### 22.1 核心原则

回滚是恢复服务和消费者可用性的措施。

不能通过修改或覆盖已经发布的 Package Version 来实现回滚。

### 22.2 Package 回滚

如果最新 Package 发布存在问题：

1. 暂停继续发布。
2. 确认受影响版本。
3. 评估消费者影响。
4. 可以将分发标签调整回已知安全版本（适用时）。
5. 发布修复版本。
6. 发布安全公告或迁移通知。
7. 检查相关依赖。

### 22.3 不覆盖已发布版本

不得用重新打包的文件替换已发布版本的原始内容。

需要修复时，发布新版本。

### 22.4 Npm Deprecation

严重问题版本可以通过 Registry 提供的弃用机制标记。

应说明：

- 不推荐使用原因。
- 替代版本。
- 修复方式。
- 风险影响。

### 22.5 Product Rollback

应用部署回滚应恢复到之前验证通过的 Application Artifact 和 Release Manifest。

### 22.6 Schema 回滚

数据结构回滚不能仅通过回退代码完成。

必须考虑：

- 是否已经写入新字段。
- 是否执行过破坏性迁移。
- 是否有新旧版本共同读取。
- 数据是否可以恢复。

优先采用 Expand-Contract Migration，降低数据库结构回滚风险。

### 22.7 Migration Rollback

迁移应优先设计为：

- 向前修复。
- 新版本兼容旧数据。
- 保留原始数据。
- 可审计转换。

不要求所有迁移都能自动反向执行，但必须明确恢复方案。

### 22.8 Extension Rollback

扩展升级失败时：

- 禁用新版本。
- 恢复已批准的旧版本。
- 检查 API 兼容性。
- 保留历史输出和 Evidence。
- 必要时重新执行 Evaluation。

### 22.9 评价模型回滚

ScoringPolicy 和 Calibration Profile 应使用不可变版本。

回滚评价策略时，恢复到已批准的旧版本。

历史结果仍保留其原有模型引用。

### 22.10 回滚验证

回滚完成后必须验证：

- 应用可用。
- Package 依赖正常。
- Schema 可读取。
- Extension 正常。
- Evaluation Pipeline 正常。
- 数据完整性正常。
- 质量门禁恢复。

### 22.11 Release Incident

重大发布事件应创建独立 Incident 记录：

- Incident ID。
- Affected Release。
- Detection Time。
- Impact。
- Root Cause。
- Rollback Action。
- Recovery Result。
- Lessons Learned。

---

## 23. 版本支持与生命周期

### 23.1 生命周期

建议定义：

- DEVELOPMENT。
- PRE_RELEASE。
- ACTIVE。
- MAINTENANCE。
- DEPRECATED。
- UNSUPPORTED。
- RETIRED。

### 23.2 DEVELOPMENT

持续开发，尚未正式发布。

### 23.3 PRE_RELEASE

已经形成可测试版本，但未进入正式稳定使用。

### 23.4 ACTIVE

正式支持和维护。

### 23.5 MAINTENANCE

只接受维护、安全和必要兼容修复。

### 23.6 DEPRECATED

不推荐新项目采用，但仍处于迁移支持期。

### 23.7 UNSUPPORTED

不再提供常规修复和支持。

### 23.8 RETIRED

正式结束生命周期。

### 23.9 支持矩阵

应提供：

- 当前稳定版本。
- 当前预发布版本。
- 支持的 Node.js 范围。
- 支持的 Extension API。
- 支持的 Schema。
- 历史版本维护状态。

### 23.10 兼容性窗口

不同类型对象应有不同支持窗口。

例如：

- npm Package。
- Extension API。
- Schema Reader。
- Evaluation Model。
- CLI Output。
- Inspector API。

不应为它们使用一个不合理的统一期限。

### 23.11 安全维护

对存在已知严重安全风险的旧版本，可以缩短支持期。

需要明确通知受影响用户。

### 23.12 版本查询

UXQ 应能够查询某个版本是否：

- Supported。
- Deprecated。
- Vulnerable。
- Revoked。
- Retired。

---

## 24. CLI 与 Inspector 兼容性

### 24.1 CLI Public Contract

CLI 的公共接口包括：

- Command Names。
- Options。
- Flags。
- Positional Arguments。
- Exit Codes。
- Standard Output。
- Standard Error。
- JSON Output。
- Configuration Files。

### 24.2 CLI Breaking Changes

以下变化需要兼容性审查：

- 删除参数。
- 改变参数默认值。
- 修改 Exit Code 含义。
- 改变 JSON 输出字段结构。
- 修改配置解析语义。
- 修改执行成功和失败的判定条件。

### 24.3 JSON Output

用于脚本自动化的 CLI JSON Output 必须有明确 Schema 或契约版本。

不能在 PATCH Release 中随意删除字段。

### 24.4 CLI Migration

需要提供：

- Deprecated Flag。
- Replacement Flag。
- Migration Notice。
- 新旧输出差异。

### 24.5 Inspector Compatibility

Inspector 必须能够识别其可消费的：

- Evaluation Schema。
- Report Schema。
- Evidence References。
- Finding Version。
- Regression Result。
- Extension Output Contract。

### 24.6 Inspector 与 Runtime

Inspector 不应假设所有历史 Evaluation 都使用当前 Runtime 的模型定义。

需要基于历史 Snapshot 和相应 Schema 读取。

### 24.7 CLI / Inspector 组合

产品发布时应验证 CLI 和 Runtime 的依赖兼容性。

不能仅依靠 Package 安装成功就认定运行时集成兼容。

---

## 25. Release Documentation 文档治理

### 25.1 每次发布必需文档

应具有：

- Release Manifest。
- Package Changelog。
- Product Release Notes。
- Compatibility Report。
- Migration Guide（需要时）。
- Security Notice（需要时）。
- SBOM Reference。
- Provenance Reference。

### 25.2 Migration Guide

存在 Breaking Change 时必须提供迁移说明。

### 25.3 示例验证

文档中的代码示例应尽可能纳入自动化验证。

### 25.4 API Documentation

文档必须与实际 Public API 版本一致。

### 25.5 Historical Documentation

旧版本文档应保留，不能让所有历史版本的链接都自动跳转到最新版本。

### 25.6 Release Notes 审核

正式 Release Notes 必须经人工审查。

必须特别检查：

- Breaking Change 描述。
- 安全修复内容。
- Migration Steps。
- Extension 兼容性。
- 历史数据影响。

---

## 26. 实施分阶段计划

### Phase 1：Package 版本策略建立

交付：

- Package Version Policy。
- SemVer Rules。
- Package Release Matrix。
- Change Intent。
- Release Planning。
- Changelog Policy。

完成标准：

每个可发布 Package 都有明确版本策略，版本升级可以自动规划和审查。

### Phase 2：兼容性治理

交付：

- Public API Baseline。
- API Diff。
- Schema Compatibility。
- Extension API Matrix。
- Capability Contract Compatibility。
- Evaluation Model Version Governance。

完成标准：

发布前可以识别不同接口和模型版本的兼容性风险。

### Phase 3：历史数据与迁移

交付：

- Migration Registry。
- Migration Definition。
- Migration Tests。
- Read-time Upcast。
- Historical Snapshot Compatibility。
- Rollback Plan。

完成标准：

数据模型升级不会破坏历史评价的读取和解释。

### Phase 4：Product Release Train

交付：

- Product Version Policy。
- Product Release Manifest。
- Release Channel。
- Release Pipeline。
- Release Gate。
- Release Approval。

完成标准：

能够将 Package 和 Application 组成可追溯的 Product Release。

### Phase 5：软件供应链治理

交付：

- Artifact Registry。
- Artifact Hash。
- SBOM。
- Build Provenance。
- Trusted Publishing（适用时）。
- Dependency Audit。
- License Audit。

完成标准：

正式制品具备来源、依赖和完整性验证能力。

### Phase 6：发布运营治理

交付：

- Release Monitoring。
- Deprecation Management。
- Release Incident Workflow。
- Rollback Procedure。
- Security Advisory。
- Version Support Matrix。

完成标准：

UXQ 能够处理发布后问题、维护历史版本并持续交付兼容更新。

---

## 27. 实施优先级

### P0：版本和兼容性基础

1. Package Version Policy。
2. Change Intent。
3. SemVer 审查。
4. Public API Baseline。
5. Schema Compatibility。
6. Extension API Compatibility。

### P1：产品级发布

1. Product Release Manifest。
2. Release Train。
3. Release Channels。
4. Release Gate。
5. Release Notes。
6. Application Compatibility。

### P2：历史数据和安全

1. Migration Registry。
2. Historical Snapshot Compatibility。
3. SBOM。
4. Artifact Hash。
5. Provenance。
6. Trusted Publishing。

### P3：长期运营

1. Deprecation Management。
2. Version Support Matrix。
3. Security Advisory。
4. Release Incident。
5. Rollback Automation。
6. Release Dashboard。

### 27.1 实施边界

建议先实现 Package Versioning、Public API Diff 和 Release Manifest。

这些能力稳定以后，再增加复杂的历史数据迁移和多通道发布。

不应一开始就构建完整的企业级 Release Management 平台。

---

## 28. 最终验收标准

| 编号   | 验收项                    | 验收要求                                        |
| ------ | ------------------------- | ----------------------------------------------- |
| REL-01 | Release Architecture      | Package、Product、Ecosystem 三层发布边界明确    |
| REL-02 | Package Version           | 可发布 Package 具有独立版本                     |
| REL-03 | SemVer                    | 版本升级符合公共 API 变化                       |
| REL-04 | Change Intent             | 重要变更具有明确变更意图                        |
| REL-05 | Release Planning          | 版本计划能够预览依赖影响                        |
| REL-06 | Package Dependency        | Workspace 依赖范围合法                          |
| REL-07 | Public API Baseline       | 公共 API 具有版本基线                           |
| REL-08 | API Compatibility         | 发布前执行 API Diff                             |
| REL-09 | Schema Versioning         | Schema 独立版本化                               |
| REL-10 | Schema Compatibility      | Schema 变化具有兼容性结论                       |
| REL-11 | Extension API             | Extension API 和 Capability Contract 独立版本化 |
| REL-12 | Evaluation Model          | 评价模型能够独立版本化                          |
| REL-13 | Historical Compatibility  | 历史 Evaluation 可以正确读取                    |
| REL-14 | Data Migration            | 迁移可验证、可审计                              |
| REL-15 | Deprecation               | 废弃具有通知和迁移窗口                          |
| REL-16 | Release Train             | 产品级版本具有统一组成清单                      |
| REL-17 | Release Channel           | 预发布和稳定通道明确                            |
| REL-18 | Release Notes             | 发布说明完整                                    |
| REL-19 | Release Artifact          | 制品具有唯一身份和摘要                          |
| REL-20 | SBOM                      | 正式制品具有可追溯依赖清单                      |
| REL-21 | Provenance                | 构建来源能够验证                                |
| REL-22 | Supply Chain Security     | 依赖、许可和凭据受到治理                        |
| REL-23 | Release Gate              | 发布前质量门禁通过                              |
| REL-24 | Trusted Publishing        | 发布凭据符合最小权限策略                        |
| REL-25 | Post-Publish Verification | 发布后验证实际制品                              |
| REL-26 | Rollback                  | 发布异常具有恢复策略                            |
| REL-27 | Lifecycle                 | 版本状态和支持期限明确                          |
| REL-28 | CLI Compatibility         | CLI 公共接口兼容性有保障                        |
| REL-29 | Inspector Compatibility   | 历史结果和契约读取兼容                          |
| REL-30 | Release Audit             | 所有重要发布活动可追溯                          |

所有验收项必须通过实际版本计划、制品验证、兼容性测试、发布演练和迁移测试完成。

仅仅能够执行 `npm publish` 或生成一个 Git Tag，不代表发布治理已经完成。

---

## 29. 最终规范要求

UXQ Release Governance 必须遵循：

1. Package Version 与 Product Version 必须分离。
2. UXQ 默认采用独立 Package Versioning。
3. 固定版本组只允许用于有明确耦合依据的 Package。
4. 所有版本变化必须遵循公共 API 兼容性规则。
5. 已发布版本和制品不得原地修改。
6. 变更意图必须有统一记录机制。
7. Workspace 版本计算只能存在一套权威流程。
8. Release Planning 必须能够分析依赖传播。
9. Public API 必须具有基线和差异审查。
10. TypeScript 类型属于 Public API 的一部分。
11. CLI 命令和结构化输出属于公共接口。
12. Schema 必须独立版本化。
13. Extension API 和 Capability Contract 必须独立版本化。
14. Metric、Dimension、Measurement、Scoring 和 Calibration 模型必须独立版本化。
15. 历史 Evaluation Snapshot 必须保留原始版本引用。
16. 数据迁移必须具有明确来源、目标和验证。
17. Schema Migration 不得自动等同于重新评分。
18. 废弃 API 必须具有迁移说明和支持窗口。
19. Product Release 必须保存完整 Release Manifest。
20. 预发布通道和稳定通道必须明确隔离。
21. 每个正式制品必须记录源码和构建信息。
22. 正式制品应具有 SBOM 和适用的 Provenance。
23. 发布凭据必须遵循最小权限原则。
24. 发布前必须通过正式 Release Gates。
25. 发布后必须验证 Registry 中的实际制品。
26. 发布失败不得通过覆盖已发布版本修复。
27. 回滚必须保留历史版本和评价结果。
28. 数据迁移必须考虑回滚期间的新旧版本兼容。
29. 不同评分口径的历史趋势必须保留版本断点。
30. 发布事件和安全事件必须可以审计。
31. 版本支持状态必须明确。
32. 产品级 Release 必须经过集成验证。

### 最终目标

建立一套能够协调 Package 独立演进、产品级整体交付、历史数据兼容和软件供应链安全的 UXQ Release Governance Framework。

使 UXQ 能够科学回答：

- 哪些 Package 应当独立升级？
- 哪些 Package 必须协调发布？
- 一个变更应该升级 PATCH、MINOR 还是 MAJOR？
- 当前发布是否破坏已有公共 API？
- Schema 变化是否会影响历史评价？
- Extension API 是否仍然兼容？
- 评价模型变化是否会改变历史分数的解释？
- CLI 和 Inspector 是否能够兼容新旧 Runtime？
- 某个产品版本由哪些 Package 和模型组成？
- 发布制品来自哪个 Git Commit？
- 依赖组成和构建来源是否可以验证？
- 如何处理已发布的错误版本？
- 如何在不中断服务的情况下完成版本迁移？
- 如何保留历史 Evaluation、Evidence 和评分结果？
- 如何让每一次发布都可以复现、追溯和审计？

**最终目标：让 UXQ 从依赖人工操作和分散版本号的 Monorepo 工程，演进为具有独立版本治理、明确兼容性承诺、历史数据保护、可验证制品来源和安全回滚能力的持续交付体系，使每一次发布都具备可预测性、可追溯性和可恢复性。**

---

## 30. 参考标准与官方文档

本规范建议参考以下资料：

1. **Semantic Versioning 2.0.0**：定义公开 API、MAJOR / MINOR / PATCH 和已发布版本不可变等基本要求。  
   https://semver.org/spec/v2.0.0.html

2. **pnpm Workspace Versioning**：用于评估 Workspace 原生版本和发布管理能力。  
   https://pnpm.io/workspaces

3. **Changesets**：用于变更意图、版本更新和发布流程治理。  
   https://changesets.dev/guide/versioning-and-publishing

4. **npm Trusted Publishing**：用于评估 OIDC 发布认证与 Package Provenance。  
   https://docs.npmjs.com/trusted-publishers/

5. **GitHub Artifact Attestations**：用于建立与验证构建来源证明。  
   https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations

6. **SLSA Build Provenance**：用于理解软件制品的构建来源、构建输入和生产过程。  
   https://slsa.dev/spec/v1.0/build-provenance

7. **SPDX**：用于软件物料清单和许可信息交换。  
   https://spdx.dev/

8. **CycloneDX**：用于软件供应链组件和物料清单管理。  
   https://cyclonedx.org/

上述资料是规范设计参考。

具体工具和协议的采用，应结合 UXQ 实际锁定的 Node.js、pnpm、npm、CI/CD 版本以及目标发布平台完成实施验证。

---

**文档结束**
