# UXQ-IMP-01-06：CI/CD 质量门禁与测试治理规范

**文档编号**：UXQ-IMP-01-06  
**文档名称**：CI/CD 质量门禁与测试治理规范  
**英文名称**：CI/CD Quality Gates and Testing Governance Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：工程治理规范 / 测试架构规范 / 持续交付规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范
- UXQ-IMP-01-03：缺失数据处理与评分完整性规范
- UXQ-IMP-01-04：评分聚合与重复计分防护规范
- UXQ-IMP-01-05：浏览器网络访问与重定向安全规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 是一个以 UX 质量评价为核心的工程化平台。

其关键能力涉及：

- 领域模型。
- JSON Schema 契约。
- TypeScript 类型。
- 运行时数据验证。
- 浏览器自动化。
- 指标测量。
- 评分计算。
- 证据管理。
- 诊断。
- 回归评价。
- CLI。
- Inspector。
- Agent Skill。

这些能力之间具有较强的依赖关系。

某个底层模块发生错误，可能不会立即造成构建失败，却会使最终 UX 评价结果出现错误。

例如：

- Dimension Catalog 变更但 Metrics 未同步。
- Scoring 算法变更但 Golden Regression 未更新。
- Browser 网络访问策略被削弱但 E2E 没有覆盖。
- 共享 Schema 发生变化但应用入口没有重新验证。
- 缺失数据策略出现回归但普通单元测试未检测。
- CI 中关键测试失败，但 `continue-on-error` 允许工作流继续成功。

因此，单纯运行一组单元测试不能证明 UXQ 的核心质量得到保障。

### 1.2 建立目标

本规范建立统一的 CI/CD 与测试治理体系，定义：

1. 测试分层体系。
2. 质量门禁等级。
3. Required Gates。
4. Extended Gates。
5. Pull Request 合并门禁。
6. Browser E2E 测试治理。
7. Golden Regression 治理。
8. 契约和架构测试。
9. 安全专项测试。
10. 测试失败与异常处理。
11. 测试豁免机制。
12. 测试证据与报告管理。
13. 版本发布门禁。
14. 分支保护。
15. 工程质量基线。

### 1.3 核心目标

建立一套能够真正阻止未经验证的代码进入正式分支和发布版本的质量控制机制。

最终形成：

```text
Code Change
     |
     v
Change Impact Analysis
     |
     v
Test Planning
     |
     v
Required Quality Gates
     |
     v
Extended Validation
     |
     v
Merge Authorization
     |
     v
Release Gates
     |
     v
Release
     |
     v
Quality Baseline
```

### 1.4 适用范围

适用于：

- GitHub Actions。
- pnpm Monorepo。
- TypeScript Packages。
- JSON Schema。
- Vitest。
- Playwright。
- Golden Regression。
- Browser Security Tests。
- CLI。
- Inspector。
- Agent Skill。
- npm Package Release。
- 版本发布和兼容性验证。

---

## 2. CI/CD 治理基本原则

### 2.1 测试结果必须具有约束力

测试只有在满足以下条件时，才能成为正式质量门禁：

1. 测试实际执行。
2. 测试结果真实可获取。
3. 失败能够被识别。
4. 失败能够导致对应 Gate 失败。
5. Gate 失败能够阻止合并或发布。

测试文件存在、脚本已经定义或者 Workflow 已经启动，都不代表测试通过。

### 2.2 质量门禁不可静默降级

Required Gates 不允许通过以下方式绕过：

- `continue-on-error: true`。
- 无条件忽略测试失败。
- 将关键测试设置为非阻断任务。
- 在失败后返回成功退出码。
- 通过跳过测试制造成功状态。
- 仅检查部分 Job 的执行结果。

### 2.3 分层测试原则

不同测试需要承担不同责任。

不得将所有测试简单放进一个测试命令，也不得使用代码覆盖率替代功能正确性验证。

### 2.4 变更影响驱动原则

测试范围应当与代码变更影响范围关联。

共享契约、评分引擎和安全控制变更，必须触发相应消费者和端到端测试。

不能仅因为某个 Package 没有发生直接修改，就断定其不受影响。

### 2.5 确定性优先原则

Required Gates 必须尽可能采用可重复的测试环境和确定性的测试数据。

外部服务不可用、网络波动和时间依赖不能成为关键测试长期不稳定的借口。

### 2.6 测试失败不隐瞒原则

测试失败必须保留：

- 失败用例。
- 执行日志。
- 环境信息。
- 失败类型。
- 测试报告。
- 对应提交。
- 失败处理记录。

### 2.7 安全测试优先原则

安全测试不应只是 Extended Test。

对于涉及浏览器网络访问、SSRF、防护策略和文件系统隔离的核心安全边界，相应测试必须属于 Required Gates。

### 2.8 质量证明原则

任何合并和正式发布都必须能够证明：

- 使用了什么代码版本。
- 执行了哪些测试。
- 哪些门禁通过。
- 哪些门禁被豁免。
- 使用了什么测试环境。
- 最终产生了什么质量结论。

---

## 3. CI/CD 目标架构

### 3.1 总体架构

UXQ 采用分层 CI/CD 治理体系：

```text
                  Pull Request
                       |
                       v
                Change Analysis
                       |
                       v
               Required Test Gates
                       |
          +------------+------------+
          |            |            |
          v            v            v
       Contracts    Unit Tests   Architecture
          |            |            |
          +------------+------------+
                       |
                       v
                Integration Gates
                       |
          +------------+------------+
          |            |            |
          v            v            v
      Browser E2E   Golden Tests  Security Tests
          |            |            |
          +------------+------------+
                       |
                       v
                 Merge Gate
                       |
                       v
                  Main Branch
                       |
                       v
                 Release Gates
                       |
          +------------+------------+
          |            |            |
          v            v            v
     Compatibility  Performance   Build
          |            |            |
          +------------+------------+
                       |
                       v
                 Release Approval
                       |
                       v
                    Publish
                       |
                       v
               Quality Baseline
```

