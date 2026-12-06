# UXQ-IMP-00-02：UXQ 改进实施与变更治理规范

**文档编号**：UXQ-IMP-00-02  
**文档名称**：UXQ 改进实施与变更治理规范  
**英文名称**：UXQ Improvement Implementation and Change Governance Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：工程治理规范 / 实施管理规范  
**上位规范**：UXQ-IMP-00-01《UXQ 架构与实现质量改进总纲规范》

---

## 1. 文档目的

### 1.1 建立背景

UXQ-IMP 系列旨在逐步提升 UXQ 的架构质量、实现正确性、评价可信度、安全性和长期演进能力。

为了避免改进工作演变为无序的代码修改，需要建立标准化的改进实施和变更治理机制。

本规范解决以下问题：

1. 如何将架构审查发现转化为可执行改进任务。
2. 如何识别当前代码实际状态，避免重复修改。
3. 如何判断现有设计是否需要修改。
4. 如何评估改进任务对现有架构的影响。
5. 如何处理领域模型、Schema 和公共 API 变更。
6. 如何组织跨包改进。
7. 如何控制实施风险和兼容性风险。
8. 如何管理改进过程中的任务状态。
9. 如何验证改进是否真正完成。
10. 如何保证改进成果可以追溯和持续维护。

### 1.2 规范目标

建立覆盖整个改进生命周期的工程治理流程：

```text
Improvement Identification
          |
          v
Current State Verification
          |
          v
Improvement Assessment
          |
          v
Impact Analysis
          |
          v
Change Design
          |
          v
Implementation Planning
          |
          v
Implementation
          |
          v
Verification
          |
          v
Acceptance
          |
          v
Baseline Update
```

所有重要改进都必须经过适当的识别、分析、设计、实施和验证。

### 1.3 适用范围

本规范适用于：

- UXQ-IMP 全部规范系列。
- UXQ 架构改进。
- 核心领域模型变更。
- Schema 与契约变更。
- Scoring 和 Measurement 逻辑变更。
- Browser 安全变更。
- Diagnostic 和 Evidence 变更。
- Regression 机制变更。
- 工程工具链变更。
- CI/CD 与测试体系变更。
- 公共 API 与包依赖变更。

本规范同样适用于日常开发过程中发现的重大架构问题和质量问题。

---

## 2. 改进治理基本原则

### 2.1 现状优先原则

所有改进必须以当前仓库实际状态为依据。

历史审查报告、设计文档、README 和之前形成的改进任务只能作为问题线索，不能直接视为当前问题仍然存在的证明。

实施前必须检查：

- 当前分支。
- 当前提交。
- 当前代码实现。
- 当前 Schema。
- 当前测试。
- 当前 CI 配置。
- 已有相关改动。
- 已有问题修复记录。

对于已经修复的问题，不得重复实施相同修改。

### 2.2 最小必要变更原则

改进应优先解决明确的问题，不应借改进之名进行无关重构。

要求：

1. 修改范围与问题直接相关。
2. 不随意扩大公共 API。
3. 不随意引入新依赖。
4. 不为了形式上的模块化增加不必要的包。
5. 不以重写现有模块作为默认解决方案。
6. 能通过局部修复解决的问题，不应默认采用整体重构。

### 2.3 架构一致性原则

任何改进不得违反：

- UXQ 产品定位。
- UXQ-IMP-00-01 定义的三层架构。
- 领域模型边界。
- 契约一致性要求。
- 测量与评价分离原则。
- 证据驱动原则。
- 确定性优先原则。
- 安全默认原则。
- 可复现性原则。

### 2.4 证据驱动原则

每个重要改进任务必须有：

- 问题描述。
- 现状证据。
- 目标行为。
- 变更依据。
- 测试证据。
- 验收结果。

不得仅以代码已经修改或者开发者认为修改完成作为验收依据。

### 2.5 可回退原则

重要变更必须考虑失败后的处理方式。

特别是：

- Schema 迁移。
- 持久化数据结构变更。
- 公共 API 变更。
- 评分算法变更。
- 浏览器安全策略变更。
- 工作流状态变更。

必须明确是否能够回滚、如何恢复以及是否需要数据迁移。

### 2.6 改进与功能开发分离原则

UXQ-IMP 改进任务与新功能需求需要分别管理。

如果一项改进需要引入新功能，应明确区分：

- 修复现有问题所必需的工作。
- 为实现修复所需要的基础能力。
- 可独立安排的新功能。

