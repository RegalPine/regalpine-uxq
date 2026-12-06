# UXQ-IMP-02-01：Diagnostic Finding 生命周期规范

**文档编号**：UXQ-IMP-02-01  
**文档名称**：Diagnostic Finding 生命周期规范  
**英文名称**：Diagnostic Finding Lifecycle Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：领域模型规范 / 诊断流程规范 / 问题生命周期规范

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

---

## 1. 文档目的

### 1.1 建立背景

UXQ 通过规则评价、指标测量和证据分析识别目标产品可能存在的用户体验问题。

当前诊断能力已经能够将评价结果转换为结构化 Finding，并关联问题描述、根因假设和改进建议。

但规则失败与真实 UX 缺陷之间并不存在必然等价关系。

例如：

- 某个自动化规则检测到页面缺少特定语义属性，不代表页面一定存在实际用户障碍。
- 某个测量过程发生超时，不代表真实用户无法完成任务。
- 某个元素不符合推荐布局形式，不一定意味着用户无法理解页面。
- 某项指标得分较低，可能来自测量环境、样本不足或评价范围不匹配。
- 同一问题可能被多个规则重复发现。
- 一个已解决的问题可能因为后续版本变化重新出现。

如果缺少统一的 Finding 生命周期，会产生以下问题：

1. 规则失败直接变成已确认缺陷。
2. 自动化检测与人工判断混为一谈。
3. Finding 缺少明确的证据依据。
4. 同一问题被重复创建。
5. 问题的确认、驳回和解决过程无法追踪。
6. 历史 Finding 被覆盖或删除。
7. 改进建议与原始问题脱离。
8. 重新评价后无法识别问题是否真正解决。
9. 诊断结果中的严重度、优先级和置信度容易被混淆。

因此，需要建立完整的 Diagnostic Finding 生命周期管理体系。

### 1.2 文档目标

本规范定义：

1. Diagnostic Signal 与 Finding 的概念边界。
2. Finding 的领域模型。
3. Finding 生命周期状态。
4. 状态转换规则。
5. 问题确认机制。
6. 问题驳回机制。
7. 问题解决机制。
8. 问题重新打开机制。
9. Finding 之间的关联关系。
10. 重复 Finding 合并机制。
11. Finding 与 Evidence 的关联。
12. Finding 与 Rule、Metric、Dimension 的关联。
13. Finding 与 Improvement Proposal 的关系。
14. 生命周期审计机制。
15. 诊断结果验收标准。

### 1.3 核心目标

建立从自动化发现到问题确认，再到改进实施和效果验证的完整业务链：

```text
Rule Evaluation
      |
      v
Diagnostic Signal
      |
      v
Finding Candidate
      |
      v
Evidence Assessment
      |
      v
Finding Review
      |
      +---------------------+
      |                     |
      v                     v
Confirmed Finding     Rejected Finding
      |
      v
Improvement Planning
      |
      v
Remediation
      |
      v
Verification
      |
      +---------------------+
      |                     |
      v                     v
Resolved Finding       Reopened Finding
```

### 1.4 适用范围

适用于：

- Diagnostic。
- Rules。
- Measurement。
- Metrics。
- Evidence。
- Scoring。
- Regression。
- Improvement Management。
- Reporting。
- Inspector。
- CLI。
- Agent Skill。

---

## 2. 核心领域概念

### 2.1 Diagnostic Signal

Diagnostic Signal 是规则执行、指标分析或其他检测机制产生的原始诊断信号。

它表达：

某个检测条件被触发，或者某种需要进一步分析的异常被发现。

Diagnostic Signal 不代表真实缺陷已经成立。

例如：

```text
Rule: RULE-COLOR-CONTRAST-001

Condition:
  Contrast Ratio < Required Threshold

Result:
  FAILED

Interpretation:
  Potential Accessibility Issue
```

上述结果只是规则检测信号。

还需要根据页面环境、实际适用条件、采集证据和评价标准进行判断。

### 2.2 Finding Candidate

Finding Candidate 是经过初步整理、具有潜在问题意义、需要进一步验证的候选问题。

它需要将原始信号转换成结构化问题描述。

例如：

```text
Diagnostic Signal:
  Button contrast below configured threshold

Finding Candidate:
  某操作按钮的文字与背景可能
  存在色彩对比度不足的问题
```

Finding Candidate 不应直接表现为已经确认的 UX 缺陷。

### 2.3 Confirmed Finding

Confirmed Finding 是已经通过规定的证据验证和确认流程，能够成立的正式问题记录。

确认不一定要求真实用户研究。

某些具有确定性技术要求的问题，可以通过充分的技术证据和适用标准确认。

但如果问题涉及用户理解、满意度或认知负荷，则可能需要专家评价或真实用户研究。

### 2.4 Rejected Finding

Rejected Finding 是经过审查后被认定为不成立的问题。

驳回原因可以包括：

- 检测条件不适用。
- 自动化规则误报。
- 证据不支持结论。
- 原始测量数据不可信。
- 问题描述与实际行为不符。
- 已经存在经过批准的合理例外。

驳回不能简单理解为删除。

必须保留驳回记录和原因。

### 2.5 Resolved Finding

Resolved Finding 是已经确认存在，且经过改进和重新验证后，证明原始问题已得到解决的 Finding。

修改代码、更新页面或提交改进方案，不能直接让 Finding 进入 Resolved 状态。

必须具有验证证据。

### 2.6 Reopened Finding

Reopened Finding 是已经解决，但在后续评价、回归测试或实际使用中再次发现原问题，因而重新进入处理流程的问题。