### 3.2 三种质量门禁

UXQ 将质量门禁分成三个级别。

#### Level 1：Required Gates

必须通过才能合并。

#### Level 2：Release Gates

必须通过才能发布正式版本。

#### Level 3：Extended Gates

持续执行的扩展测试和长期质量检查。

Extended Gates 不能替代 Required Gates 或 Release Gates。

### 3.3 应用入口一致性

CLI、Inspector、Playground、Agent Skill 等应用入口的测试应当与核心领域测试分离。

但所有应用入口必须复用经过测试的核心领域能力。

不得在不同入口中维护互相独立的评分和验证算法。

---

## 4. 测试体系分类

### 4.1 单元测试

`Unit Tests`

主要验证：

- 纯函数。
- 指标转换。
- 评分计算。
- 覆盖率计算。
- 状态转换。
- 缺失数据处理。
- ID 和唯一性检查。
- 业务规则。

要求：

- 不依赖外部网络。
- 输入和输出明确。
- 可以独立执行。
- 对边界条件有充分覆盖。

采用 Vitest 作为现有 TypeScript 项目的主要单元测试工具。

### 4.2 契约测试

`Contract Tests`

验证：

- JSON Schema。
- TypeScript Types。
- Runtime Validation。
- Serialization。
- Deserialization。
- 数据兼容性。
- Schema Version。
- 跨包数据契约。

重点对象：

- DimensionCatalog。
- MetricDefinition。
- MetricResult。
- ScoreResult。
- ScoringPolicy。
- Evidence。
- Finding。
- RegressionResult。

### 4.3 集成测试

`Integration Tests`

验证不同 Package 的协作。

包括：

- Metrics 与 Measurement。
- Measurement 与 Evidence。
- Scoring 与 Dimension Catalog。
- Diagnostic 与 Evidence。
- Regression 与 Scoring。
- Execution 与 Browser。
- CLI 与 Core。
- Reporting 与 Evaluation Result。

集成测试必须使用真实模块接口，而不能只通过 Mock 验证被 Mock 的行为。

### 4.4 架构测试

`Architecture Tests`

验证：

- 分层依赖。
- 包依赖方向。
- 循环依赖。
- 禁止跨层调用。
- 公共 API 边界。
- 模块职责。
- 共享领域对象使用方式。

架构约束应当能够自动执行。

### 4.5 浏览器端到端测试

`Browser E2E Tests`

采用 Playwright 验证真实浏览器行为。

包括：

- 页面导航。
- 页面交互。
- 页面状态。
- DOM 采集。
- 指标采集。
- 证据生成。
- 异常处理。
- 访问限制。
- 页面超时。
- 页面关闭。

核心 E2E 必须能够阻断合并。

### 4.6 Golden Regression

验证经过审核的参考输入产生预期评价结果。

主要用于：

- Metric Score。
- Dimension Score。
- Overall Score。
- Rule Findings。
- Diagnostic 输出。
- Evaluation Summary。
- Regression Comparison。

Golden 测试不仅比较最终分数，还必须适当比较中间结果和状态。

### 4.7 安全测试

`Security Tests`

验证：

- URL 安全。
- Origin 白名单。
- DNS/IP 限制。
- SSRF 防护。
- 重定向安全。
- 私网访问控制。
- WebSocket 限制。
- 文件访问。
- 认证信息保护。
- 网络出口隔离。

关键安全测试属于 Required Gates。

### 4.8 性能测试

`Performance Tests`

验证：

- 指标计算耗时。
- 大量 MetricResult 聚合性能。
- 大型页面采集能力。
- 多页面并发。
- 大型证据处理。
- 内存消耗。
- 长时间执行稳定性。

基础性能回归可以作为 Release Gate，长期压力测试可以作为 Extended Gate。

### 4.9 兼容性测试

验证：

- 旧 Schema 数据读取。
- 新旧契约迁移。
- 公共 API 兼容性。
- CLI 参数兼容性。
- 浏览器版本兼容性。
- Node.js 运行环境兼容性。

涉及正式发布的兼容性要求必须进入 Release Gates。

---

## 5. Required Gates 必需质量门禁

### 5.1 门禁定义

Required Gates 是 Pull Request 必须通过的质量检查。

任何 Required Gate 失败，PR 不得合并。

### 5.2 Required Gate 清单

| 编号  | Gate                  | 核心内容            |
| ----- | --------------------- | ------------------- |
| RG-01 | Repository Integrity  | 文件与目录治理      |
| RG-02 | Format and Lint       | 格式与静态规范      |
| RG-03 | Type Safety           | TypeScript 类型检查 |
| RG-04 | Schema Contract       | Schema 和契约验证   |
| RG-05 | Unit Testing          | 核心单元测试        |
| RG-06 | Architecture Testing  | 架构依赖约束        |
| RG-07 | Core Integration      | 核心模块集成        |
| RG-08 | Browser E2E           | 核心浏览器执行      |
| RG-09 | Golden Regression     | 核心评分回归        |
| RG-10 | Browser Security      | 核心网络安全测试    |
| RG-11 | Build Validation      | 全项目构建          |
| RG-12 | Governance Validation | 工程治理验证        |

### 5.3 RG-01 Repository Integrity

检查：

- 必要项目文件。
- Package 配置一致性。
- Lockfile 一致性。
- 规范目录完整性。
- 不允许意外提交构建产物。
- 不允许敏感数据进入仓库。

### 5.4 RG-02 Format and Lint

执行：

- Formatter Check。
- ESLint。
- 相关静态代码检查。

不允许通过自动格式化掩盖失败状态。

CI 应验证代码已经满足正式格式要求。

### 5.5 RG-03 Type Safety

执行：

- TypeScript Type Check。
- Package Type Consistency。
- Public API Type Validation。

禁止：

- 通过大面积 `any` 绕过类型错误。
- 将类型错误转换为普通警告。
- 使用 `@ts-ignore` 无说明地隐藏问题。