不应将非必要的新功能混入基础质量修复任务。

---

## 3. 改进任务管理模型

### 3.1 改进任务标识

采用统一编号：

`UXQ-IMP-NNN`

其中：

- UXQ：项目标识。
- IMP：改进任务类别。
- NNN：三位顺序编号。

规范文档使用 `UXQ-IMP-SS-NN` 编号，与具体改进任务编号分离。

示例：

- `UXQ-IMP-001`：评价维度体系统一。
- `UXQ-IMP-002`：评分覆盖率修复。
- `UXQ-IMP-003`：缺失数据处理修复。

任务编号一经分配不得因任务关闭、取消或者合并而重新分配。

### 3.2 改进任务分类

改进任务分为以下类型：

| 类型 | 说明 |
|---|---|
| ARCHITECTURE | 架构设计改进 |
| DOMAIN | 领域模型改进 |
| CONTRACT | Schema 和契约改进 |
| CORRECTNESS | 实现正确性修复 |
| SECURITY | 安全问题修复 |
| RELIABILITY | 可靠性改进 |
| TESTING | 测试体系改进 |
| GOVERNANCE | 工程治理改进 |
| PERFORMANCE | 性能优化 |
| COMPATIBILITY | 兼容性改进 |
| DOCUMENTATION | 文档完善 |

一个任务可以设置一个主要类型和多个辅助标签。

### 3.3 任务优先级

采用四级优先级：

| 优先级 | 定义 | 处理原则 |
|---|---|---|
| P0 | 严重安全问题、核心数据损坏或结果不可用 | 立即处置 |
| P1 | 影响核心正确性、安全性或关键质量门禁 | 优先安排 |
| P2 | 影响可解释性、可靠性或架构演进 | 计划实施 |
| P3 | 优化体验、维护性和非关键能力 | 按需安排 |

优先级必须根据实际影响重新评估。

历史评估中的优先级不能直接成为最终实施优先级。

### 3.4 任务状态

采用以下状态：

```text
PROPOSED
   |
   v
UNDER_REVIEW
   |
   v
APPROVED
   |
   v
PLANNED
   |
   v
IN_PROGRESS
   |
   v
IMPLEMENTED
   |
   v
VERIFYING
   |
   v
ACCEPTED
   |
   v
CLOSED
```

异常状态：

- BLOCKED：实施受阻。
- REJECTED：改进方案被否决。
- DEFERRED：延后实施。
- CANCELLED：任务取消。
- REOPENED：验收后重新发现问题。

任务状态变更必须保留原因和记录。

不能直接从 PROPOSED 跳转到 CLOSED。

---

## 4. 现状验证机制

### 4.1 验证目标

在任何代码改进开始前，必须先确认问题是否仍然存在。

这是防止重复修改、错误修改和过时改进的重要机制。

### 4.2 基线信息

每次重要改进必须记录：

| 项目 | 内容 |
|---|---|
| Repository | 仓库地址 |
| Branch | 当前分支 |
| Commit | 当前提交 SHA |
| Version | 当前产品版本 |
| Environment | 构建及运行环境 |
| Toolchain | Node.js、pnpm、浏览器等版本 |
| Review Date | 审查时间 |

对于可能影响行为的变更，应当以实际执行结果补充静态检查结论。

### 4.3 现状证据分类

采用以下证据分类：

- SOURCE_CODE：源代码证据。
- SCHEMA：Schema 证据。
- TYPE_DEFINITION：类型定义证据。
- TEST：测试证据。
- CI_CONFIG：持续集成配置证据。
- DOCUMENTATION：文档证据。
- RUNTIME：实际运行证据。
- EXTERNAL_STANDARD：外部标准或规范证据。

每条证据应关联明确的文件位置、代码符号、测试用例或运行记录。

### 4.4 问题状态判定

改进前必须将问题判定为以下状态之一：

| 状态 | 定义 |
|---|---|
| CONFIRMED | 通过有效证据确认问题存在 |
| PARTIALLY_RESOLVED | 已部分修复，但仍有缺陷 |
| ALREADY_RESOLVED | 当前实现已经解决问题 |
| NOT_REPRODUCIBLE | 无法复现原问题 |
| INVALID_FINDING | 原有判断不成立 |
| NEEDS_MORE_EVIDENCE | 现有证据不足以判断 |

只有 CONFIRMED 和 PARTIALLY_RESOLVED 状态可以直接进入对应的实施流程。

