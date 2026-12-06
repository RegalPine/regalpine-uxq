# UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范

**文档编号**：UXQ-IMP-00-01  
**文档名称**：UXQ 架构与实现质量改进总纲规范  
**英文名称**：UXQ Architecture and Implementation Quality Improvement Master Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：架构治理规范 / 改进实施总纲

---

## 1. 文档目的

### 1.1 建立背景

UXQ 是一个面向用户体验质量评价的工程化平台，旨在通过可定义、可执行、可测量、可评分、可追溯和可回归的评价体系，实现 UX 质量的系统化管理。

现有工程已经建立了模块化架构、Schema 契约体系、浏览器执行能力、指标测量、规则评价、评分、证据管理、诊断、回归和报告等基础能力。

但在架构和实现审查过程中，发现以下方面仍需进一步完善：

1. 评价维度体系与实现契约存在不一致。
2. 评分策略部分配置项与实际计算行为不完全一致。
3. 缺失数据处理策略存在声明与实现偏差。
4. 评分结果的重复计入检查存在逻辑缺陷。
5. 浏览器自动重定向存在访问边界校验风险。
6. 核心浏览器测试和 Golden Regression 尚未成为完整的合并质量门禁。
7. 诊断结果的置信度和问题确认机制需要完善。
8. UX 指标的测量有效性和证据可信度需要体系化建设。
9. 多包架构需要进一步明确依赖边界和治理规则。

本规范建立统一的改进目标、技术原则、质量要求和实施路线。

### 1.2 核心目标

将 UXQ 从功能较完整的 UX 自动化评价工具，提升为具有可信测量、可靠评价、证据追溯和持续改进能力的 UX 质量评价与治理平台。

目标包括：

- 统一 UX 评价领域模型。
- 保证指标定义和评分计算的语义一致性。
- 保证评价结果可解释、可复现、可审计。
- 建立可靠的证据管理机制。
- 强化浏览器执行安全边界。
- 建立完整的自动化测试与持续集成门禁。
- 建立规则发现、诊断分析和人工确认的职责边界。
- 支持后续 AI 辅助诊断和改进验证。

### 1.3 规范适用范围

本规范适用于：

- UXQ 核心领域模型。
- Contracts 与 Schema。
- Measurement 与 Metrics。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。
- Execution。
- Browser。
- Reporting。
- CLI、Inspector 和其他应用入口。
- CI/CD 和工程治理体系。

本规范不要求重新开发 UXQ，也不要求一次性重构所有现有模块。

改进原则是：在保持现有有效架构和功能兼容性的前提下，逐步修复关键问题并增强领域能力。

---

## 2. 产品定位与架构原则

### 2.1 产品定位

UXQ 应定位为：

**UX Quality Evaluation and Governance Platform**

中文定位：

**用户体验质量评价与治理平台**

UXQ 的核心职责不是简单执行页面测试，而是提供 UX 质量的定义、测量、评价、诊断、改进和验证能力。

### 2.2 核心能力模型

UXQ 应建立以下完整能力链：

1. Evaluation Definition：评价定义。
2. Evaluation Execution：评价执行。
3. UX Measurement：用户体验测量。
4. Evidence Management：评价证据管理。
5. Quality Scoring：质量评分。
6. Rule Evaluation：规则评价。
7. UX Diagnosis：体验问题诊断。
8. Improvement Planning：改进方案管理。
9. Regression Evaluation：改进回归评价。
10. Quality Governance：质量治理。

### 2.3 架构基本原则

#### P-01 领域模型优先

所有核心业务能力必须建立在明确的领域模型之上。

不允许仅为了实现方便，将业务概念直接表现为无约束的 JSON 对象、字符串常量或临时计算结构。

#### P-02 契约一致性

Schema、TypeScript 类型、运行时校验、业务逻辑和报告输出必须保持一致。

不允许出现配置声明支持某种能力，而实现没有对应行为的情况。

#### P-03 测量与评价分离

测量负责产生事实数据。

评价负责根据评价标准解释事实数据。

两者不能混为一谈。

#### P-04 证据驱动

评价结论、诊断结论和改进建议都必须具有明确的证据关联。

证据不足时必须明确披露，不得以推测代替事实。

#### P-05 确定性优先

能够通过确定性算法完成的测量和计算，必须优先采用确定性实现。

AI 只能补充解释、推理和建议能力，不得篡改基础测量数据。