Reopened 不等于重新创建一个毫无关联的新问题。

必须保留原始 Finding 的历史身份和处理记录。

---

## 3. Finding 与其他领域对象的边界

### 3.1 核心关系

| 对象                | 职责           | 是否代表已确认问题 |
| ------------------- | -------------- | ------------------ |
| RuleResult          | 规则执行结果   | 否                 |
| DiagnosticSignal    | 原始诊断信号   | 否                 |
| FindingCandidate    | 候选问题       | 否                 |
| ConfirmedFinding    | 正式确认的问题 | 是                 |
| ImprovementProposal | 改进建议       | 不代表问题本身     |
| VerificationResult  | 改进验证结果   | 用于证明解决情况   |

### 3.2 RuleResult 与 Finding

RuleResult 是规则执行产生的结果。

RuleResult 可以产生零个、一个或多个 DiagnosticSignal。

但不能将每一个 FAILED RuleResult 自动转换成 Confirmed Finding。

### 3.3 MetricResult 与 Finding

一个 MetricResult 可以关联多个 Finding。

例如，较低的任务成功率可能提示：

- 任务路径不清晰。
- 操作流程存在障碍。
- 页面信息理解困难。

但这些不同的问题不能仅依靠同一个指标结果自动确认。

### 3.4 ScoreResult 与 Finding

ScoreResult 可以成为问题发现的重要线索。

但低分不等于缺陷确认。

评分异常需要经过：

1. 评分结果验证。
2. 相关指标分析。
3. 证据检查。
4. 问题语义判断。

才能形成正式 Finding。

### 3.5 Evidence 与 Finding

Evidence 为 Finding 提供事实依据。

一个 Finding 可以引用多个 Evidence。

一份 Evidence 也可以被多个 Finding 引用。

但每个 Finding 必须明确其证据与问题之间的支持关系。

### 3.6 ImprovementProposal 与 Finding

ImprovementProposal 是针对 Finding 提出的改进方案。

一个 Finding 可以存在多个改进建议。

一个改进方案也可以解决多个相互关联的问题。

但是：

改进方案被创建、批准或实施，不代表 Finding 已经解决。

---

## 4. Finding 生命周期状态模型

### 4.1 状态定义

本规范建立以下正式生命周期状态：

| 状态       | 英文标识     | 含义               |
| ---------- | ------------ | ------------------ |
| 候选       | CANDIDATE    | 待验证的问题       |
| 待审查     | UNDER_REVIEW | 正在进行证据审查   |
| 已确认     | CONFIRMED    | 问题成立           |
| 已驳回     | REJECTED     | 问题不成立         |
| 待处理     | OPEN         | 已确认，尚未解决   |
| 处理中     | IN_PROGRESS  | 改进正在实施       |
| 待验证     | RESOLVING    | 改进完成，等待验证 |
| 已解决     | RESOLVED     | 已通过解决验证     |
| 已重新打开 | REOPENED     | 原问题再次出现     |
| 已关闭     | CLOSED       | 生命周期管理完成   |

### 4.2 状态关系

```mermaid id="8pdhno"
stateDiagram-v2
    [*] --> CANDIDATE

    CANDIDATE --> UNDER_REVIEW

    UNDER_REVIEW --> CONFIRMED
    UNDER_REVIEW --> REJECTED
    UNDER_REVIEW --> CANDIDATE

    CONFIRMED --> OPEN
    OPEN --> IN_PROGRESS
    IN_PROGRESS --> RESOLVING

    RESOLVING --> RESOLVED
    RESOLVING --> IN_PROGRESS

    RESOLVED --> REOPENED
    REOPENED --> IN_PROGRESS
    REOPENED --> RESOLVING

    REJECTED --> CLOSED
    RESOLVED --> CLOSED
    CLOSED --> REOPENED
```

### 4.3 CANDIDATE

初始状态。

适用于：

- 规则检测信号。
- 低分异常。
- 诊断引擎发现的潜在问题。
- 用户反馈。
- 专家初步观察。

要求：

- 存在明确问题线索。
- 能关联至少一个发现来源。
- 不能描述为已确认缺陷。
- 尚未满足正式确认要求。

### 4.4 UNDER_REVIEW

表示候选问题正在审查。

审查内容：

- 规则是否正确执行。
- 测量数据是否有效。
- 评价标准是否适用。
- 证据是否支持问题。
- 是否存在环境因素。
- 是否与其他 Finding 重复。

此阶段可以通过补充测量和增加证据完善候选问题。

### 4.5 CONFIRMED

表示问题已经得到正式确认。

确认后，必须具备：

- 明确的问题描述。
- 问题适用范围。
- 相关证据。
- 确认依据。
- 确认方式。
- 确认主体。
- 确认时间。

CONFIRMED 是问题事实成立的状态。

### 4.6 OPEN

表示问题已确认，等待处理。

OPEN 是进入正式问题治理流程的主要状态。

必须指定：

- 问题责任范围。
- 处理优先级。
- 相关改进建议或处理计划。

是否已经分配具体执行人员，可以由项目治理策略决定。

### 4.7 IN_PROGRESS

表示已开始执行改进措施。

必须关联至少一项正在实施的改进计划或处理活动。

不能只因为创建了 ImprovementProposal 就自动进入 IN_PROGRESS。

### 4.8 RESOLVING

表示改进实施已经完成，正在进行验证。

必须指定：

- 验证方案。
- 验证指标。
- 验证环境。
- 验证范围。
- 预期结果。

### 4.9 RESOLVED

表示原始问题已经通过验证。

至少需要：