允许有明确说明的有限类型断言，但必须受到代码审查约束。

### 5.6 RG-04 Schema Contract

执行：

- JSON Schema Validation。
- TypeScript 类型生成或一致性检查。
- Runtime Contract Tests。
- Schema Example Validation。
- Contract Compatibility Checks。

核心契约的变更必须确保所有实际消费者得到验证。

### 5.7 RG-05 Unit Testing

必须运行所有核心领域的单元测试。

至少覆盖：

- Measurement。
- Metrics。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。

任何核心单元测试失败都必须使 Required Gate 失败。

### 5.8 RG-06 Architecture Testing

必须验证：

- 无未经批准的循环依赖。
- 不违反三层逻辑架构。
- 基础领域不依赖应用入口。
- Scoring 不依赖 Reporting 实现。
- Browser 不直接实现评分业务逻辑。
- Execution 不集中承载所有领域规则。

### 5.9 RG-07 Core Integration

验证完整核心业务流程：

```text
Evaluation Definition
       |
       v
Measurement
       |
       v
Evidence
       |
       v
Metric Scoring
       |
       v
Dimension Aggregation
       |
       v
Overall Aggregation
       |
       v
Evaluation Result
```

必须覆盖：

- 正常流程。
- 缺失数据。
- 非法数据。
- 评分阻断。
- 重复计分。
- 证据关联异常。

### 5.10 RG-08 Browser E2E

必须运行核心浏览器场景：

- 正常导航。
- 页面交互。
- 页面测量。
- 证据采集。
- 网络拒绝。
- 访问超时。
- 执行终止。
- 资源清理。

核心 E2E 失败必须阻止合并。

### 5.11 RG-09 Golden Regression

必须验证：

- Metric Score。
- Dimension Score。
- Overall Score。
- Coverage。
- 缺失数据状态。
- 诊断发现。
- 核心报告结构。

评分算法变化必须执行完整相关 Golden 回归。

### 5.12 RG-10 Browser Security

必须至少运行：

- URL Validation Tests。
- Origin Access Tests。
- Redirect Tests。
- DNS/IP Policy Tests。
- 私网访问拒绝测试。
- WebSocket 默认拒绝测试。
- 文件下载限制测试。
- 浏览器网络出口检查。

真实网络边界测试必须纳入受控 CI 环境执行。

### 5.13 RG-11 Build Validation

必须确保：

- 所有公共 Package 可以构建。
- 应用入口可以构建。
- 类型声明可以正常生成。
- Package 依赖关系正确。
- 最终构建产物可用。

不能以开发模式可以运行代替正式构建验证。

### 5.14 RG-12 Governance Validation

执行统一治理脚本。

必须验证：

- 必要治理命令存在。
- 核心任务已经纳入统一验证入口。
- 规范和契约版本一致。
- 必要测试没有被静默跳过。
- 必要报告可以生成。

现有 `test:governance` 等独立命令必须纳入正式治理链路，不能长期处于只定义、不执行的状态。

---

## 6. Release Gates 发布门禁

### 6.1 定义

Release Gates 用于判断某个版本是否具有正式发布资格。

PR 全部通过不代表可以直接发布生产版本。

发布前必须执行比普通合并更加完整的验证。

### 6.2 Release Gate 清单

| 编号  | Gate                     | 内容             |
| ----- | ------------------------ | ---------------- |
| RL-01 | Full Test Suite          | 完整测试集       |
| RL-02 | Full Browser E2E         | 完整浏览器场景   |
| RL-03 | Security Validation      | 完整安全验证     |
| RL-04 | Compatibility Validation | 兼容性测试       |
| RL-05 | Performance Baseline     | 性能基线验证     |
| RL-06 | Package Integrity        | 包依赖和产物检查 |
| RL-07 | Release Build            | 正式构建         |
| RL-08 | Release Documentation    | 发布文档         |
| RL-09 | Quality Report           | 发布质量报告     |

### 6.3 RL-01 Full Test Suite

执行所有 Required Tests 及本次发布范围涉及的扩展测试。

不得只运行影响文件的部分单元测试。

### 6.4 RL-02 Full Browser E2E

执行：

- 核心用户流程。
- 主要页面类型。
- 主要浏览器配置。
- 浏览器执行超时场景。
- 网络错误场景。
- 安全访问场景。

跨浏览器范围根据 UXQ 实际支持范围定义，不得将未经验证的浏览器标记为正式支持。

### 6.5 RL-03 Security Validation

必须包括：

- 网络安全。
- 认证状态保护。
- 文件访问安全。
- SSRF 防护。
- 重定向安全。
- 权限边界。
- 依赖安全检查。

任何未解决的阻断级安全问题都不能通过发布验收。

### 6.6 RL-04 Compatibility Validation

检查：

- Schema 版本。
- 历史评价数据读取。
- 旧配置迁移。
- 公共 API。
- CLI 行为。
- Package 兼容性。

存在 BREAKING_CHANGE 时必须提供正式迁移说明。

### 6.7 RL-05 Performance Baseline

与正式性能基线比较。

检查：

- 核心评分算法。
- 大型页面。
- 浏览器并发。
- 证据处理。
- 内存和网络开销。

性能退化必须符合已批准的容差范围。

### 6.8 RL-06 Package Integrity

验证：

- Package 名称。
- 版本号。
- 导出入口。
- 类型声明。
- 依赖版本。
- 发布文件列表。
- 安装后实际消费。

### 6.9 RL-07 Release Build

正式构建必须采用固定工具链和 Lockfile。

发布产物必须与经过验证的提交对应。

### 6.10 RL-08 Release Documentation

必须检查：

- Changelog。
- Release Notes。
- Breaking Changes。
- Migration Guide。
- 已知限制。
- 安全修复说明。

### 6.11 RL-09 Quality Report

必须生成版本质量报告。

报告必须包括：