ALREADY_RESOLVED 和 INVALID_FINDING 应当关闭原始问题，保留审查记录。

NEEDS_MORE_EVIDENCE 必须补充调查，不能直接修改代码。

### 4.5 禁止行为

禁止：

1. 仅根据旧报告直接修改。
2. 未检查当前代码就重复提交修复。
3. 将代码注释等同于实际行为。
4. 将 Schema 声明等同于运行时实现。
5. 将测试文件存在等同于测试已经通过。
6. 将 CI 配置存在等同于对应测试已经成为阻断门禁。
7. 将静态检查结论描述为已经完成运行验证。

---

## 5. 改进影响分析

### 5.1 影响分析要求

每项涉及核心能力的改进必须进行影响分析。

影响范围至少包括：

- Domain Model。
- Schema。
- TypeScript Contracts。
- Runtime Validation。
- Core Business Logic。
- Package Dependencies。
- Public API。
- CLI。
- Inspector。
- Agent Skill。
- Persistence。
- Tests。
- CI/CD。
- Documentation。

不适用的项目可以标记为 N/A，但不能省略影响分析环节。

### 5.2 变更范围识别

改进方案必须明确：

1. 需要修改的模块。
2. 可能受影响的模块。
3. 不应该修改的模块。
4. 是否引入新模块。
5. 是否改变公共接口。
6. 是否改变数据格式。
7. 是否改变评价结果。
8. 是否影响旧版本兼容性。

### 5.3 依赖影响

必须分析：

- 直接依赖。
- 间接依赖。
- 反向依赖。
- 共享契约依赖。
- 应用入口依赖。

跨包修改时，应先识别依赖方向，再确定修改顺序。

### 5.4 数据兼容性

涉及已有评价数据时，必须判断：

- 旧数据是否仍然可以读取。
- 新代码是否支持旧版本输入。
- 旧代码是否能够处理新版本输出。
- 是否需要迁移。
- 是否需要保留原始数据。
- 是否需要重新计算历史结果。

评分模型变更不得静默覆盖历史评价结果。

### 5.5 评分结果兼容性

评分算法或策略发生变化时，必须保留：

- 原始输入。
- 旧评分版本。
- 新评分版本。
- 旧评分结果。
- 新评分结果。
- 结果差异。
- 差异原因。

不同评分版本的结果不能未经处理就直接视为可比较数据。

---

## 6. 技术变更设计机制

### 6.1 变更设计要求

实施前必须形成明确的技术解决方案。

方案至少包含：

1. 问题根因。
2. 目标行为。
3. 技术方案。
4. 领域模型变化。
5. 契约变化。
6. 实现范围。
7. 测试方案。
8. 兼容性方案。
9. 回滚方案。
10. 验收标准。

### 6.2 设计决策管理

重大架构决策必须形成 Architecture Decision Record（ADR）。

以下情况必须建立 ADR：

- 改变核心领域模型。
- 改变三层架构边界。
- 引入新的核心扩展机制。
- 改变评分聚合模型。
- 改变核心数据持久化方式。
- 改变核心公共 API。
- 引入重要外部技术依赖。
- 进行大规模模块合并或拆分。

ADR 必须说明：

- Context。
- Decision Drivers。
- Considered Options。
- Decision。
- Consequences。
- Risks。
- Migration Impact。

局部缺陷修复不要求强制创建 ADR。

### 6.3 变更设计原则

设计方案必须优先考虑：

- 是否能保留已有领域模型。
- 是否能通过适配器实现兼容。
- 是否能避免破坏公共 API。
- 是否能通过纯函数降低计算副作用。
- 是否能通过独立测试验证行为。
- 是否能保持执行结果可复现。

### 6.4 禁止无依据的架构扩张

不允许仅为了未来可能的需求：

- 新增大量抽象接口。
- 引入未经证明必要的设计模式。
- 提前创建没有实际使用场景的包。
- 建立过度通用的插件框架。
- 重复抽象已有公共能力。

扩展能力必须有明确需求、契约、调用方和生命周期。

---

## 7. 实施计划与任务拆分

### 7.1 任务拆分原则

一个改进任务可以包含多个实施子任务，但每个子任务必须有独立、可验证的完成条件。

例如，评分正确性改进可以拆分为：

```text
UXQ-IMP-002
评分覆盖率修复
    |
    +-- 002-A
    |   Dimension Policy Validation
    |
    +-- 002-B
    |   Global Coverage Validation
    |
    +-- 002-C
    |   Dimension Coverage Validation
    |
    +-- 002-D
    |   Aggregation Behavior
    |
    +-- 002-E
        Regression Tests
```