1. 有效的改进实施记录。
2. 新的测量或检查结果。
3. 关联验证证据。
4. 原始问题不再成立的判定。
5. 验证结论。

RESOLVED 不表示该功能未来永远不会再次出现问题。

### 4.10 REJECTED

表示经过审查，候选问题不成立。

必须保留：

- 驳回原因。
- 审查证据。
- 驳回主体。
- 驳回时间。
- 驳回依据。

禁止直接删除 REJECTED Finding。

### 4.11 REOPENED

当已解决问题在后续评价中重新出现时，进入 REOPENED。

必须关联：

- 原始 Finding。
- 再次发现的诊断信号。
- 新的测量证据。
- 重新打开原因。

重新打开后应继续记录新的处理和验证周期。

### 4.12 CLOSED

CLOSED 表示 Finding 的当前治理周期已经结束。

适用场景：

- 已解决并完成归档。
- 被驳回并完成审核。
- 根据正式治理策略终止处理。

CLOSED 是流程管理状态，不代表问题事实在所有情况下都已经消失。

---

## 5. 状态转换规则

### 5.1 转换矩阵

| 当前状态     | 目标状态     | 是否允许 | 必要条件                       |
| ------------ | ------------ | -------- | ------------------------------ |
| CANDIDATE    | UNDER_REVIEW | 是       | 完成初步结构化                 |
| UNDER_REVIEW | CONFIRMED    | 是       | 达到确认标准                   |
| UNDER_REVIEW | REJECTED     | 是       | 有明确驳回依据                 |
| UNDER_REVIEW | CANDIDATE    | 是       | 需要补充信息                   |
| CONFIRMED    | OPEN         | 是       | 确认流程完成                   |
| OPEN         | IN_PROGRESS  | 是       | 改进工作开始                   |
| IN_PROGRESS  | RESOLVING    | 是       | 实施完成，准备验证             |
| RESOLVING    | RESOLVED     | 是       | 验证通过                       |
| RESOLVING    | IN_PROGRESS  | 是       | 验证失败，需要继续改进         |
| RESOLVED     | REOPENED     | 是       | 重新发现原问题                 |
| REOPENED     | IN_PROGRESS  | 是       | 新一轮改进开始                 |
| REOPENED     | RESOLVING    | 是       | 已有足够修复证据，直接进入验证 |
| REJECTED     | CLOSED       | 是       | 审查流程结束                   |
| RESOLVED     | CLOSED       | 是       | 归档完成                       |
| CLOSED       | REOPENED     | 条件允许 | 有新的有效证据证明问题复现     |

### 5.2 非法转换

不允许：

- CANDIDATE 直接进入 RESOLVED。
- CANDIDATE 直接进入 CLOSED。
- REJECTED 直接变为 CONFIRMED。
- OPEN 直接变为 RESOLVED。
- IN_PROGRESS 直接变为 RESOLVED。
- RESOLVING 在没有验证证据时直接变为 RESOLVED。

这些限制用于防止跳过必要的确认和验证阶段。

### 5.3 转换原子性

状态转换和对应的审计事件必须保证一致性。

不能出现：

- 状态已变化但事件未记录。
- 审计事件已记录但状态未改变。
- Finding 已解决但验证记录不存在。

### 5.4 转换权限

不同转换可以要求不同权限。

例如：

| 操作         | 角色建议                     |
| ------------ | ---------------------------- |
| 创建候选问题 | 检测引擎、评价人员           |
| 进入审查     | 评价人员                     |
| 确认问题     | 授权审查人员                 |
| 驳回问题     | 授权审查人员                 |
| 开始处理     | 处理责任人                   |
| 提交验证     | 处理责任人或执行系统         |
| 确认解决     | 授权验收人员或规则化验证机制 |
| 重新打开     | 评价人员、回归引擎           |

自动化系统可以在满足明确规则和证据要求时执行状态转换，但不能无依据地提升问题确认状态。

---

## 6. DiagnosticSignal 领域模型

### 6.1 设计目标

DiagnosticSignal 用于保存原始检测结果。

它应当具有独立的生命周期，不依赖 Finding 是否存在。

### 6.2 数据模型

```typescript
interface DiagnosticSignal {
  signalId: string;

  evaluationId: string;
  executionId: string;

  sourceType:
    'RULE' | 'METRIC' | 'SCORING' | 'USER_FEEDBACK' | 'EXPERT_REVIEW' | 'EXTERNAL_ANALYSIS';

  sourceId: string;

  dimensionIds: string[];

  metricIds: string[];

  ruleResultId?: string;

  observedCondition: string;

  signalType: string;

  evidenceReferences: string[];

  occurredAt: string;

  detectedAt: string;

  signalVersion: string;
}
```

### 6.3 信号约束

每个 Signal 必须：

- 有唯一 ID。
- 关联明确来源。
- 关联评价活动。
- 记录检测时间。
- 保留原始检测结果。
- 不得伪装为 Confirmed Finding。

### 6.4 信号状态

建议支持：

- ACTIVE。
- REVIEWED。
- LINKED。
- DISMISSED。
- SUPERSEDED。

Signal 的状态与 Finding 的状态相互独立。

例如：

多个 Signal 可以关联同一个 Finding。

一个 Signal 也可能经过评估后没有形成正式 Finding。

---

## 7. Finding 领域数据模型

### 7.1 核心结构

建议定义：