- Git Commit SHA。
- 版本号。
- Required Gate 结果。
- Release Gate 结果。
- 测试统计。
- 失败项。
- 豁免项。
- 依赖安全结果。
- 兼容性结果。
- 性能结果。
- 最终发布状态。

---

## 7. Extended Gates 扩展质量门禁

### 7.1 定义

Extended Gates 用于持续进行更深入的测试。

它们不一定每次 PR 都完整运行，但必须有明确触发机制。

### 7.2 Extended Gate 分类

| 编号  | 测试类型                | 主要目的       |
| ----- | ----------------------- | -------------- |
| EG-01 | Cross-browser Matrix    | 浏览器兼容     |
| EG-02 | Long-running Tests      | 长时间稳定性   |
| EG-03 | Stress Tests            | 高负载         |
| EG-04 | Memory Profiling        | 内存分析       |
| EG-05 | Advanced Security Tests | 深度安全验证   |
| EG-06 | Mutation Testing        | 测试有效性     |
| EG-07 | Property-based Tests    | 算法不变量     |
| EG-08 | Visual Regression       | 视觉回归       |
| EG-09 | Dependency Audit        | 依赖治理       |
| EG-10 | Accessibility Testing   | 无障碍测试扩展 |

### 7.3 Cross-browser Matrix

根据正式支持的浏览器范围执行：

- Chromium。
- Firefox。
- WebKit。

浏览器支持清单必须由项目实际支持范围确定。

### 7.4 Long-running Tests

检查：

- 浏览器长时间运行。
- 多任务连续执行。
- 资源清理。
- 任务取消。
- 浏览器崩溃恢复。
- 证据存储增长。

### 7.5 Stress Tests

测试：

- 大量页面。
- 大量 Metric。
- 大量 Evidence。
- 并发任务。
- 评分任务队列。
- 网络请求高峰。

### 7.6 Memory Profiling

关注：

- Browser Memory。
- Node.js Memory。
- Evidence Processing Memory。
- Large DOM Processing。
- Resource Cleanup。

### 7.7 Mutation Testing

通过主动改变部分实现逻辑，验证测试是否能够识别：

- 错误的评分公式。
- 被删除的覆盖率检查。
- 被放宽的安全校验。
- 被破坏的状态转换。

Mutation Testing 的目标是检验测试质量，不应仅把 Mutation Score 当成独立质量结论。

### 7.8 Visual Regression

用于 UXQ Inspector、Playground 等用户界面的视觉稳定性验证。

Visual Regression 不替代 UX 专业评价。

### 7.9 Accessibility Testing

包含：

- 自动化可访问性检查。
- 键盘操作。
- 焦点顺序。
- ARIA 语义。
- 屏幕阅读器专项测试。

---

## 8. Monorepo 测试治理

### 8.1 基本原则

UXQ 采用多 Package 结构。

CI 必须支持 Package 级测试和跨 Package 集成测试。

### 8.2 变更影响分析

代码变更后应当识别：

- 直接修改 Package。
- 依赖该 Package 的消费者。
- 共享 Schema 使用方。
- 公共 API 使用方。
- 相关端到端流程。

### 8.3 选择性测试

允许使用变更影响分析选择部分测试。

但必须满足：

1. 依赖图完整。
2. 共享契约消费者已纳入。
3. 公共 API 变更触发相应消费者测试。
4. 跨包影响能够正确识别。

### 8.4 全量测试条件

以下情况必须进行更广泛的全量测试：

- 根目录配置变化。
- Lockfile 变化。
- 共享 Contracts 变化。
- Core 变化。
- Scoring 变化。
- Execution 变化。
- Browser 安全变化。
- 测试运行工具变化。
- 不可靠的变更影响分析结果。

### 8.5 Package 独立质量

每个独立 Package 应有：

- Build。
- Type Check。
- Unit Tests。
- Public API Checks。
- 必要 Contract Tests。

不要求每个 Package 都拥有独立 CI Workflow，但必须具备清晰的测试归属和执行入口。

### 8.6 禁止测试盲区

不能因为某个 Package 没有修改源码，就跳过其必要的消费者兼容性验证。

---

## 9. Golden Regression 测试治理

### 9.1 定义

Golden Regression 是使用经过审核的参考输入和预期输出，对评价计算过程进行稳定性验证的测试机制。

### 9.2 Golden 数据分类

建议分类：

- Metric Golden。
- Dimension Golden。
- Overall Golden。
- Evidence Golden。
- Finding Golden。
- Evaluation Report Golden。
- Regression Comparison Golden。

### 9.3 Golden 数据来源

每份 Golden Fixture 必须具有明确来源：

- 人工构造测试用例。
- 经审核的测量样本。
- 已知正确的计算案例。
- 经过专家确认的评价结果。
- 已批准的历史参考案例。

不能把一次未经确认的当前执行结果直接作为正确答案。

### 9.4 Golden Fixture 元数据

必须记录：

- Fixture ID。
- Fixture Version。
- Input Dataset。
- Expected Result。
- Scoring Policy Version。
- Dimension Catalog Version。
- Algorithm Version。
- Approval Status。
- Source Reference。
- Last Reviewed At。

### 9.5 Golden 结果变化

当 Golden 测试失败时，必须检查实际变化原因。

允许更新 Golden 的情况：

- 经批准的评分算法变更。
- 评价维度语义变更。
- 契约升级。
- 明确的缺陷修复。
- 预期业务行为变化。

不允许仅因为测试失败，就直接覆盖旧 Golden。

### 9.6 Golden 审批

核心评分 Golden 发生变化时，必须：

1. 提供差异报告。
2. 说明变化原因。
3. 评估历史结果影响。
4. 验证计算正确性。
5. 经过代码审查。
6. 更新版本元数据。

### 9.7 数值比较

浮点数比较必须采用明确的容差机制。

不能无条件使用字符串比较。

但容差也不能大到掩盖评分算法变化。

### 9.8 核心 Golden 阻断