具体子任务编号按照项目实际任务管理系统确定。

### 7.2 实施顺序

跨模块变更必须按照依赖关系安排实施顺序。

建议：

```text
Domain Model
     |
     v
Schema / Contracts
     |
     v
Runtime Validation
     |
     v
Core Implementation
     |
     v
Application Integration
     |
     v
Reporting / Output
     |
     v
Tests / Documentation
```

实际顺序允许根据变更性质调整，但不得出现实现和契约长期不一致的状态。

### 7.3 并行实施

可以并行实施的工作：

- 不同领域之间互不依赖的缺陷修复。
- 相互独立的测试补充。
- 不涉及同一公共契约的文档完善。

必须串行实施的工作：

- 修改同一核心领域模型。
- 修改共享 Schema。
- 修改评分接口及其消费者。
- 修改浏览器访问控制基础实现。
- 涉及同一持久化结构的迁移。

### 7.4 范围控制

每次实施必须保持明确的变更范围。

若实施中发现新问题，应当：

1. 记录新问题。
2. 判断是否阻碍当前任务。
3. 判断是否属于当前任务的必要修复。
4. 必要时建立新的改进任务。
5. 更新影响分析。

不得无限扩大当前任务范围。

---

## 8. 代码实施与变更管理

### 8.1 实施要求

代码变更必须满足：

- 遵循现有编码规范。
- 不降低类型安全。
- 不绕过契约验证。
- 不隐藏异常。
- 不产生无依据的默认值。
- 不丢失评价证据。
- 不引入未披露的评分行为变化。
- 不削弱已有安全边界。

### 8.2 契约优先

涉及公共数据结构的改进必须同步检查：

- JSON Schema。
- TypeScript 类型。
- 运行时校验。
- 序列化与反序列化。
- 示例数据。
- 测试数据。
- 报告输出。
- Skill 使用说明。

不能只修改其中一个位置。

### 8.3 错误处理

涉及核心业务能力时，应当区分：

- Invalid Input。
- Configuration Error。
- Unsupported Operation。
- Measurement Failure。
- Evaluation Failure。
- Integrity Violation。
- Security Violation。
- Internal Error。

不得将不同类型的失败统一转换为一个普通失败结果。

### 8.4 变更记录

每次重要提交应能够关联到改进任务编号。

建议提交说明格式：

```text
<type>(<scope>): <summary>

Improvement: UXQ-IMP-NNN
```

其中 type 可以使用：

- fix
- feat
- refactor
- test
- docs
- security
- ci
- perf

### 8.5 代码审查

重要改进必须经过代码审查。

审查重点：

1. 是否真正解决原始问题。
2. 是否引入新的问题。
3. 是否破坏领域边界。
4. 是否保证契约一致性。
5. 是否覆盖异常路径。
6. 是否满足安全要求。
7. 是否具备足够测试。
8. 是否保持可维护性。

---

## 9. 测试与验证治理

### 9.1 验证分层

改进任务必须按照影响范围选择测试层级。

| 测试层级 | 主要目标 |
|---|---|
| Unit Test | 验证局部逻辑 |
| Contract Test | 验证数据契约 |
| Integration Test | 验证模块协作 |
| Architecture Test | 验证依赖边界 |
| Browser E2E | 验证真实浏览器执行 |
| Golden Regression | 验证评价结果稳定性 |
| Security Test | 验证安全边界 |
| Performance Test | 验证性能表现 |

### 9.2 缺陷修复必须增加回归测试

重要缺陷修复必须增加能够重现原始问题的测试。

测试必须：

1. 在修复前能够暴露问题，或通过明确的测试数据证明旧行为错误。
2. 在修复后验证正确行为。
3. 覆盖重要边界条件。
4. 防止相同问题再次出现。

### 9.3 Golden Regression

评分模型、评价规则和核心输出发生变化时，必须检查 Golden Regression。

当预期结果变化时，必须：

- 说明变化原因。
- 提交新的预期结果。
- 记录版本变化。
- 说明兼容性影响。
- 审查旧结果是否还具有比较价值。

不得通过简单更新 Golden 文件掩盖行为变化。

### 9.4 验证记录

每个改进任务必须记录：

- 执行命令。
- 执行环境。
- 测试结果。
- 失败用例。
- 排除项。
- 验证时间。
- 相关报告。