```typescript
interface DiagnosticFinding {
  findingId: string;

  findingVersion: string;

  title: string;

  description: string;

  problemStatement: string;

  status: FindingStatus;

  lifecycleType: 'OBSERVED' | 'POTENTIAL' | 'CONFIRMED';

  sourceReferences: string[];

  evidenceReferences: string[];

  dimensionIds: string[];

  metricIds: string[];

  ruleIds: string[];

  location?: FindingLocation;

  severity?: string;

  priority?: string;

  confidence?: string;

  classification?: string;

  createdAt: string;

  updatedAt: string;

  createdBy: string;
}
```

Severity、Priority 和 Confidence 在本模型中暂时作为独立属性引用，具体定义由 UXQ-IMP-02-02 负责。

### 7.2 Finding ID

Finding ID 必须全局唯一且稳定。

建议格式：

```text
FND-<ULID>
```

也可以使用 UUID 等具有足够唯一性的标识机制。

Finding ID 不应包含可能变化的维度名称、页面名称或严重度。

### 7.3 Finding Version

Finding 的每次重要内容修改都必须产生新的版本。

修改包括：

- 问题描述。
- 评价范围。
- 证据集合。
- 分类。
- 问题根因假设。
- 确认依据。

仅展示字段变化不应破坏 Finding 的历史身份。

### 7.4 问题描述

每个 Finding 必须区分：

- Title。
- Description。
- Problem Statement。

其中：

Title：简洁表达问题主题。

Description：描述问题的观察事实和具体表现。

Problem Statement：明确问题发生在什么条件下、影响什么用户或任务、产生什么影响。

不能将根因猜测直接写进 Problem Statement 并当成事实。

### 7.5 Finding Location

对于网页类评价，建议记录：

```typescript
interface FindingLocation {
  pageUrl?: string;

  pageOrigin?: string;

  route?: string;

  selector?: string;

  accessibleName?: string;

  componentReference?: string;

  viewport?: {
    width: number;
    height: number;
  };

  interactionStepId?: string;

  screenshotReference?: string;
}
```

定位信息必须允许缺失。

当选择器不稳定时，应结合组件引用、可访问名称或其他定位证据。

URL 中敏感查询参数必须脱敏。

---

## 8. Finding 来源与创建规则

### 8.1 来源类型

Finding 可以来源于：

- RULE_EVALUATION。
- METRIC_ANALYSIS。
- SCORE_ANALYSIS。
- EXPERT_REVIEW。
- USER_RESEARCH。
- USER_FEEDBACK。
- REGRESSION_ANALYSIS。
- EXTERNAL_REVIEW。

### 8.2 创建规则

每种来源都必须具有明确的创建逻辑。

例如：

规则失败：

```text
Rule Failed
    |
    v
DiagnosticSignal
    |
    v
Signal Evaluation
    |
    v
Finding Candidate
```

用户反馈：

```text
User Feedback
    |
    v
Feedback Validation
    |
    v
Finding Candidate
```

回归异常：

```text
Regression Difference
    |
    v
Regression Analysis
    |
    v
Finding Candidate
```

### 8.3 禁止规则

不得：

1. 将全部 Rule Failed 结果直接创建为 Confirmed Finding。
2. 为所有 Finding 固定赋予同一个严重度。
3. 为所有 Finding 固定赋予同一个优先级。
4. 为所有 Finding 固定赋予 HIGH Confidence。
5. 未检查证据就将问题定义为已确认。
6. 根据单个低分指标自动推断唯一根因。

### 8.4 自动创建候选问题

自动化引擎可以自动创建 CANDIDATE。

创建时必须保留原始信号和证据引用。

自动创建候选问题不需要人工审批，但必须遵守去重和数据质量规则。

---

## 9. Finding 确认机制

### 9.1 确认目标

确认的目标是判断：

**当前证据是否足以支持所描述的问题，在指定评价范围和条件下真实成立。**

### 9.2 确认依据

必须至少满足：

1. 问题描述明确。
2. 评价对象明确。
3. 适用评价条件明确。
4. 证据来源可信。
5. 证据与问题有直接关联。
6. 不存在未解决的关键反证。
7. 确认依据可以追溯。

### 9.3 确认类型

支持以下确认方式：

| 类型                       | 说明                           |
| -------------------------- | ------------------------------ |
| RULE_BASED_CONFIRMATION    | 适用的确定性规则及证据足以确认 |
| EXPERT_CONFIRMATION        | 经专业人员审查确认             |
| USER_RESEARCH_CONFIRMATION | 真实用户研究证据支持           |
| MULTI_SOURCE_CONFIRMATION  | 多种独立证据共同支持           |
| POLICY_BASED_CONFIRMATION  | 满足明确规定的合规或质量标准   |

不同类型的确认方式不能随意互换。

### 9.4 自动化确认

某些问题可以通过确定性规则自动确认。

例如：

某项明确适用的技术标准规定，特定元素必须具备明确属性；测试环境和采集数据均经过验证，证据能够证明该元素不满足要求。

此时可以采用 RULE_BASED_CONFIRMATION。

但涉及：

- 用户满意度。
- 认知负荷。
- 情绪感受。
- 信任程度。
- 用户感知易用性。

不能仅凭 DOM 或静态规则直接确认。

### 9.5 人工确认记录

人工确认必须记录：

- Reviewer ID。
- Review Time。
- Confirmation Type。
- Evidence References。
- Confirmation Rationale。
- Applicable Standard。
- Decision。

### 9.6 确认结果

确认成功：

CANDIDATE → UNDER_REVIEW → CONFIRMED → OPEN。

确认失败：

CANDIDATE → UNDER_REVIEW → REJECTED。

信息不足：

UNDER_REVIEW → CANDIDATE。

---

## 10. Finding 驳回机制

### 10.1 驳回原则