#### P-06 安全默认

浏览器执行和外部资源访问必须默认采用限制性策略。

不能将访问安全建立在调用方正确配置的假设之上。

#### P-07 可复现性

相同的评价定义、输入数据、规则版本、指标版本和评分策略，在相同的执行环境下应产生一致的评价结果。

#### P-08 渐进式演进

保留现有有效模块和接口，通过版本化契约、适配器和迁移策略完成架构演进。

---

## 3. 目标架构

### 3.1 架构分层

UXQ 采用三层逻辑架构。

#### 第一层：Domain Foundation

负责统一的领域基础能力。

包括：

- Core。
- Contracts。
- Shared Domain Models。
- Identity and Versioning。
- Domain Invariants。

职责：

- 建立基础领域对象。
- 定义核心标识体系。
- 管理契约版本。
- 定义公共不变量。
- 提供统一验证机制。

#### 第二层：Evaluation Domain

负责 UX 评价领域核心能力。

包括：

- Measurement。
- Metrics。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。
- Improvement Management。

职责：

- 定义评价指标。
- 实施 UX 测量。
- 执行规则评价。
- 管理评价证据。
- 生成评分结果。
- 产生诊断发现。
- 管理改进及回归验证。

#### 第三层：Application and Integration

负责应用编排与外部技术集成。

包括：

- Execution。
- Browser。
- Reporting。
- CLI。
- Inspector。
- Playground。
- Agent Skill。
- External Integrations。

职责：

- 编排完整评价流程。
- 提供浏览器和外部执行环境。
- 提供用户交互入口。
- 输出评价报告。
- 对接外部工具和自动化工作流。

### 3.2 目标评价流程

```text
Evaluation Definition
        |
        v
Evaluation Planning
        |
        v
Evaluation Execution
        |
        +---------------------+
        |                     |
        v                     v
Browser Measurement     External Evidence
        |                     |
        +----------+----------+
                   |
                   v
           Evidence Management
                   |
                   v
           Measurement Results
                   |
                   v
             Rule Evaluation
                   |
                   v
             Quality Scoring
                   |
                   v
             UX Diagnosis
                   |
                   v
          Improvement Planning
                   |
                   v
          Regression Evaluation
                   |
                   v
           Quality Governance
```

### 3.3 核心架构约束

1. Browser 不得直接承担评分业务逻辑。
2. Measurement 不得直接决定总体质量等级。
3. Scoring 不得自行推断缺失的测量事实。
4. Diagnostic 不得绕过 Evidence 直接确认问题。
5. Reporting 不得重新实现评分计算。
6. Execution 负责工作流编排，不应成为所有领域逻辑的集中实现位置。
7. CLI、Inspector 和 Skill 不应分别实现不同版本的评价规则。

---

## 4. 核心领域模型改进要求

### 4.1 Dimension Catalog

UXQ 必须建立统一的评价维度目录。

评价维度需要支持层次化定义，不能将维度体系简单固化为散落在多个模块中的枚举。

必须统一以下信息：

- Dimension ID。
- Parent Dimension ID。
- Name。
- Description。
- Evaluation Scope。
- Applicable Contexts。
- Metric References。
- Aggregation Policy。
- Version。
- Lifecycle Status。

特别要求：

必须先解决现有六维实现与十六维产品描述之间的关系。

在正式确认之前，不得直接把两组数字合并或者简单扩充枚举。

### 4.2 Metric Definition

每个指标必须具备完整定义。

至少包括：

- Metric ID。
- Metric Name。
- Metric Description。
- Associated Dimensions。
- Operational Definition。
- Measurement Method。
- Measurement Unit。
- Measurement Direction。
- Evidence Requirements。
- Applicable Contexts。
- Excluded Contexts。
- Validity Information。
- Reliability Information。
- Metric Version。

### 4.3 Evidence

Evidence 必须成为独立领域对象。

不得仅仅将证据视作评价报告的附件。

证据必须支持：

- 来源识别。
- 采集方式记录。
- 时间记录。
- 环境记录。
- 关联指标。
- 关联评价运行。
- 数据完整性验证。
- 来源追溯。
- 有效性判断。
- 适用范围说明。

### 4.4 Finding

诊断发现必须区分：

- Diagnostic Signal。
- Finding Candidate。
- Confirmed Finding。
- Rejected Finding。
- Resolved Finding。