没有实际执行的测试不得标记为通过。

### 9.5 质量门禁

必须满足 UXQ-IMP-00-01 中定义的 Required Gates。

临时跳过测试必须有明确的风险说明和处理记录。

---

## 10. 变更风险管理

### 10.1 风险分类

变更风险至少包括：

| 风险类别 | 典型影响 |
|---|---|
| Architecture Risk | 领域边界失效 |
| Contract Risk | 契约不兼容 |
| Data Risk | 历史数据无法读取 |
| Scoring Risk | 评价结果错误或不可比较 |
| Security Risk | 未授权资源访问 |
| Runtime Risk | 执行异常或崩溃 |
| Regression Risk | 既有能力退化 |
| Operational Risk | 发布失败或无法回滚 |

### 10.2 风险等级

风险等级分为：

- LOW：影响有限，可快速恢复。
- MEDIUM：影响局部模块，需要回归验证。
- HIGH：影响核心领域或公共接口，需要专项审查。
- CRITICAL：可能造成严重安全问题、数据损坏或核心业务不可用。

### 10.3 高风险变更

以下变更必须进行专项审查：

- 核心评价维度调整。
- 评分算法调整。
- 历史结果数据结构变更。
- 浏览器网络访问策略变更。
- 核心公共契约调整。
- 核心包依赖方向调整。

### 10.4 风险接受

风险不能通过没有证据的主观判断消除。

对于暂时无法修复的风险，必须记录：

- 风险描述。
- 影响对象。
- 可能性。
- 严重程度。
- 现有缓解措施。
- 剩余风险。
- 责任人。
- 重新评估条件。

---

## 11. 兼容性与迁移治理

### 11.1 兼容性分类

采用以下分类：

- BACKWARD_COMPATIBLE。
- FORWARD_COMPATIBLE。
- BREAKING_CHANGE。
- DATA_MIGRATION_REQUIRED。
- BEHAVIORAL_CHANGE。

一个变更可以同时属于多个分类。

### 11.2 Schema 版本管理

Schema 变更必须考虑：

1. 旧输入的兼容性。
2. 新输入的验证规则。
3. 旧输出的可读取性。
4. 新输出的消费者兼容性。
5. 迁移工具。
6. 版本识别和错误提示。

### 11.3 评分版本管理

评分模型版本与应用发布版本不能简单等同。

评分模型必须独立标识版本。

例如：

```text
ScoringModelVersion
  modelId
  modelVersion
  dimensionCatalogVersion
  aggregationPolicyVersion
  missingDataPolicyVersion
  normalizationVersion
```

评价结果必须记录实际使用的版本。

### 11.4 行为变化

即使公共接口没有变化，只要评分结果、规则解释或评价行为发生改变，也必须记录行为变化。

不能仅根据 TypeScript API 未发生变化，就宣称完全兼容。

---

## 12. 改进验收机制

### 12.1 验收状态

任务进入 ACCEPTED 必须满足：

- 原问题得到解决。
- 目标行为得到验证。
- 必要测试全部通过。
- 相关契约已同步。
- 兼容性已经评估。
- 文档已经更新。
- 未遗留未经接受的高风险问题。

### 12.2 验收维度

| 验收维度 | 验收要求 |
|---|---|
| Problem Resolution | 原始问题已解决 |
| Functional Correctness | 行为符合设计 |
| Contract Consistency | 契约和实现一致 |
| Architecture Compliance | 符合架构约束 |
| Security | 安全边界有效 |
| Test Coverage | 测试充分 |
| Compatibility | 兼容性明确 |
| Documentation | 文档完整 |
| Traceability | 全过程可追溯 |

### 12.3 不予验收的情况

以下情况不得直接验收：

- 仅修改文档，没有处理已经确认的实现问题。
- 测试失败但未解释。
- 核心验证任务未实际执行。
- 评分结果发生变化但未解释。
- 契约修改后类型或运行时验证未同步。
- 安全边界缺少测试。
- 旧数据兼容性不明确。
- 仍存在未处理的重大风险。

### 12.4 关闭标准

任务进入 CLOSED 前必须形成完整记录：

```text
Improvement Closure
  taskId
  originalFinding
  verifiedProblem
  implementationSummary
  changedComponents
  contractChanges
  testEvidence
  compatibilityAssessment
  acceptedRisks
  acceptanceStatus
  closureDate
```

---

## 13. 改进变更可追溯性