以下 Golden 必须属于 Required Gates：

- 核心 Metric Score。
- 核心 Dimension Score。
- Overall Score。
- Coverage。
- 缺失数据状态。
- 重复计分检查。

---

## 10. 浏览器 E2E 测试治理

### 10.1 测试环境

Browser E2E 必须采用受控执行环境。

环境应固定：

- Playwright 版本。
- 浏览器版本。
- Node.js 版本。
- 测试数据。
- 网络授权策略。
- 视口。
- 时区及必要环境参数。

### 10.2 本地测试服务器

优先使用本地 Fixture Server 或受控测试站点。

不得让核心 Required E2E 完全依赖不可控制的第三方网站。

### 10.3 网络模拟

对于网络失败、重定向和特殊异常场景，可以采用受控网络服务进行验证。

但安全关键测试不能只通过纯 Mock 证明真实网络隔离有效。

### 10.4 测试数据隔离

每个 E2E 测试必须拥有独立测试上下文。

避免：

- Cookie 残留。
- LocalStorage 残留。
- 数据库状态污染。
- 跨测试文件共享页面状态。
- 不可预测的请求顺序。

### 10.5 测试失败证据

失败时必须保留：

- Playwright Test Report。
- Screenshot。
- Trace。
- 必要的 Browser Console。
- 必要的网络事件记录。

敏感信息必须脱敏。

### 10.6 Trace 生成

Trace 可以用于：

- 导航分析。
- 交互调试。
- 网络请求审查。
- 状态问题定位。

Trace 的访问权限和保留时间必须受到管理。

### 10.7 Flaky Test

浏览器测试可能受到环境影响，但不能因此长期容忍不稳定的 Required Gate。

测试失败后可以进行有限重试用于诊断。

然而：

**一旦某个 Required Test 在规定重试后仍然存在失败，就必须判定失败，不能因为后续某次重试成功而自动掩盖原始失败。**

### 10.8 测试隔离

测试必须避免：

- 固定时间依赖。
- 不受控外部网络。
- 共享测试账号冲突。
- 随机等待时间。
- 不可靠页面定位。
- 未清理的执行环境。

---

## 11. 架构与契约自动化测试

### 11.1 架构规则

架构约束必须通过自动化测试表达。

建议建立：

- Layer Dependency Rules。
- Package Dependency Rules。
- Public API Rules。
- Circular Dependency Rules。
- Import Restrictions。

### 11.2 Package Dependency

必须检测：

- 循环依赖。
- 未授权跨层引用。
- 应用层反向依赖领域基础。
- 重复依赖实现。
- 非预期公共 API 暴露。

### 11.3 Schema Governance

Schema 变化必须执行：

- Schema Validation。
- Contract Consumer Validation。
- Type Generation Consistency。
- Example Validation。
- Breaking Change Detection。

### 11.4 类型与 Schema 一致性

必须保证：

JSON Schema、TypeScript 类型、运行时验证三者不存在相互矛盾的定义。

不能仅依靠 `tsc` 判断 JSON Schema 业务约束正确。

### 11.5 领域不变量测试

重点检查：

- Dimension ID 唯一性。
- Metric 主要归属唯一性。
- Score ID 类型正确性。
- 评分权重有效性。
- 评分状态合法性。
- 父子维度聚合合法性。
- 证据引用完整性。
- 聚合图无环性。

---

## 12. 安全测试治理

### 12.1 安全测试分级

| 级别                 | 内容                   | 门禁               |
| -------------------- | ---------------------- | ------------------ |
| Security Unit        | 安全函数和策略单元测试 | Required           |
| Security Integration | 跨模块安全测试         | Required           |
| Network Boundary     | 真实网络边界检查       | Required           |
| Deep Security        | 深度专项测试           | Extended / Release |
| Dependency Security  | 依赖漏洞检查           | Required / Release |

### 12.2 SSRF 测试

必须验证：

- 私有 IPv4 拒绝。
- 私有 IPv6 拒绝。
- Loopback 拒绝。
- Link-Local 拒绝。
- Metadata 访问拒绝。
- 混合 DNS 结果拒绝。
- 重定向至非授权地址拒绝。

### 12.3 真实网络安全测试

必须在受控 CI 环境中进行真实访问验证。

例如：

- 浏览器尝试直连未授权私网地址。
- DNS 结果发生变化。
- Egress Gateway 不可用。
- 重定向目标变更。
- WebSocket 访问未授权 Origin。

只验证应用层函数的返回值不足以证明这些安全边界有效。

### 12.4 安全策略退化测试

应当通过测试或变异验证，确保以下错误变化能被识别：

- 默认允许私网。
- 自动放开重定向。
- 允许任意 Origin。
- 放开未知请求方法。
- 关闭 DNS/IP 校验。
- 绕过 Egress Gateway。

### 12.5 依赖安全

依赖安全检查应覆盖：

- 直接依赖。
- 间接依赖。
- 构建依赖。
- 发布依赖。

漏洞处理必须结合真实可达性、影响范围和严重程度确定修复优先级。

---

## 13. 测试状态与门禁结果

### 13.1 测试执行状态

测试采用：

- PASSED。
- FAILED。
- SKIPPED。
- BLOCKED。
- NOT_EXECUTED。
- INFRASTRUCTURE_ERROR。

### 13.2 Gate 状态

质量门禁采用：

- PASS。
- FAIL。
- BLOCKED。
- NOT_APPLICABLE。

以下情况必须注意：

| 测试状态           | Gate 判定       |
| ------------------ | --------------- |
| 全部通过           | PASS            |
| 有必需用例失败     | FAIL            |
| 测试环境不可用     | BLOCKED         |
| 未运行必需测试     | BLOCKED         |
| 经批准的不适用测试 | NOT_APPLICABLE  |
| 测试被静默跳过     | FAIL 或 BLOCKED |

SKIPPED 不能自动等于 PASS。

### 13.3 门禁聚合