Finding 驳回必须有明确证据或理由。

不能仅以“暂时无法修复”或“没有时间处理”为理由驳回已经确认的真实问题。

### 10.2 驳回原因

支持：

- FALSE_POSITIVE。
- NOT_APPLICABLE。
- INVALID_EVIDENCE。
- INVALID_MEASUREMENT。
- INCORRECT_INTERPRETATION。
- DUPLICATE_FINDING。
- ACCEPTED_EXCEPTION。
- OUT_OF_SCOPE。
- OTHER。

### 10.3 驳回约束

驳回时必须记录：

- 原始 Finding。
- 审查依据。
- 驳回原因。
- 支撑证据。
- 操作主体。
- 决策时间。

### 10.4 已确认问题驳回

对于已经确认的 Finding，不能直接通过修改状态将其变为 REJECTED。

必须启动正式复核。

复核可以判定：

- 原始确认依据有误。
- 新证据改变了问题判断。
- 原适用范围不成立。
- 问题已经以其他方式被解决。

如果问题曾经真实成立，只是后来被修复，应使用 RESOLVED，而不是 REJECTED。

---

## 11. 重复 Finding 检测与合并

### 11.1 建立背景

同一个 UX 问题可能同时被：

- 多个 Rule 发现。
- 多个 Metric 提示。
- 多次浏览器执行发现。
- 不同评价入口重复报告。
- 人工审查和自动化检测同时发现。

这不应自动创建多个互相独立的正式问题。

### 11.2 重复判断维度

建议使用：

- Evaluation Scope。
- Target Page。
- Target Component。
- Problem Category。
- Observed Condition。
- Dimension。
- Evidence。
- Time Range。

### 11.3 重复类型

| 类型                | 含义                         |
| ------------------- | ---------------------------- |
| EXACT_DUPLICATE     | 完全相同的问题               |
| SEMANTIC_DUPLICATE  | 语义高度相似                 |
| RELATED_FINDING     | 相关但不同的问题             |
| CAUSAL_RELATIONSHIP | 存在原因与结果关系           |
| RECURRING_FINDING   | 同一个问题在不同时间再次出现 |

### 11.4 合并原则

确定为完全相同的 Finding 时，可以：

- 保留一个主要 Finding ID。
- 将重复来源关联到主要 Finding。
- 保留所有原始 Signal。
- 保留所有 Evidence。
- 记录合并操作。

不得删除原始记录和发现时间。

### 11.5 语义重复

语义相似不代表完全相同。

例如：

- 页面文字对比度不足。
- 页面文字字号过小。

两者都可能影响阅读体验，但不是同一个问题。

不能仅凭相似描述自动合并。

### 11.6 父子问题关系

有些问题存在因果或层次关系。

例如：

```text
Navigation Problem
       |
       +-- Menu Structure Unclear
       |
       +-- Navigation Label Ambiguous
       |
       +-- Navigation State Inconsistent
```

这些问题可以建立关联或父子关系，但不应把所有独立问题合并成一个 Finding。

### 11.7 重复问题识别置信度

自动去重只能产生建议。

对于语义重复的 Finding，应当经过明确的判断或审核，不允许自动删除原始问题记录。

---

## 12. Finding 与 Evidence 的关联治理

### 12.1 证据要求

每个 Finding 必须根据其类型和确认方式，具备相应的证据。

### 12.2 证据分类

包括：

- SCREENSHOT。
- DOM_SNAPSHOT。
- ACCESSIBILITY_SNAPSHOT。
- RULE_RESULT。
- METRIC_RESULT。
- SCORE_RESULT。
- USER_RESEARCH。
- INTERVIEW_RECORD。
- SURVEY_RESULT。
- INTERACTION_TRACE。
- NETWORK_EVENT。
- EXPERT_REVIEW。
- OTHER。

### 12.3 证据与结论关系

每项证据必须明确其作用：

| 关系                | 含义               |
| ------------------- | ------------------ |
| SUPPORTS            | 支持当前问题       |
| CONTRADICTS         | 与当前问题结论冲突 |
| CONTEXTUALIZES      | 提供背景           |
| DERIVED_FROM        | 由其他证据产生     |
| VERIFIES_RESOLUTION | 用于验证问题解决   |

### 12.4 证据可信度

证据的可信程度应当考虑：

- 来源可靠性。
- 采集方式。
- 时间。
- 环境。
- 完整性。
- 可复现性。
- 是否经过验证。

详细的证据来源、完整性和可信度模型由 UXQ-IMP-02-03 定义。

### 12.5 证据不足

如果证据无法支持正式确认：

- 可以保留 Finding Candidate。
- 可以请求重新测量。
- 可以要求专家审查。
- 不得自动提升为 Confirmed Finding。

### 12.6 证据变化

证据被撤销、标记无效或确认不可信时，必须重新评估其关联 Finding。

如果原始确认完全依赖已经失效的证据，Finding 必须进入重新审查流程。

---

## 13. Finding 与 Improvement Proposal

### 13.1 基本关系

Finding 描述问题。

Improvement Proposal 描述解决问题的方案。

二者必须分离。

```text
Confirmed Finding
        |
        +----------------------+
        |                      |
        v                      v
 Improvement Proposal A   Improvement Proposal B
        |                      |
        v                      v
 Implementation A        Implementation B
        |                      |
        +-----------+----------+
                    |
                    v
                Verification
```

### 13.2 一个 Finding 多个建议

同一问题可能存在多种改进方案。

例如：

- 优化信息结构。
- 修改交互流程。
- 调整文案。
- 增加错误反馈。
- 重构组件实现。