规则执行失败本身不能直接等同于已确认 UX 缺陷。

### 4.5 Improvement Proposal

改进建议必须关联：

- 目标 Finding。
- 支撑 Evidence。
- Root Cause Hypothesis。
- Recommended Action。
- Expected Outcome。
- Verification Criteria。
- Risk。
- Implementation Status。

---

## 5. 评分引擎改进要求

### 5.1 基本原则

评分必须具备：

- 明确的输入。
- 明确的计算方法。
- 明确的数据完整性要求。
- 明确的缺失值处理策略。
- 明确的维度权重。
- 明确的结果解释。
- 明确的评分版本。

### 5.2 覆盖率约束

必须分别支持：

- 全局最低覆盖率。
- 维度最低覆盖率。
- 必要指标覆盖率。

建议默认采用以下约束：

有效维度最低覆盖率不得低于全局和该维度分别声明的最低要求。

其计算要求为：

```text
effectiveMinimumCoverage =
  max(
    globalMinimumCoverage,
    dimensionMinimumCoverage
  )
```

覆盖率不足时，不得将不完整数据直接包装为完整评分。

### 5.3 缺失值处理

当前版本必须区分：

- NOT_MEASURED。
- MEASUREMENT_FAILED。
- NOT_APPLICABLE。
- INVALID。
- EXCLUDED。
- IMPUTED。

未真正实现插补算法之前，不得允许 `IMPUTE_WITH_METHOD` 作为具有实际插补能力的有效策略。

建议当前优先采用：

`EXCLUDE_WITH_DISCLOSURE`

要求：

1. 缺失数据不能被当作零分。
2. 缺失数据不能被当作满分。
3. 必须披露缺失原因。
4. 必须披露有效指标数量。
5. 必须记录覆盖率。
6. 必须披露排除的数据对评分结果的影响。

### 5.4 聚合正确性

必须明确：

- Metric Result 与 Score Result 的关系。
- Score Result 与 Dimension Result 的关系。
- Dimension Result 与 Overall Result 的关系。

各层聚合必须具有唯一的输入归属关系。

同一个评分结果不得在同一聚合范围内被重复计入。

允许一个指标服务多个评价维度，但必须明确其维度绑定和权重分配规则。

### 5.5 评分可解释性

必须支持从总体分数向下追溯：

```text
Overall Score
    |
    v
Dimension Score
    |
    v
Metric Score
    |
    v
Measurement Result
    |
    v
Evidence
```

任何无法追溯到实际输入和计算依据的评分结果，都不能被视为完整的可审计评分结果。

---

## 6. 浏览器执行安全要求

### 6.1 基本要求

Browser Execution 必须采用纵深防御策略。

至少包括：

- URL Validation。
- Origin Allowlist。
- Protocol Restrictions。
- DNS Resolution Validation。
- Private Network Restrictions。
- Redirect Validation。
- Request Method Restrictions。
- Download Restrictions。
- Resource Limits。
- Execution Timeout。
- Network Isolation。

### 6.2 重定向策略

必须将重定向过程视为独立的网络访问操作。

每次重定向都必须重新验证：

1. 目标 URL。
2. 目标协议。
3. 目标 Origin。
4. DNS 解析结果。
5. IP 地址访问边界。
6. 访问白名单。
7. 重定向次数限制。

不得仅验证原始 URL 后，就允许浏览器自动访问任意重定向目标。

### 6.3 安全测试

必须覆盖：

- 白名单到非白名单重定向。
- 公网到回环地址重定向。
- 公网到私有地址重定向。
- HTTPS 到 HTTP 重定向。
- 多级重定向。
- DNS 解析变化。
- 重定向循环。
- 非 HTTP 协议访问。

---

## 7. Diagnostic 与 AI 诊断改进要求

### 7.1 确定性诊断

规则评价负责产生确定性的诊断信号。

Diagnostic 负责将诊断信号转换为结构化发现。

必须区分：

- 规则执行成功。
- 规则执行失败。
- 证据不足。
- 评价不适用。
- 需要人工确认。

### 7.2 FindingTemplate

诊断结果必须优先使用规则定义中的 FindingTemplate。

不得将所有规则失败统一赋值为固定严重程度、固定优先级和固定置信度。

严重度、优先级和置信度必须分别定义。

### 7.3 AI 诊断

AI 可以参与：