只有全部 Required Gates 都满足通过条件，最终 Merge Gate 才能 PASS。

不能采用：

```text
Offline Job Passed
        |
        v
Merge Passed
```

这种忽略其他必要 Job 的聚合方式。

正确方式：

```text
Required Gate A ---- PASS
Required Gate B ---- PASS
Required Gate C ---- PASS
Required Gate D ---- PASS
Required Gate E ---- PASS
        |
        v
Merge Gate
        |
        v
      PASS
```

### 13.4 Gate Summary

必须生成汇总：

```text
Required Gates
  PASS: 12
  FAIL: 0
  BLOCKED: 0
  NOT_APPLICABLE: 0

Final Merge Gate: PASS
```

该汇总必须来自实际执行结果，而不是手工填写。

---

## 14. CI Workflow 架构

### 14.1 Workflow 分类

建议至少区分：

| Workflow            | 职责            |
| ------------------- | --------------- |
| PR Validation       | PR 必要质量门禁 |
| Main Integration    | 主分支集成验证  |
| Extended Validation | 扩展测试        |
| Release Validation  | 发布前验证      |
| Publish Workflow    | 正式发布        |

### 14.2 PR Validation

必须执行所有 Required Gates。

PR Validation 是主分支合并的基础依据。

### 14.3 Main Integration

主分支更新后，应重新运行关键验证。

确保：

- 实际合并提交得到验证。
- 多个 PR 合并后没有组合性回归。
- 共享模块变更仍然有效。

### 14.4 Extended Validation

通过定期任务、手动触发或特定代码变更触发。

包括：

- 跨浏览器。
- 性能。
- 长时间运行。
- Mutation Testing。
- 深度安全测试。

### 14.5 Release Validation

必须以明确的发布提交或候选版本执行。

不能仅使用某个旧 PR 的验证结果代替最终发布提交验证。

### 14.6 Workflow 依赖关系

Workflow 中必须清楚表达 Job 依赖。

对于 Required Gates：

- 不能因其他 Job 失败而意外跳过。
- 不能通过 Job 条件过滤导致必需测试不执行。
- 不能因部分 Job 成功就判定整体成功。

### 14.7 `continue-on-error` 使用规范

只允许以下场景使用：

- 非阻断的信息性检查。
- 实验性性能数据收集。
- 辅助诊断任务。
- 明确声明为 Extended 的测试。

以下任务禁止使用非阻断失败处理：

- 契约测试。
- 核心评分测试。
- 核心浏览器 E2E。
- Golden Regression。
- 安全边界测试。
- Required Gate 聚合。

### 14.8 Job 失败传播

所有 Required Jobs 必须能够正确向 Merge Gate 传播失败结果。

对于使用 `continue-on-error` 的历史配置，必须逐项检查：

- 原始 Job 结果。
- 最终 Job 结果。
- Workflow Overall Result。
- Branch Protection Required Checks。

不能只检查某个 Job 的普通 `success()` 结果。

---

## 15. GitHub 分支保护与合并治理

### 15.1 主分支保护

正式主分支必须启用分支保护或等效 Repository Rulesets。

至少要求：

- Pull Request 才能合并。
- Required Status Checks 必须通过。
- 禁止绕过必要质量门禁。
- 禁止未授权强制推送。
- 重要分支变更需要审查。

### 15.2 Required Status Checks

必须将 Required Gates 配置为正式 Required Status Checks。

不能仅依靠 Workflow 中存在一个名为 `merge-gate` 的 Job 就认为分支保护已经生效。

必须检查仓库实际 Branch Protection 或 Rulesets 配置。

### 15.3 审查要求

涉及以下领域的改进应当进行专项审查：

- Scoring。
- Dimension Catalog。
- Contracts。
- Browser Security。
- Evidence。
- Regression。
- CI/CD。

### 15.4 高风险变更

涉及：

- 评分算法。
- 安全策略。
- 公共数据契约。
- 评分聚合。
- 历史数据迁移。

应当提供相应的变更影响说明和测试证据。

### 15.5 合并队列

当主分支合并频率和并发较高时，可以启用 Merge Queue。

Merge Queue 必须确保合并队列中的最终合并结果仍然经过 Required Gates 验证。

---

## 16. 测试数据与执行环境治理

### 16.1 环境一致性

CI 主要执行环境必须固定：

- Node.js 版本。
- pnpm 版本。
- Playwright 版本。
- TypeScript 版本。
- 浏览器版本。
- 运行时依赖。
- 操作系统环境。

### 16.2 Lockfile

必须使用 Lockfile 安装依赖。

CI 不允许为了通过测试而在运行时随意升级依赖。

### 16.3 缓存

可以缓存：

- pnpm Store。
- 构建缓存。
- 测试数据缓存。

但缓存不能成为跳过契约验证或核心构建的理由。

缓存内容必须具有版本和依赖一致性检查。

### 16.4 测试数据隔离

测试数据必须：

- 明确来源。
- 可重复生成。
- 避免生产敏感信息。
- 不依赖真实用户账户。
- 不包含无授权的真实认证凭据。

### 16.5 外部服务

Required Tests 应优先采用本地受控服务。

如必须依赖外部服务：

- 明确外部依赖。
- 设置超时。
- 提供失败诊断。
- 明确是否阻断合并。
- 不将环境错误误报为产品功能成功。

### 16.6 执行资源

必须设置：

- Job Timeout。
- Test Timeout。
- Browser Timeout。
- Worker 数量限制。
- 总资源限制。

---

## 17. Flaky Test 与失败治理

### 17.1 Flaky Test 定义

相同代码、相同测试输入和相同受控环境下，测试结果存在不可预期变化，视为测试不稳定风险。

### 17.2 识别机制

应记录：

- 测试名称。
- 失败次数。
- 重试结果。
- 环境变化。
- 失败时间。
- 相关提交。
- 最近稳定状态。

### 17.3 重试策略

允许在限定次数内重试，用于诊断偶发环境问题。