这些方案应分别保存。

### 13.3 多个 Finding 一个建议

一个改进方案也可能同时解决多个 Finding。

但必须建立明确的目标问题列表。

### 13.4 建议与确认状态

未确认 Finding 可以生成探索性建议，但必须标明：

- 假设性质。
- 适用前提。
- 待验证事项。

不能将探索性建议误认为针对已确认问题的正式改进措施。

### 13.5 改进验证要求

所有针对 Confirmed Finding 的正式改进，都应该预先定义验证标准。

验证标准包括：

- 原问题是否消失。
- 相关指标是否改善。
- 是否产生新问题。
- 是否影响其他评价维度。
- 是否满足目标质量要求。

不能仅根据代码差异或提交记录判定改进有效。

---

## 14. Finding 根因分析

### 14.1 根因假设与事实分离

根因分析必须区分：

- Observed Fact。
- Root Cause Hypothesis。
- Confirmed Root Cause。

### 14.2 Observed Fact

Observed Fact 是能够被证据直接支持的事实。

例如：

某页面的主要操作按钮没有可访问名称。

### 14.3 Root Cause Hypothesis

Root Cause Hypothesis 是针对问题形成的解释假设。

例如：

页面组件可能没有正确传递可访问名称属性。

该判断尚待验证。

### 14.4 Confirmed Root Cause

只有获得足够技术证据或研究依据后，才能标记为已确认根因。

例如：

组件渲染实现中确实遗漏了必要属性传递。

### 14.5 根因关联

一个 Finding 可以有多个根因假设。

一个根因假设也可能关联多个 Finding。

需要记录：

- Hypothesis ID。
- Description。
- Supporting Evidence。
- Contradicting Evidence。
- Verification Method。
- Status。

### 14.6 禁止行为

不得：

- 仅凭单个低分指标直接确认根因。
- 将相关性当作因果关系。
- 将 AI 生成的解释直接当作事实。
- 在没有证据时给出确定性因果结论。

AI 辅助诊断的完整规范由 UXQ-IMP-03-03 负责。

---

## 15. Finding 严重度、优先级与置信度

### 15.1 属性分离

Finding 至少需要区分三个独立属性：

| 属性       | 回答的问题       |
| ---------- | ---------------- |
| Severity   | 问题本身有多严重 |
| Priority   | 应当多优先处理   |
| Confidence | 当前结论有多可信 |

三者不能合并为一个等级。

### 15.2 Severity

Severity 衡量问题的实际影响程度。

不能单纯依据规则失败次数确定。

### 15.3 Priority

Priority 综合考虑：

- 影响范围。
- 业务重要性。
- 风险。
- 修复成本。
- 处理紧迫性。

### 15.4 Confidence

Confidence 表示当前诊断结论获得证据支持的程度。

不能将所有规则失败统一赋值为 HIGH。

### 15.5 本规范边界

本篇只确立三个属性必须分离的要求。

具体等级体系、评分计算、证据置信度映射和 FindingTemplate 定义由 UXQ-IMP-02-02 详细规定。

---

## 16. Finding 历史与审计

### 16.1 审计目标

Finding 的所有重要状态和内容变化必须有历史记录。

### 16.2 必须记录的事件

包括：

- FINDING_CREATED。
- FINDING_SUBMITTED_FOR_REVIEW。
- FINDING_CONFIRMED。
- FINDING_REJECTED。
- FINDING_ASSIGNED。
- FINDING_STARTED。
- FINDING_SUBMITTED_FOR_VERIFICATION。
- FINDING_RESOLVED。
- FINDING_REOPENED。
- FINDING_CLOSED。
- FINDING_MERGED。
- FINDING_UPDATED。
- EVIDENCE_ATTACHED。
- EVIDENCE_INVALIDATED。

### 16.3 审计事件结构

```typescript
interface FindingLifecycleEvent {
  eventId: string;

  findingId: string;

  eventType: string;

  previousStatus?: string;

  newStatus?: string;

  actor: {
    actorId: string;
    actorType: 'SYSTEM' | 'USER' | 'AGENT';
  };

  occurredAt: string;

  reason?: string;

  evidenceReferences: string[];

  relatedEntityReferences: string[];
}
```

### 16.4 历史不可覆盖

重要生命周期事件必须保持历史可追溯。

禁止直接覆盖：

- 历史状态。
- 原始问题描述。
- 原始确认依据。
- 驳回记录。
- 解决验证结果。

### 16.5 版本管理

Finding 发生重要内容变化时，必须创建新版本。

每个版本应保留：

- 变更字段。
- 变更前内容。
- 变更后内容。
- 修改理由。
- 修改主体。
- 修改时间。

---

## 17. Finding 与 Regression 集成

### 17.1 回归目标

Regression 负责验证已确认问题是否再次发生，以及既有问题是否得到持续控制。

### 17.2 原问题复现

如果后续评价发现与已解决 Finding 相同的问题：

1. 创建新的 Diagnostic Signal。
2. 检查与历史 Finding 的关联关系。
3. 判断是否为同一问题复现。
4. 关联原始 Finding。
5. 进入 REOPENED。
6. 保留新一轮复现证据。

### 17.3 新问题

如果新问题虽然相似，但：

- 发生位置不同。
- 影响用户群体不同。
- 根因不同。
- 适用范围不同。

可以创建新的 Finding，并与历史 Finding 建立 RELATED_FINDING 关系。

### 17.4 Reopened 与 Recurring

应区分：

- Reopened：原问题在被确认解决后重新出现。
- Recurring：相同或相似问题在多个评价周期反复出现。