- 证据分析。
- 问题归类。
- 根因假设。
- 问题关联。
- 改进建议。
- 预期效果分析。
- 验证方案生成。

但 AI 输出必须标明：

- 推理依据。
- 关联证据。
- 推测成分。
- 置信程度。
- 未知信息。
- 人工确认状态。

AI 不得直接修改确定性测量结果，不得将未经验证的假设标记为确认事实。

---

## 8. UX 测量有效性要求

### 8.1 核心原则

UXQ 必须区分：

- 可直接观察的技术事实。
- 根据技术事实计算的测量结果。
- 根据测量结果形成的评价判断。
- 必须通过用户研究才能获得的体验结论。

不得将代理指标直接等同于完整 UX 构念。

### 8.2 Measurement Validity

每个正式指标必须说明：

1. 测量对象。
2. 测量目的。
3. 操作性定义。
4. 测量方法。
5. 测量环境。
6. 数据来源。
7. 可靠性依据。
8. 有效性依据。
9. 适用限制。
10. 基准来源。

### 8.3 测量类型

建议将测量能力区分为：

- Automated Measurement。
- Expert Evaluation。
- User Research。
- Behavioral Measurement。
- Visual Evaluation。
- Accessibility Evaluation。

各种测量来源可以共同参与评价，但必须保留各自的测量性质和证据类型。

---

## 9. CI/CD 与测试治理要求

### 9.1 质量门禁

必须将测试区分为：

**Required Gates**

- Format。
- Lint。
- Type Check。
- Schema Validation。
- Contract Tests。
- Unit Tests。
- Architecture Tests。
- Core Browser E2E。
- Golden Regression。

**Extended Gates**

- Cross-browser Tests。
- Long-running Tests。
- Performance Tests。
- Stress Tests。
- Extended Compatibility Tests。

### 9.2 合并要求

Required Gates 必须作为合并的阻断条件。

不得使用非阻断的测试结果替代核心能力的合格证明。

任何测试被暂时排除时，必须记录：

- 排除原因。
- 影响范围。
- 风险。
- 责任模块。
- 恢复条件。

### 9.3 治理命令

所有核心治理命令必须纳入统一验证入口。

包括现有的：

- check。
- test。
- test:governance。
- build。
- verify。

不得存在已经定义但长期未参与标准验证流程的关键治理任务。

---

## 10. 包架构治理要求

### 10.1 包分类

必须按照以下三个逻辑层级管理模块：

1. Domain Foundation。
2. Evaluation Domain。
3. Application and Integration。

### 10.2 依赖原则

必须满足：

- 基础领域包不得依赖应用入口。
- 领域核心不得依赖 CLI 或 Inspector。
- Browser 不得直接实现 Scoring。
- Reporting 不得反向成为评分引擎。
- Execution 不得成为所有领域逻辑的唯一归属。
- 不允许形成无法解释的循环依赖。

### 10.3 包治理

每个包必须明确：

- 包定位。
- 所属架构层。
- 公共 API。
- 内部 API。
- 允许依赖。
- 禁止依赖。
- 版本兼容策略。
- 测试责任。

---

## 11. 分阶段实施计划

### Phase 1：Core Correctness and Security

目标：修正影响评价正确性和系统安全的基础问题。

交付：

- Dimension Catalog 统一。
- 评分覆盖率修复。
- 缺失数据策略修复。
- 重复计分检查修复。
- 浏览器重定向安全修复。
- CI 核心门禁修复。

完成标准：

所有基础契约、关键评分逻辑、访问安全和核心测试门禁符合本规范。

### Phase 2：Measurement Trust and Diagnosis

目标：建立可信赖的 UX 评价体系。

交付：

- Diagnostic 分级。
- FindingTemplate 映射。
- Evidence Provenance。
- Metric Validity。
- Scoring Calibration。
- Regression Comparability。

完成标准：

评价结果可解释、可追溯，测量结论与诊断结论具有明确的证据边界。

### Phase 3：Architecture Evolution and Productization

目标：建立长期演进能力。

交付：

- 包依赖治理。
- Metric / Rule / Evidence 扩展机制。
- AI Diagnostic。
- UX Quality Dashboard。
- 发布和兼容性治理。
- 性能和规模化测试。

完成标准：

支持稳定扩展评价能力，并通过治理体系维持长期质量。

---

## 12. 改进规范文档目录