### 13.1 追溯关系

每一项重要改进必须建立以下关系：

```text
Specification
      |
      v
Improvement Task
      |
      v
Original Finding
      |
      v
Verified Evidence
      |
      v
Change Design
      |
      v
Implementation
      |
      v
Test Cases
      |
      v
Verification Results
      |
      v
Acceptance
```

### 13.2 双向追溯

必须支持：

- 从规范追踪到实施任务。
- 从实施任务追踪到规范。
- 从问题追踪到源代码修改。
- 从源代码修改追踪到测试。
- 从测试追踪到验收结果。
- 从验收结果追踪到对应版本。

### 13.3 文档一致性

当规范内容发生变化时，必须分析：

- 上位规范。
- 下位规范。
- 相关 ADR。
- Schema。
- 代码实现。
- 测试案例。
- Skill 文档。
- 用户文档。

确保各层信息一致。

---

## 14. UXQ-IMP 系列实施治理

### 14.1 系列执行顺序

UXQ-IMP 的文档规划按照以下系列实施：

#### UXQ-IMP-00：总体架构与治理

负责：

- 改进总纲。
- 改进任务管理。
- 架构质量与验收。

#### UXQ-IMP-01：核心正确性与安全

负责：

- 评价维度体系。
- 评分计算。
- 缺失数据。
- 重复计分。
- 浏览器安全。
- CI/CD 质量门禁。

#### UXQ-IMP-02：测量可信度与诊断

负责：

- Diagnostic。
- FindingTemplate。
- Evidence Provenance。
- Metric Validity。
- Scoring Calibration。
- Regression Comparability。

#### UXQ-IMP-03：架构演进与产品化

负责：

- 包依赖治理。
- 能力扩展机制。
- AI 诊断。
- 质量治理界面。
- 发布与兼容性。
- 性能和规模化测试。

### 14.2 改进依赖原则

推荐按照以下依赖关系开展：

```text
00 Governance
      |
      v
01 Core Correctness & Security
      |
      v
02 Measurement Trust & Diagnosis
      |
      v
03 Architecture & Productization
```

允许不同系列的独立任务并行，但不得在基础契约尚未稳定时大规模建设依赖这些契约的新能力。

### 14.3 已有问题处理

此前审查提出的问题，应统一转入改进任务管理体系。

初始候选任务如下：

| 任务编号 | 改进主题 | 初始优先级 |
|---|---|---|
| UXQ-IMP-001 | Dimension Catalog 统一 | P1 |
| UXQ-IMP-002 | 评分覆盖率修复 | P1 |
| UXQ-IMP-003 | 缺失数据策略修复 | P1 |
| UXQ-IMP-004 | 重复计分检查修复 | P1 |
| UXQ-IMP-005 | 浏览器重定向安全 | P1 |
| UXQ-IMP-006 | CI/CD 核心质量门禁 | P1 |
| UXQ-IMP-007 | Diagnostic Finding 生命周期 | P2 |
| UXQ-IMP-008 | FindingTemplate 与置信度 | P2 |
| UXQ-IMP-009 | Evidence Provenance | P2 |
| UXQ-IMP-010 | UX Metric 测量有效性 | P2 |
| UXQ-IMP-011 | 评分校准 | P2 |
| UXQ-IMP-012 | 回归结果可比性 | P2 |

上述任务是改进候选清单，不代表当前代码已经再次确认全部问题存在。

进入实施前必须执行现状验证。

---

## 15. 最终治理要求

UXQ 的所有重要改进必须遵守以下要求：

1. 先验证问题，再决定修改。
2. 先分析影响，再确定范围。
3. 先设计变更，再实施代码。
4. 先明确行为，再定义测试。
5. 先验证正确性，再进行验收。
6. 先评估兼容性，再进行发布。
7. 每项重要改进必须能够追溯到对应规范和证据。
8. 不允许将没有执行的测试描述为通过。
9. 不允许将未经证实的推测描述为当前代码缺陷。
10. 不允许为了完成改进任务而制造不必要的架构复杂度。

### 最终目标

建立一套可持续运行的工程改进治理机制，使 UXQ 的每一次架构调整、领域模型变化、核心代码修复和能力扩展，都具有明确的问题依据、技术方案、风险控制和验证结果。

**UXQ 改进工作的完成标准不是代码发生了变化，而是原有问题得到了可验证的解决，并且没有破坏系统已有的正确性、可信度和架构完整性。**

---

**文档结束**