Recurring 可以作为 Finding 的发生历史属性，不应与生命周期状态混淆。

### 17.5 回归验证

问题解决后，应根据风险设置：

- 下一次评价验证。
- 多环境验证。
- 多页面验证。
- 长期趋势验证。

不能只在修改后立即通过一次简单检查，就认定问题在所有场景都永久解决。

---

## 18. Finding 结果展示

### 18.1 基本展示字段

Inspector 和 Reporting 至少应展示：

- Finding ID。
- 标题。
- 问题描述。
- Lifecycle Status。
- Dimension。
- Metric。
- 关联规则。
- Severity。
- Priority。
- Confidence。
- 证据数量。
- 创建时间。
- 更新时间。
- 责任主体。
- 改进状态。

### 18.2 不同状态的展示

必须区分：

- 候选问题。
- 待审查问题。
- 已确认问题。
- 已驳回问题。
- 处理中问题。
- 待验证问题。
- 已解决问题。
- 已重新打开问题。

不能将所有状态统一展示为 Finding 或 Defect。

### 18.3 报告披露

评价报告必须区分：

- Signals。
- Candidates。
- Confirmed Findings。
- Rejected Findings。
- Resolved Findings。
- Reopened Findings。

总体问题数量不能直接等同于规则失败数量。

### 18.4 汇总统计

建议支持：

- 候选问题数量。
- 已确认问题数量。
- 待处理问题数量。
- 处理中问题数量。
- 已解决问题数量。
- 重新打开问题数量。
- 驳回问题数量。
- 重复问题数量。

---

## 19. 数据契约与扩展模型

### 19.1 FindingStatus

统一定义：

```typescript
type FindingStatus =
  | 'CANDIDATE'
  | 'UNDER_REVIEW'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'RESOLVING'
  | 'RESOLVED'
  | 'REOPENED'
  | 'CLOSED';
```

### 19.2 FindingSourceReference

```typescript
interface FindingSourceReference {
  sourceType:
    'DIAGNOSTIC_SIGNAL' | 'RULE_RESULT' | 'METRIC_RESULT' | 'SCORE_RESULT' | 'EXTERNAL_FEEDBACK';

  sourceId: string;

  relationType: string;
}
```

### 19.3 FindingEvidenceReference

```typescript
interface FindingEvidenceReference {
  evidenceId: string;

  relation: 'SUPPORTS' | 'CONTRADICTS' | 'CONTEXTUALIZES' | 'VERIFIES_RESOLUTION';

  required: boolean;
}
```

### 19.4 FindingRelationship

```typescript
interface FindingRelationship {
  sourceFindingId: string;

  targetFindingId: string;

  relationshipType:
    'DUPLICATE' | 'RELATED' | 'PARENT_OF' | 'CHILD_OF' | 'CAUSES' | 'RECURRING_OF' | 'SUPERSEDES';
}
```

关系方向必须进行合法性校验。

例如：

- DUPLICATE 应具有一致的合并关系。
- PARENT_OF 与 CHILD_OF 必须相互一致。
- SUPERSEDES 必须保留被替代 Finding 的历史。

### 19.5 VerificationResult

```typescript
interface FindingVerificationResult {
  verificationId: string;

  findingId: string;

  verificationType: 'AUTOMATED' | 'EXPERT_REVIEW' | 'USER_RESEARCH' | 'REGRESSION';

  criteria: string[];

  evidenceReferences: string[];

  outcome: 'PASS' | 'FAIL' | 'INCONCLUSIVE';

  verifiedAt: string;

  verifiedBy: string;
}
```

### 19.6 契约约束

上述为目标领域模型。

实施时必须检查和复用现有 `FindingTemplate`、Diagnostic Result 和 Schema 结构，避免建立职责重复的 Finding 模型。

---

## 20. 测试规范

### 20.1 状态机测试

必须验证：

- 所有合法状态转换。
- 所有非法状态转换。
- 状态转换条件。
- 状态转换权限。
- 状态转换原子性。

### 20.2 Candidate Tests

必须覆盖：

- 单一规则产生候选。
- 多规则产生同一候选。
- 低分产生候选。
- 缺失数据产生诊断信号。
- 不可信证据产生待审查问题。
- 不同来源形成关联候选。

### 20.3 Confirmation Tests

必须覆盖：

- 规则确定性确认。
- 专家确认。
- 多证据确认。
- 证据不足。
- 证据冲突。
- 适用性错误。
- 测量无效。
- 人工驳回。

### 20.4 Rejection Tests

必须覆盖：

- 误报驳回。
- 不适用驳回。
- 证据不足驳回。
- 重复问题驳回或合并。
- 已确认问题复核。
- 驳回记录保留。

### 20.5 Resolution Tests

必须覆盖：

- 没有验证证据不能解决。
- 验证通过进入 RESOLVED。
- 验证失败回到 IN_PROGRESS。
- 重新测量。
- 多条件验证。
- 证据失效后重新审查。

### 20.6 Reopen Tests

必须覆盖：

- 原问题再次出现。
- 新问题与历史问题相关。
- 不同根因问题不能错误合并。
- 重新打开后原始历史保留。
- 新一轮解决记录完整。

### 20.7 Duplicate Finding Tests

必须覆盖：

- 完全相同问题。
- 语义相似问题。
- 同一页面不同组件问题。
- 不同页面同类问题。
- 同一规则多次触发。
- 多规则发现同一问题。
- 父子问题关系。

### 20.8 Evidence Tests

必须验证：