本系列采用 `UXQ-IMP` 前缀。

### UXQ-IMP-00：总体架构与治理

| 编号          | 文档名称                       |
| ------------- | ------------------------------ |
| UXQ-IMP-00-01 | UXQ 架构与实现质量改进总纲规范 |
| UXQ-IMP-00-02 | UXQ 改进实施与变更治理规范     |
| UXQ-IMP-00-03 | UXQ 架构质量与验收评价规范     |

### UXQ-IMP-01：核心正确性与安全

| 编号          | 文档名称                                 |
| ------------- | ---------------------------------------- |
| UXQ-IMP-01-01 | UX 评价维度体系与 Dimension Catalog 规范 |
| UXQ-IMP-01-02 | 评分计算与覆盖率治理规范                 |
| UXQ-IMP-01-03 | 缺失数据处理与评分完整性规范             |
| UXQ-IMP-01-04 | 评分聚合与重复计分防护规范               |
| UXQ-IMP-01-05 | 浏览器网络访问与重定向安全规范           |
| UXQ-IMP-01-06 | CI/CD 质量门禁与测试治理规范             |

### UXQ-IMP-02：测量可信度与诊断

| 编号          | 文档名称                         |
| ------------- | -------------------------------- |
| UXQ-IMP-02-01 | Diagnostic Finding 生命周期规范  |
| UXQ-IMP-02-02 | FindingTemplate 与诊断置信度规范 |
| UXQ-IMP-02-03 | Evidence Provenance 证据溯源规范 |
| UXQ-IMP-02-04 | UX Metric 测量有效性规范         |
| UXQ-IMP-02-05 | UX 评价评分校准规范              |
| UXQ-IMP-02-06 | UX 回归评价与结果可比性规范      |

### UXQ-IMP-03：架构演进与产品化

| 编号          | 文档名称                            |
| ------------- | ----------------------------------- |
| UXQ-IMP-03-01 | UXQ 包架构与依赖治理规范            |
| UXQ-IMP-03-02 | UXQ 评价能力扩展机制规范            |
| UXQ-IMP-03-03 | AI 辅助诊断与改进建议规范           |
| UXQ-IMP-03-04 | UX Quality Dashboard 与治理流程规范 |
| UXQ-IMP-03-05 | 版本发布与兼容性治理规范            |
| UXQ-IMP-03-06 | 性能容量与规模化测试规范            |

---

## 13. 统一验收原则

所有改进规范必须遵循以下验收原则：

### 13.1 契约验收

Schema、类型、运行时校验和实际行为一致。

### 13.2 行为验收

所有声明支持的配置和策略都必须具有真实可验证的执行行为。

### 13.3 安全验收

涉及外部资源访问、浏览器执行和数据处理的能力必须具备边界测试。

### 13.4 数据验收

数据必须具有来源、状态和有效性，不能把不确定数据伪装为确定事实。

### 13.5 回归验收

改进不得破坏现有合法功能。兼容性变化必须明确记录。

### 13.6 文档验收

每项能力必须有对应的定义、实现约束、测试要求和验收标准。

---

## 14. 规范约束与后续执行

1. 本规范是 UXQ-IMP 系列的总纲文件。
2. 后续专项规范不得违反本规范定义的架构原则。
3. 专项规范可以对本规范进行细化，但不得擅自改变已经冻结的基础原则。
4. 对现有代码的修改必须先确认当前实现状态，避免重复修复已经解决的问题。
5. 所有重要契约变化必须考虑兼容性与迁移。
6. 不以增加包数量、指标数量或者代码规模作为改进完成的判断标准。
7. 改进完成以行为正确性、测量可信度、安全性和质量门禁为依据。

---

## 15. 最终目标

UXQ 的长期目标不是获得一个看起来更全面的 UX 评分系统，而是建立一套真正具有工程可信度的 UX 质量治理体系。

其核心能力应当能够回答：

- 评价什么？
- 为什么评价？
- 怎样测量？
- 依据什么证据？
- 如何计算评分？
- 评分是否可信？
- 发现了什么问题？
- 问题是否得到确认？
- 建议如何产生？
- 改进是否有效？
- 如何持续防止质量退化？

**最终目标：让 UX 质量从主观经验驱动的评价活动，逐步发展为可定义、可测量、可解释、可追溯、可验证和可持续治理的工程体系。**

---

**文档结束**