但：

**Required Test 只要发生未被明确归因并处理的失败，就不能简单通过后续重试成功而被认定为稳定通过。**

### 17.4 隔离测试

允许将非核心不稳定测试放入隔离队列。

但必须：

- 有明确问题记录。
- 有负责人。
- 有隔离理由。
- 有修复计划。
- 有恢复日期。
- 不影响相关核心质量门禁。

### 17.5 禁止隔离情形

以下测试不得通过普通 Flaky 隔离机制被长期豁免：

- 核心评分正确性。
- 关键契约。
- 浏览器 SSRF 防护。
- 核心数据完整性。
- 关键认证和访问控制。

### 17.6 测试失败分类

失败应区分：

- PRODUCT_DEFECT。
- TEST_DEFECT。
- ENVIRONMENT_FAILURE。
- INFRASTRUCTURE_FAILURE。
- FLAKY_TEST。
- CONFIGURATION_ERROR。

不能将所有失败统一归因于代码缺陷。

---

## 18. 测试豁免与例外治理

### 18.1 豁免原则

任何 Required Gate 的豁免必须经过正式批准。

不能通过简单修改 Workflow 配置就永久取消必要测试。

### 18.2 豁免记录

至少包含：

- Exception ID。
- Gate ID。
- 豁免原因。
- 影响范围。
- 风险评估。
- 批准人。
- 创建时间。
- 失效时间。
- 替代验证措施。

### 18.3 豁免时限

所有豁免必须有明确失效时间。

不允许无限期豁免。

### 18.4 禁止豁免

以下情形原则上不得豁免：

- 存在未解决的关键安全漏洞。
- 核心评分结果已知错误。
- 核心数据完整性已经损坏。
- 存在确认的严重 SSRF 风险。
- 历史评分结果不可追溯且影响正式发布。

### 18.5 豁免披露

豁免信息必须出现在：

- PR 状态摘要。
- Release Quality Report。
- 质量基线记录。

不得静默隐藏。

---

## 19. 测试报告与质量证据

### 19.1 Test Evidence

每次必要测试执行都必须生成相应证据。

建议记录：

```typescript
interface TestExecutionEvidence {
  executionId: string;

  repository: string;

  commitSha: string;

  workflowId: string;

  workflowRunId: string;

  jobId: string;

  gateId: string;

  testSuiteId: string;

  environment: {
    os: string;
    nodeVersion: string;
    packageManagerVersion: string;
    browserVersion?: string;
  };

  startedAt: string;

  completedAt: string;

  status: 'PASSED' | 'FAILED' | 'SKIPPED' | 'BLOCKED';

  passedCount: number;

  failedCount: number;

  skippedCount: number;

  artifactReferences: string[];
}
```

### 19.2 测试产物

应保存：

- Test Report。
- Coverage Report。
- Playwright Trace。
- Screenshot。
- Golden Diff。
- Security Test Report。
- Build Artifact。
- Quality Gate Summary。

### 19.3 证据保留

核心测试报告和发布质量报告应具有明确保留策略。

包含敏感测试数据的 Artifact 必须受到权限约束。

### 19.4 报告可追溯性

每一份质量报告必须关联：

- Repository。
- Commit SHA。
- Workflow Run。
- 测试环境。
- Gate Results。

不能只保留一个没有提交版本信息的测试报告。

---

## 20. Release Pipeline 与发布治理

### 20.1 发布阶段

正式发布过程：

```text
Release Candidate
       |
       v
Version Validation
       |
       v
Full Required Tests
       |
       v
Release Gates
       |
       v
Release Approval
       |
       v
Artifact Creation
       |
       v
Artifact Validation
       |
       v
Publish
       |
       v
Post-release Verification
       |
       v
Quality Baseline
```

### 20.2 版本一致性

正式发布的 Package 必须具有：

- 明确版本号。
- 明确 Git Commit SHA。
- 明确构建环境。
- 明确依赖锁定信息。

### 20.3 构建产物

必须保证发布产物对应已经通过测试的源代码版本。

不能在测试通过后执行一套未经验证的独立构建配置，再直接发布。

### 20.4 发布前审批

下列情况必须进行额外审查：

- Breaking Change。
- 评分算法变化。
- Dimension Catalog 版本变化。
- 网络安全策略变化。
- 核心数据模型迁移。
- 公共 API 大范围变化。

### 20.5 发布后验证

正式发布后应检查：

- Package 安装。
- 公共 API。
- CLI 基础行为。
- 依赖安装。
- 主要执行入口。
- 版本元数据。

### 20.6 发布回滚

必须明确：

- 版本回退方式。
- Package 发布撤回或弃用策略。
- Schema 兼容性。
- 历史数据读取。
- 评分算法回退影响。

评分结果不得因为软件版本回滚而被静默重新计算。

---

## 21. 质量基线与持续改进

### 21.1 质量基线

每次正式发布都应创建 Engineering Quality Baseline。

记录：

- Product Version。
- Commit SHA。
- Required Gate Results。
- Release Gate Results。
- Test Coverage。
- Golden Baseline。
- Security Findings。
- Performance Baseline。
- Compatibility Status。
- Known Issues。

### 21.2 趋势分析

持续跟踪：

- 测试通过率。
- Required Gate 失败率。
- Flaky Test 比例。
- Golden Regression 差异。
- 安全问题数量。
- 关键缺陷数量。
- 平均 CI 执行时间。
- 发布失败率。
- 测试覆盖变化。

### 21.3 质量退化检测

以下情况应触发专项审查：

- 核心单元测试覆盖显著下降。
- 必要测试被跳过。
- Required Gate 数量减少。
- Golden 变更频繁。
- 安全测试不再执行。
- Flaky Test 持续增加。
- CI 频繁发生非预期失败。

### 21.4 质量门禁自身治理

CI/CD 系统本身也必须接受测试。

应定期验证：