- Finding 具有合法证据引用。
- 证据不存在时不能确认。
- 反向证据能够影响审查结果。
- 证据失效后能够触发重新审查。
- 验证解决使用新的证据引用。

### 20.9 Audit Tests

必须验证：

- 所有重要状态变化产生事件。
- 状态和事件保持一致。
- 历史事件不可覆盖。
- 审计主体能够识别。
- 不同生命周期轮次能够区分。

---

## 21. 实施分阶段计划

### Phase 1：生命周期模型统一

交付：

- DiagnosticSignal。
- FindingCandidate。
- ConfirmedFinding。
- RejectedFinding。
- ResolvedFinding。
- ReopenedFinding。
- FindingStatus。
- 状态转换校验器。

完成标准：

规则失败不再默认等同于确认缺陷，所有 Finding 都具有明确生命周期状态。

### Phase 2：证据和确认治理

交付：

- Finding Evidence Binding。
- Confirmation Workflow。
- Rejection Workflow。
- Evidence Validation。
- Finding Review。
- 审计记录。

完成标准：

正式确认和驳回都具有可追溯的证据和理由。

### Phase 3：关联及去重治理

交付：

- Finding Relationship。
- Duplicate Detection。
- Finding Merge。
- Related Findings。
- Root Cause Hypothesis。
- Improvement Proposal Binding。

完成标准：

重复问题能够被识别，相关问题能够建立关系，而不会无条件合并不同的问题。

### Phase 4：改进与回归闭环

交付：

- Finding Verification。
- RESOLVING 状态。
- RESOLVED 状态。
- REOPENED 状态。
- Regression Integration。
- Finding History。

完成标准：

能够完整追踪从问题发现到改进验证及再次出现的整个过程。

---

## 22. 当前实现整改要求

根据此前代码审查中发现的诊断实现问题，需要重点检查以下行为：

1. 是否将所有规则失败直接标记为 `CONFIRMED_DEFECT`。
2. 是否将所有问题统一赋值为 S2。
3. 是否将所有问题统一赋值为 P1。
4. 是否将所有问题统一赋值为 HIGH Confidence。
5. 是否真正读取 Rule 中的 FindingTemplate。
6. 是否保留原始 Diagnostic Signal。
7. 是否支持候选问题与正式确认问题的状态分离。
8. 是否能够关联 Evidence。
9. 是否支持驳回和解决验证。
10. 是否能够保留历史状态。

如果当前 `packages/diagnostic/src/index.ts` 仍然把规则失败直接转换成固定严重度、优先级和置信度，应优先调整。

建议采用：

```text
RuleResult
    |
    v
DiagnosticSignal
    |
    v
FindingCandidate
    |
    v
Evidence Assessment
    |
    +-------------------+
    |                   |
    v                   v
Confirmed Finding   Rejected Finding
```

`FindingTemplate` 应作为问题结构和默认分类的来源，而不是直接决定问题已经确认。

严重度、优先级及置信度应由下一篇专门规范治理。

实施前必须按照 UXQ-IMP-00-02 重新核实当前仓库分支和实际代码，已经修复的内容不得重复修改。

---

## 23. 最终验收标准

| 编号  | 验收项                 | 要求                       |
| ----- | ---------------------- | -------------------------- |
| DF-01 | Signal 与 Finding 分离 | 规则信号不直接等同正式缺陷 |
| DF-02 | 生命周期完整性         | 全部状态得到支持           |
| DF-03 | 状态转换正确性         | 非法转换被拒绝             |
| DF-04 | 证据关联               | Finding 可以追溯原始证据   |
| DF-05 | 确认机制               | 正式问题有明确确认依据     |
| DF-06 | 驳回机制               | 驳回有理由且保留记录       |
| DF-07 | 重复治理               | 支持去重和关联             |
| DF-08 | 改进关联               | Finding 与 Proposal 分离   |
| DF-09 | 解决验证               | 解决必须具有验证证据       |
| DF-10 | 重新打开               | 支持问题复现               |
| DF-11 | 历史记录               | 生命周期变更不可覆盖       |
| DF-12 | 报告展示               | 区分候选与已确认问题       |

所有验收项必须通过对应测试和行为验证，不能只检查 Schema 是否定义了相应枚举。

---

## 24. 最终规范要求

UXQ Diagnostic Finding 必须遵守：

1. RuleResult 不等于 DiagnosticSignal。
2. DiagnosticSignal 不等于 FindingCandidate。
3. FindingCandidate 不等于 ConfirmedFinding。
4. 规则失败不能直接认定真实 UX 缺陷。
5. 正式确认必须有明确依据。
6. 驳回必须保留证据和原因。
7. 已确认问题不能仅因提交代码就标记为解决。
8. 解决必须经过验证。
9. 历史问题重新出现时应建立 Reopened 关系。
10. 重复问题应保留原始信号和证据。
11. 不同问题不能因为描述相似就强制合并。
12. 根因假设与确认事实必须分离。
13. Finding 与 Improvement Proposal 必须分离。
14. Severity、Priority 和 Confidence 必须独立建模。
15. 生命周期所有重要状态变化必须可审计。
16. 未经证据支持的诊断结论不得表现为确定事实。

### 最终目标

建立一套完整、可追溯、证据驱动的 UX 问题生命周期管理机制。

使 UXQ 能够清楚地区分检测异常、潜在问题、确认缺陷、驳回问题和已解决问题，并把每个正式问题与证据、改进、验证及回归建立明确关联。

**最终目标：让 UXQ 的诊断从简单的规则失败报告，升级为具有事实依据、确认机制、处理过程和验证闭环的专业 UX 问题治理体系。**

---

**文档结束**