- Required Gate 失败是否真正阻断 PR。
- `continue-on-error` 是否影响阻断逻辑。
- 必需 Job 是否可能被意外跳过。
- Merge Gate 是否检查所有必要 Job。
- Branch Protection 是否配置正确。
- Release Gate 是否具有真实阻断能力。

不能只测试被 CI 管理的应用代码，而不测试 CI 自身的治理能力。

---

## 22. 与现有仓库的实施要求

### 22.1 现有命令治理

实施时必须检查根目录 `package.json` 和所有相关 Package 的实际脚本。

统一验证命令必须明确覆盖：

- format。
- lint。
- typecheck。
- contract。
- test。
- test:governance。
- test:e2e。
- test:golden。
- test:security。
- build。
- verify。

以上是目标能力清单，不要求机械地为每个任务创建完全相同的新命令。

### 22.2 验证入口

建议统一形成：

```text
pnpm check
pnpm test
pnpm test:governance
pnpm test:e2e
pnpm test:golden
pnpm test:security
pnpm build
pnpm verify
```

具体命令名称和组合应当与现有工程结构保持一致。

### 22.3 Unified Verify

统一验证脚本必须：

1. 检查命令存在。
2. 按依赖关系执行。
3. 正确传播退出码。
4. 不忽略 Required Test 失败。
5. 生成结构化摘要。
6. 保存关键测试证据。

### 22.4 CI Workflow 整改

实施前必须重新检查：

- `.github/workflows/ci.yml`。
- Job `needs` 关系。
- `continue-on-error`。
- `if` 条件。
- Job Result。
- Merge Gate。
- Required Status Checks。

### 22.5 当前审查重点

历史仓库审查曾指出：

1. Browser E2E 采用非阻断处理。
2. Golden Regression 采用非阻断处理。
3. Merge Gate 主要检查 Offline Job。
4. `test:governance` 没有完整纳入标准验证流程。

上述问题必须作为重新核实的检查清单。

如果当前版本已经修复，应当保留修复成果，不得重复修改。

如果仍然存在，必须按照 Required Gates 规则完成整改。

---

## 23. 测试实施与验收计划

### Phase 1：Required Gates 建立

交付：

- 必需门禁清单。
- CI Job 依赖关系。
- 统一 Merge Gate。
- 退出码传播。
- 测试报告摘要。

完成标准：

任何 Required Gate 失败都能够阻止 PR 合并。

### Phase 2：核心测试补强

交付：

- Scoring Unit Tests。
- Contract Tests。
- Architecture Tests。
- Core Integration Tests。
- Browser E2E。
- Golden Regression。

完成标准：

UXQ 核心业务链有完整可执行的测试保障。

### Phase 3：安全与发布治理

交付：

- Browser Security Tests。
- Network Boundary Tests。
- Release Gates。
- Package Integrity。
- Compatibility Tests。
- Release Quality Report。

完成标准：

正式发布前能够验证功能、安全、兼容性和构建完整性。

### Phase 4：质量持续治理

交付：

- Extended Test Workflows。
- Mutation Testing。
- 性能基线。
- Flaky Test 治理。
- 质量趋势报告。
- CI 自身完整性测试。

完成标准：

质量门禁能够持续发现系统和工程治理的退化。

---

## 24. 最终验收标准

UXQ CI/CD 质量治理必须满足：

| 编号  | 验收项               | 要求                           |
| ----- | -------------------- | ------------------------------ |
| QA-01 | Required Gate 完整性 | 所有必要门禁纳入 CI            |
| QA-02 | 失败传播             | 必需测试失败必然导致 Gate 失败 |
| QA-03 | 合并约束             | Branch Protection 实际生效     |
| QA-04 | 契约测试             | 核心契约得到验证               |
| QA-05 | 架构测试             | 依赖边界得到验证               |
| QA-06 | 评分回归             | 核心评分 Golden 阻断合并       |
| QA-07 | 浏览器测试           | 核心 E2E 阻断合并              |
| QA-08 | 安全测试             | 关键网络安全边界得到验证       |
| QA-09 | 测试证据             | 执行报告可以追溯               |
| QA-10 | 豁免治理             | 例外有审批及失效日期           |
| QA-11 | 发布治理             | Release Gates 生效             |
| QA-12 | 构建一致性           | 发布产物对应已验证提交         |
| QA-13 | 回归有效性           | 测试能够发现真实缺陷           |
| QA-14 | CI 自身治理          | 门禁机制本身经过验证           |

所有 QA 验收项均必须有实际验证结果，不能仅以配置文件存在作为通过依据。

---

## 25. 最终规范要求

UXQ 的 CI/CD 与测试治理必须遵守：

1. Required Gates 是合并的必要条件。
2. Release Gates 是正式发布的必要条件。
3. Extended Gates 不能替代必要门禁。
4. 核心评分测试必须具有阻断能力。
5. 核心 Browser E2E 必须具有阻断能力。
6. 核心安全测试必须具有阻断能力。
7. Golden Regression 变化必须经过审核。
8. 测试跳过不能自动等同于通过。
9. `continue-on-error` 不得绕过 Required Gate。
10. 测试失败必须具有完整证据。
11. Flaky Test 必须得到治理。
12. Required Gate 豁免必须有时限。
13. Package 变更必须考虑消费者影响。
14. 正式发布必须经过完整验证。
15. 质量报告必须绑定具体 Commit。
16. 测试环境必须尽量确定和可复现。
17. CI 自身也必须接受质量治理。
18. 不能以代码行覆盖率替代实际行为正确性。

### 最终目标

建立一套真正有约束力的持续集成与持续交付体系。

使 UXQ 的每一次重要代码变更都必须经过契约、领域、算法、浏览器、安全和回归验证，使未经验证的核心逻辑变更无法进入正式主分支和发布版本。

**最终目标：让 CI/CD 从一个自动运行测试的工具链，升级为持续执行架构约束、保护核心正确性、控制安全风险和保障产品质量的工程治理系统。**

---

**文档结束**
