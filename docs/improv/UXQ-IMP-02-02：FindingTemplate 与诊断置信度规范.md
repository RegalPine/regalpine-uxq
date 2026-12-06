# UXQ-IMP-02-02：FindingTemplate 与诊断置信度规范

**文档编号**：UXQ-IMP-02-02  
**文档名称**：FindingTemplate 与诊断置信度规范  
**英文名称**：Finding Template and Diagnostic Confidence Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：诊断模型规范 / 问题分类规范 / 诊断可信度规范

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

---

## 1. 文档目的

### 1.1 建立背景

UXQ 通过规则、指标、测量和证据分析发现潜在的 UX 问题。

这些问题可能来自：

- 自动化规则检测。
- UX 指标测量。
- 评分异常分析。
- 专家评价。
- 用户研究。
- 用户反馈。
- 回归测试。
- AI 辅助诊断。

不同来源产生的问题，其证据类型、可靠性、影响程度和处理方式并不相同。

例如：

一个自动化规则检测到按钮缺少可访问名称，可以产生具有明确技术证据的问题候选。

一个指标显示用户任务耗时较长，可以产生效率问题线索，但不能仅凭这一测量就确认其根因是导航设计不合理。

一个用户满意度较低的调查结果，可以形成体验问题，但仍然需要考虑样本数量、用户群体、调查方式和评价环境。

如果没有统一的 FindingTemplate 和置信度模型，会产生以下问题：

1. 不同来源的问题使用不同结构。
2. 相同类型的问题出现描述不一致。
3. 规则失败直接获得固定严重度。
4. 问题严重程度与诊断置信度混淆。
5. 处理优先级缺少合理依据。
6. 证据不足的问题被标记为 HIGH Confidence。
7. 多条相关证据被错误地当成多条独立证据。
8. AI 推理结果被误认为确定事实。
9. 诊断报告无法解释置信度的来源。
10. 不同版本的 Finding 难以比较和治理。

### 1.2 文档目标

建立统一的 FindingTemplate 和 Diagnostic Confidence 治理体系，定义：

1. FindingTemplate 的职责与边界。
2. Finding 分类体系。
3. FindingTemplate 数据模型。
4. 模板变量与描述生成规则。
5. 规则结果向 Finding 的映射。
6. Severity 严重程度评价。
7. Priority 处理优先级评价。
8. Diagnostic Confidence 诊断置信度评价。
9. 证据支持与反向证据处理。
10. 根因置信度与问题置信度分离。
11. 人工审查和 AI 辅助诊断的权限边界。
12. 置信度校准与测试要求。

### 1.3 核心目标

建立统一的问题诊断模型：

```text
Detection Source
      |
      v
FindingTemplate
      |
      v
Finding Candidate
      |
      +----------------------+
      |                      |
      v                      v
Problem Classification   Evidence Assessment
      |                      |
      v                      v
Severity Assessment     Confidence Assessment
      |                      |
      +----------+-----------+
                 |
                 v
          Priority Assessment
                 |
                 v
           Finding Review
                 |
                 v
          Diagnostic Finding
```

### 1.4 适用范围

适用于：

- Diagnostic。
- Rules。
- Metrics。
- Scoring。
- Evidence。
- Finding。
- Improvement Proposal。
- Regression。
- Reporting。
- Inspector。
- CLI。
- Agent Skill。
- AI Diagnostic Engine。

---

## 2. 核心概念与职责边界

### 2.1 FindingTemplate

FindingTemplate 是用于定义某一类问题如何被识别、描述、分类和呈现的标准化模板。

它负责：

- 问题类型定义。
- 标准问题标题。
- 问题描述结构。
- 必要上下文。
- 适用条件。
- 证据要求。
- 关联维度。
- 相关指标和规则。
- 默认诊断分类。
- 建议验证方式。

FindingTemplate 不负责直接确认问题是否成立。

### 2.2 Finding Classification

Finding Classification 是对问题所属领域和问题类型进行分类。

例如：

- Accessibility Issue。
- Interaction Issue。
- Navigation Issue。
- Content Issue。
- Feedback Issue。
- Performance-related UX Issue。

分类回答：

**这属于哪一类问题？**

### 2.3 Severity

Severity 用于描述问题如果成立，其对用户体验和任务结果可能造成的影响程度。

Severity 回答：

**这个问题本身有多严重？**

### 2.4 Priority

Priority 用于表示问题在当前项目或评价范围内的处理顺序。

Priority 回答：

**这个问题应该多优先处理？**

### 2.5 Diagnostic Confidence

Diagnostic Confidence 用于表示现有证据对当前诊断结论的支持程度。

Confidence 回答：

**我们有多大程度的依据相信这个诊断结论成立？**

Confidence 不等于问题发生概率，也不自动等于统计学置信水平。

### 2.6 Root Cause Confidence

Root Cause Confidence 专门描述根因假设的可信程度。

它与 Finding Confidence 分离。

即使一个问题已经得到确认，其具体根因仍然可能未知。

### 2.7 五类对象关系

| 对象            | 主要职责         | 是否直接决定问题成立 |
| --------------- | ---------------- | -------------------- |
| FindingTemplate | 定义问题表达结构 | 否                   |
| Classification  | 确定问题类型     | 否                   |
| Severity        | 评价影响程度     | 否                   |
| Priority        | 决定处理顺序     | 否                   |
| Confidence      | 表达证据支持程度 | 不能单独决定         |

正式问题确认仍然遵循 UXQ-IMP-02-01 的生命周期和确认机制。

---

## 3. Finding 分类体系

### 3.1 分类原则

UXQ 必须建立统一的 Finding Classification Catalog。

分类体系应当：

- 反映 UX 问题的实际语义。
- 不与 Dimension ID 混淆。
- 不与 Metric ID 混淆。
- 不与 Rule ID 混淆。
- 支持层级分类。
- 支持多个相关标签。
- 支持版本演进。

### 3.2 一级问题分类

建议建立以下一级分类。

| ID   | 分类           | 英文名称                        | 说明                               |
| ---- | -------------- | ------------------------------- | ---------------------------------- |
| FC01 | 任务完成问题   | Task Completion Issue           | 用户无法有效完成目标任务           |
| FC02 | 操作效率问题   | Interaction Efficiency Issue    | 操作成本过高或存在不必要步骤       |
| FC03 | 信息理解问题   | Information Comprehension Issue | 信息表达或组织难以理解             |
| FC04 | 信息架构问题   | Information Architecture Issue  | 信息层次、分类及导航结构存在问题   |
| FC05 | 可访问性问题   | Accessibility Issue             | 用户访问和操作存在无障碍障碍       |
| FC06 | 交互一致性问题 | Interaction Consistency Issue   | 交互行为和状态存在不一致           |
| FC07 | 交互可靠性问题 | Interaction Reliability Issue   | 交互执行和状态结果不可靠           |
| FC08 | 错误处理问题   | Error Handling Issue            | 错误预防、提示或恢复能力不足       |
| FC09 | 视觉呈现问题   | Visual Presentation Issue       | 视觉结构、层次和呈现存在问题       |
| FC10 | 内容质量问题   | Content Quality Issue           | 文案、内容准确性和表达质量存在问题 |
| FC11 | 性能感知问题   | Perceived Performance Issue     | 响应表现影响用户体验               |
| FC12 | 用户信任问题   | User Trust Issue                | 信息透明度、安全感或信任存在问题   |
| FC13 | 包容性问题     | Inclusive Design Issue          | 特定用户群体存在使用障碍           |
| FC14 | 主观体验问题   | Subjective Experience Issue     | 满意度、情感或整体体验存在问题     |

### 3.3 分类与评价维度的关系

Finding Classification 与 Dimension Catalog 是不同体系。

例如：

一个 FC05 可访问性问题，可能关联 D04 可访问性与包容性。

但并不是所有关联 D04 的 Finding 都必须使用 FC05。

类似地：

- FC02 通常关联 D02。
- FC03 通常关联 D03。
- FC07 通常关联 D05。
- FC14 通常关联 D06。

这些只是常见映射，不构成强制一对一关系。

### 3.4 分类层级

建议支持两级分类：

```text
Finding Classification
       |
       v
Root Category
       |
       v
Subcategory
       |
       v
FindingTemplate
```

例如：

```text
FC05 Accessibility Issue
    |
    +-- FC05.01 Keyboard Accessibility
    |
    +-- FC05.02 Semantic Accessibility
    |
    +-- FC05.03 Color Contrast
    |
    +-- FC05.04 Focus Management
    |
    +-- FC05.05 Assistive Technology
```

分类目录应当独立版本化。

### 3.5 多分类约束

一个 Finding 可以具有：

- 一个主要分类。
- 多个辅助分类。

但同一个分类目录版本中，不允许同一 Finding 重复设置相同分类。

主要分类用于报告汇总和问题统计。

辅助分类用于分析和关联查询。

### 3.6 分类生命周期

采用：

- DRAFT。
- ACTIVE。
- DEPRECATED。
- RETIRED。

已经进入历史 Finding 的分类定义不得直接删除。

---

## 4. FindingTemplate 架构

### 4.1 设计原则

FindingTemplate 必须采用结构化定义。

不允许只通过一个标题字符串和一段固定描述表达所有问题。

### 4.2 模板组成

每个 FindingTemplate 至少包含：

1. Template ID。
2. Template Version。
3. Template Name。
4. Description。
5. Classification。
6. Applicable Dimensions。
7. Related Metrics。
8. Related Rules。
9. Applicability Criteria。
10. Problem Statement Template。
11. Evidence Requirements。
12. Diagnostic Guidance。
13. Recommended Verification。
14. Default Severity Profile。
15. Lifecycle Guidance。

### 4.3 FindingTemplate 生命周期

```text
DRAFT
  |
  v
VALIDATING
  |
  v
APPROVED
  |
  v
ACTIVE
  |
  v
DEPRECATED
  |
  v
RETIRED
```

只有 ACTIVE 模板可以被正式诊断流程使用。

### 4.4 模板与 Finding

一个 Finding 可以引用一个主要 FindingTemplate。

也可以关联多个辅助模板，但必须明确主要模板。

模板升级不能自动改变已有 Finding 的历史描述和分类。

### 4.5 模板不可变原则

正式发布的模板版本不可直接覆盖。

修改问题语义、必要证据或适用条件时，必须生成新版本。

---

## 5. FindingTemplate 数据模型

### 5.1 核心模型

建议：

```typescript
interface FindingTemplate {
  templateId: string;

  templateVersion: string;

  name: string;

  description: string;

  status: 'DRAFT' | 'VALIDATING' | 'APPROVED' | 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

  classification: {
    primaryCategoryId: string;
    secondaryCategoryIds: string[];
  };

  dimensionIds: string[];

  metricIds: string[];

  ruleIds: string[];

  applicability: ApplicabilityDefinition;

  titleTemplate: string;

  descriptionTemplate: string;

  problemStatementTemplate: string;

  evidenceRequirements: EvidenceRequirement[];

  diagnosticGuidance: string[];

  verificationGuidance: string[];

  severityProfile: SeverityProfile;

  versionMetadata: TemplateVersionMetadata;
}
```

实际 Schema 必须对各字段进行严格约束，不允许通过无约束的任意 JSON 数据绕过模板校验。

### 5.2 ApplicabilityDefinition

```typescript
interface ApplicabilityDefinition {
  contexts: string[];

  inclusionConditions: string[];

  exclusionConditions: string[];

  requiredObservations: string[];

  supportedEnvironments: string[];

  limitations: string[];
}
```

### 5.3 EvidenceRequirement

```typescript
interface EvidenceRequirement {
  requirementId: string;

  evidenceType: string;

  description: string;

  required: boolean;

  validationCriteria: string[];

  freshnessRequirement?: string;

  minimumEvidenceCount?: number;
}
```

### 5.4 SeverityProfile

```typescript
interface SeverityProfile {
  defaultSeverity: SeverityLevel;

  applicableLevels: SeverityLevel[];

  impactFactors: string[];

  escalationConditions: string[];

  deescalationConditions: string[];
}
```

默认严重度只能作为模板建议值，不能直接视为实际 Finding 的最终严重度。

### 5.5 版本信息

```typescript
interface TemplateVersionMetadata {
  previousVersion?: string;

  changeSummary: string[];

  compatibilityNotes: string[];

  approvedAt?: string;

  approvedBy?: string;
}
```

---

## 6. 模板变量与问题描述生成

### 6.1 模板表达式

FindingTemplate 允许使用受控变量生成标准化问题描述。

例如：

```text
标题：
{{componentName}} 的 {{problemType}}

描述：
在 {{pageLocation}} 中，
检测到 {{observedCondition}}。

预期行为：
{{expectedCondition}}

实际表现：
{{actualCondition}}
```

### 6.2 变量来源

模板变量只能来自经过定义的上下文对象。

例如：

- Page Context。
- Component Context。
- Rule Result。
- Metric Result。
- Evidence。
- Execution Environment。

禁止直接读取无关的系统环境变量或未授权数据。

### 6.3 变量类型

每个变量必须定义：

- Variable ID。
- Data Type。
- Required。
- Source。
- Validation。
- Display Format。
- Redaction Rule。

### 6.4 缺失变量

必要变量缺失时：

- 不得生成虚构描述。
- 不得使用没有依据的默认事实。
- 应当保留待补充状态。
- 不能因此自动确认问题。

### 6.5 事实与推测分离

模板必须明确区分：

**Observed Condition**

直接观察到的事实。

**Expected Condition**

正式标准或评价要求规定的预期表现。

**Interpretation**

对于事实的解释。

**Root Cause Hypothesis**

可能原因。

不得把 Interpretation 或 Root Cause Hypothesis 直接填入 Observed Condition。

### 6.6 描述质量

正式 Finding 的描述必须能够回答：

1. 问题发生在哪里？
2. 观察到了什么？
3. 预期表现是什么？
4. 实际表现是什么？
5. 影响什么用户或任务？
6. 当前有什么证据？
7. 哪些部分仍然不确定？

---

## 7. 规则结果与 FindingTemplate 映射

### 7.1 映射原则

规则只负责检测条件。

FindingTemplate 负责将检测结果转换成结构化问题。

二者通过显式绑定关系关联。

```text
Rule Definition
      |
      v
Rule Execution
      |
      v
Rule Result
      |
      v
FindingTemplate Binding
      |
      v
Diagnostic Signal
      |
      v
Finding Candidate
```

### 7.2 RuleTemplate Binding

建议定义：

```typescript
interface RuleFindingBinding {
  ruleId: string;

  templateId: string;

  templateVersion: string;

  triggerConditions: string[];

  parameterMapping: Record<string, string>;

  bindingStatus: 'ACTIVE' | 'DEPRECATED';
}
```

### 7.3 多模板映射

一个 Rule 可以对应多个 FindingTemplate。

但必须根据不同触发条件创建不同问题类型。

不能将同一个 Rule Failed 结果无条件复制成多个 Finding。

### 7.4 无模板映射

如果规则没有对应 FindingTemplate：

- 可以产生 DiagnosticSignal。
- 可以产生通用 Finding Candidate。
- 必须明确标记为未分类或模板缺失。
- 不允许直接赋予未经定义的正式分类和严重度。

### 7.5 模板映射失败

如果模板变量缺失、模板版本不存在或适用性条件无法满足：

- 保留 RuleResult。
- 生成模板映射错误。
- 不生成错误的正式 Finding。
- 允许人工补充信息。

### 7.6 原始规则结果保留

模板生成的问题不能取代原始规则执行结果。

两者必须通过 ID 关联。

---

## 8. Severity 严重程度模型

### 8.1 定义

Severity 表示某一问题如果成立，对用户体验、任务目标和系统使用产生的影响程度。

严重程度评价的是问题影响，不是问题是否可信。

### 8.2 五级模型

| 等级 | 标识     | 名称 | 定义                                       |
| ---- | -------- | ---- | ------------------------------------------ |
| S0   | CRITICAL | 严重 | 可能导致关键任务无法完成或重大用户权益受损 |
| S1   | HIGH     | 高   | 对关键任务或重要用户群体造成明显障碍       |
| S2   | MODERATE | 中   | 造成可感知的不便，存在替代路径             |
| S3   | LOW      | 低   | 影响范围较小，对核心任务影响有限           |
| S4   | COSMETIC | 轻微 | 主要影响视觉或细节体验                     |

### 8.3 严重程度评价因素

至少考虑：

- User Impact：用户影响。
- Task Impact：任务影响。
- Scope：影响范围。
- Duration：影响持续时间。
- Accessibility Impact：可访问性影响。
- Recoverability：恢复难度。
- Criticality：任务关键性。

### 8.4 严重程度与维度

不同 UX 维度的问题可以有不同影响表现。

例如：

- D01 任务有效性问题可能导致关键任务失败。
- D02 效率问题可能造成大量重复操作。
- D03 理解问题可能导致用户误解关键内容。
- D04 可访问性问题可能完全阻碍部分用户操作。
- D05 可靠性问题可能造成操作结果不确定。
- D06 主观体验问题可能导致满意度显著降低。

严重程度不能仅由 Dimension ID 自动决定。

### 8.5 严重度与确认状态

Severity 可以在候选阶段进行初步估计。

但正式问题的最终严重度必须根据问题事实和适用范围确定。

不能因为候选问题的潜在影响严重，就直接认定问题已经成立。

### 8.6 严重度升级条件

以下情况可以触发严重度重新评估：

- 发现影响范围扩大。
- 发现关键任务受到影响。
- 发现新的用户群体受到影响。
- 出现数据丢失或不可恢复的操作问题。
- 发现安全或隐私风险。
- 新证据显示原评估低估了影响。

### 8.7 严重度降级

只有当新证据证明实际影响低于原有评估时，才允许降级。

不能为了降低未解决问题数量而修改严重度。

---

## 9. Priority 处理优先级模型

### 9.1 定义

Priority 是针对当前项目、发布目标和治理资源确定的问题处理顺序。

它不是问题本身的客观严重程度。

例如：

一个 S3 问题可能由于影响大量核心页面而需要优先处理。

一个 S1 问题如果只发生在极低频、受控且有安全替代方案的场景，也需要结合具体治理要求确定实际处理顺序。

### 9.2 四级模型

| 等级 | 标识      | 处理要求                 |
| ---- | --------- | ------------------------ |
| P0   | IMMEDIATE | 立即处理，必要时暂停发布 |
| P1   | HIGH      | 优先安排，纳入近期改进   |
| P2   | NORMAL    | 纳入正常迭代计划         |
| P3   | LOW       | 按资源和业务需要安排     |

### 9.3 处理优先级因素

包括：

1. Severity。
2. 影响用户数量。
3. 关键任务重要性。
4. 问题发生频率。
5. 问题复现稳定性。
6. 合规要求。
7. 上线和发布风险。
8. 修复成本。
9. 是否存在替代方案。
10. 是否有明确截止时间。

### 9.4 优先级判定

Priority 可以采用规则驱动和人工判断结合的方式。

建议使用：

```text
Priority Assessment
       |
       +-- Impact
       |
       +-- Urgency
       |
       +-- Scope
       |
       +-- Exposure
       |
       +-- Remediation Cost
       |
       +-- Business Context
```

### 9.5 强制升级条件

以下场景应当触发强制优先级评估：

- 已确认的关键任务不可完成问题。
- 影响核心用户群体的严重可访问性问题。
- 影响用户数据安全的问题。
- 大范围、持续发生的交互故障。
- 可能阻碍正式发布的关键问题。

### 9.6 修复成本边界

修复成本不能直接降低问题严重度。

它只能作为处理计划和资源分配的因素。

不允许因为修复困难就把问题降级为 P3。

### 9.7 优先级与生命周期

优先级可以在 Finding 生命周期过程中动态变化。

每次重要调整必须记录：

- 原始优先级。
- 新优先级。
- 调整依据。
- 调整主体。
- 调整时间。

---

## 10. Diagnostic Confidence 诊断置信度

### 10.1 定义

Diagnostic Confidence 是对当前 Finding 诊断结论获得证据支持程度的评价。

它回答的是：

现有数据和证据是否充分支持我们所描述的这个问题？

### 10.2 不等同于概率

Confidence 等级不是自动获得统计学意义的事件概率。

例如：

HIGH 不代表经过统计校准后有 90% 的概率为真。

除非建立了明确的数据集、标注标准和概率校准机制，否则不得把等级直接转换成概率。

### 10.3 五级模型

| 等级 | 标识         | 含义                                     |
| ---- | ------------ | ---------------------------------------- |
| C0   | UNDETERMINED | 证据不足，无法判断                       |
| C1   | VERY_LOW     | 仅有微弱或不可靠线索                     |
| C2   | LOW          | 存在一定依据，但仍有明显不确定性         |
| C3   | MODERATE     | 主要证据支持结论，仍有待验证因素         |
| C4   | HIGH         | 多项充分、相关且有效的证据支持结论       |
| C5   | VERY_HIGH    | 结论具有充分、可复现、独立验证的证据支持 |

C0 不代表问题一定不成立，而是当前无法可靠判断。

### 10.4 置信度评价因素

诊断置信度至少考虑：

| 因素       | 英文名称               | 说明                     |
| ---------- | ---------------------- | ------------------------ |
| 证据可靠性 | Evidence Reliability   | 证据来源是否可信         |
| 证据相关性 | Evidence Relevance     | 证据是否直接支持问题     |
| 数据完整性 | Data Integrity         | 数据是否完整、有效       |
| 适用性     | Applicability          | 评价条件是否符合定义     |
| 可复现性   | Reproducibility        | 是否可以重复观察         |
| 独立性     | Independence           | 证据是否来自独立来源     |
| 反证情况   | Contradicting Evidence | 是否存在反向证据         |
| 方法有效性 | Method Validity        | 检测方法是否具有合理依据 |

### 10.5 不得简单累计证据数量

同一个页面、同一个 DOM 状态被三个相关规则检测到，不代表存在三份独立证据。

例如：

```text
Evidence A: DOM Snapshot
Evidence B: Rule Result based on A
Evidence C: Screenshot from the same page state
```

以上证据可能高度相关。

不能仅因为存在三条 Evidence，就直接获得 C4 或 C5。

### 10.6 置信度约束

以下情况必须限制置信度：

- 证据来源无法验证。
- 采集环境不满足适用条件。
- 核心数据无效。
- 必要上下文缺失。
- 存在尚未解释的强反证。
- 问题仅由未经验证的 AI 推断产生。
- 指标测量有效性不足。

### 10.7 置信度与规则确定性

规则执行结果可以具有高度确定性，但该确定性只表示规则条件是否被触发。

不能直接将规则执行确定性等同于 UX 问题的真实成立程度。

例如：

某个规则确定检测到元素缺少一个属性，这是规则层事实。

该情况是否构成实际用户体验问题，则需要结合标准、语义和实际使用场景判定。

### 10.8 置信度与 Finding 状态

建议采用以下基本约束：

| Finding 状态 | 置信度要求                     |
| ------------ | ------------------------------ |
| CANDIDATE    | 可以为 C0–C5                   |
| UNDER_REVIEW | 可以为 C0–C5                   |
| CONFIRMED    | 必须达到适用确认方式要求       |
| OPEN         | 必须具有已批准确认记录         |
| IN_PROGRESS  | 必须保留确认依据               |
| RESOLVING    | 必须具备原始问题的有效证据     |
| RESOLVED     | 必须通过解决验证               |
| REJECTED     | 必须记录驳回依据               |
| REOPENED     | 必须具有新的复现证据或复核依据 |

正式确认所需的最低置信度不能只通过一个全局固定等级决定。

不同问题类型应当使用不同的证据确认规则。

### 10.9 C5 的使用限制

VERY_HIGH 应当谨慎使用。

必须具有：

- 充分有效的直接证据。
- 明确的适用条件。
- 可重复或独立验证。
- 无未解决的重大反证。
- 清晰的测量或确认方法。

不能将 C5 当作普通自动化规则的默认输出。

---

## 11. Finding Confidence 与 Root Cause Confidence 分离

### 11.1 基本原则

问题成立与问题原因被识别是两个不同的判断。

例如：

问题：

用户在复杂导航中难以找到目标入口。

可以通过用户任务测试确认。

根因：

导航层级过深。

这只是可能原因，仍需要进一步验证。

### 11.2 双置信度模型

```text
Diagnostic Finding
       |
       +-------------------------+
       |                         |
       v                         v
Finding Confidence       Root Cause Confidence
       |                         |
       v                         v
Problem Validity         Causal Explanation
```

### 11.3 Finding Confidence

用于表达问题本身是否被证据支持。

### 11.4 Root Cause Confidence

用于表达某个根因假设是否被证据支持。

### 11.5 结果示例

| 属性                  | 评价 |
| --------------------- | ---- |
| Finding Confidence    | HIGH |
| Root Cause Confidence | LOW  |

说明：

问题已经被可靠确认，但导致问题的具体原因还不清楚。

这种情况在 UX 诊断中完全可能发生。

### 11.6 多根因假设

一个 Finding 可以同时存在多个根因假设。

每个假设必须独立记录：

- Hypothesis ID。
- Hypothesis Description。
- Confidence。
- Supporting Evidence。
- Contradicting Evidence。
- Verification Method。
- Status。

### 11.7 禁止因果过度推断

不能仅凭：

- 指标相关性。
- 页面截图。
- 单次用户行为。
- 单条规则结果。
- AI 语言模型生成文本。

直接认定唯一根因。

---

## 12. 证据支持矩阵

### 12.1 评价目的

为诊断置信度提供一致的审查依据。

### 12.2 证据支持关系

每项 Evidence 与 Finding 必须使用明确关系：

- STRONGLY_SUPPORTS。
- SUPPORTS。
- CONTEXTUALIZES。
- NEUTRAL。
- CONTRADICTS。
- INVALIDATES。

### 12.3 证据评价

| 关系              | 解释                         |
| ----------------- | ---------------------------- |
| STRONGLY_SUPPORTS | 直接、有力地支持问题         |
| SUPPORTS          | 提供有效支持                 |
| CONTEXTUALIZES    | 提供背景信息                 |
| NEUTRAL           | 与问题没有明确支持或反对关系 |
| CONTRADICTS       | 对问题存在反向证据           |
| INVALIDATES       | 证明当前证据或结论无效       |

### 12.4 证据独立性

证据来源应区分：

- 独立采集的证据。
- 从其他证据推导的证据。
- 相同采集过程的不同表现形式。
- 同一用户或样本的重复反馈。
- 共享同一底层测量数据的多个指标结果。

由同一原始证据推导出的多个结果，不应被视为完全独立的证据来源。

### 12.5 反证管理

存在反证时必须记录：

- 反证内容。
- 反证来源。
- 反证与问题的关系。
- 是否已经解释。
- 是否影响当前置信度。

不得只保留支持诊断结论的证据。

### 12.6 证据完整性约束

对于已确认 Finding：

- 必要证据缺失时不能完成确认。
- 关键证据失效时必须重新审查。
- 证据被撤销时必须重新计算置信度。
- 证据来源发生变化时必须保留版本关系。

---

## 13. Severity、Priority、Confidence 综合决策

### 13.1 三属性独立

三个属性必须分别计算或判断。

| 属性       | 主要依据         | 是否受到其他属性直接决定 |
| ---------- | ---------------- | ------------------------ |
| Severity   | 实际影响         | 不由 Confidence 决定     |
| Priority   | 处理紧迫性与资源 | 不由 Severity 单独决定   |
| Confidence | 证据支持程度     | 不由 Severity 决定       |

### 13.2 典型组合

| Severity | Confidence | 解释                   | 建议处理                   |
| -------- | ---------- | ---------------------- | -------------------------- |
| HIGH     | HIGH       | 严重问题且证据充分     | 优先治理                   |
| HIGH     | LOW        | 潜在严重问题但证据不足 | 尽快验证，不直接宣称已确认 |
| LOW      | HIGH       | 轻微但确定的问题       | 正常安排改进               |
| LOW      | LOW        | 轻微且证据薄弱         | 补充证据或暂缓             |
| MODERATE | VERY_HIGH  | 中等影响且确认充分     | 按项目优先级处理           |
| CRITICAL | CANDIDATE  | 潜在重大风险，尚未确认 | 立即开展针对性验证         |

### 13.3 高风险低置信度处理

当 Severity 潜在值很高，但 Confidence 较低时：

不能忽略问题。

也不能直接将其认定为已确认缺陷。

应当建立：

- 高风险待验证项。
- 验证时限。
- 必要证据要求。
- 临时风险控制建议。

### 13.4 正式问题确认

对于正式 Confirmed Finding，必须满足对应模板的确认要求。

不能因为优先级很高，就降低确认标准。

---

## 14. AI 辅助诊断约束

### 14.1 AI 职责

AI 可以帮助：

- 根据检测信号推荐 FindingTemplate。
- 生成结构化问题描述草稿。
- 识别潜在关联问题。
- 整理支持证据。
- 识别矛盾证据。
- 提出根因假设。
- 生成验证方案。
- 给出 Severity 和 Priority 的建议。

### 14.2 AI 不能直接决定的内容

AI 不得在缺乏证据时：

- 将 Candidate 直接升级为 Confirmed。
- 将猜测的根因写为已确认事实。
- 自动忽略反证。
- 将证据数量直接转换为置信度。
- 通过修改 Severity 掩盖问题。
- 将 HIGH Confidence 当作默认值。

### 14.3 AI 输出结构

```typescript
interface AIDiagnosticAssessment {
  findingId: string;

  suggestedTemplateId?: string;

  classificationSuggestions: string[];

  problemStatementDraft?: string;

  severitySuggestion?: string;

  prioritySuggestion?: string;

  confidenceAssessment: {
    level: string;

    supportingEvidenceIds: string[];

    contradictingEvidenceIds: string[];

    limitations: string[];

    rationale: string;
  };

  rootCauseHypotheses: RootCauseHypothesis[];

  verificationSuggestions: string[];

  requiresHumanReview: boolean;
}
```

### 14.4 AI 建议状态

AI 产生的建议必须标记为：

`PROPOSED`

只有通过相应规则验证或人工审查后，才能进入正式 Finding 属性。

### 14.5 证据引用

AI 生成的每个事实性判断应当能够关联：

- 原始 Evidence。
- Metric Result。
- Rule Result。
- 其他有效诊断来源。

找不到依据的内容必须标记为假设或未知。

### 14.6 AI 置信度

模型自己给出的置信度不能自动成为正式 Diagnostic Confidence。

只有经过证据评估和正式置信度规则校验后，才能成为 Finding 的正式评价属性。

---

## 15. 置信度校准机制

### 15.1 校准目的

置信度等级最初属于结构化的专家评价和证据判断。

当项目积累足够的真实历史数据后，可以进一步验证这些等级是否具有稳定的一致性。

### 15.2 校准样本

建议建立经过审核的诊断样本：

- 已确认的问题。
- 被驳回的问题。
- 多次复现的问题。
- 证据充分的问题。
- 证据不足的问题。
- 自动化误报。
- 专家评价分歧案例。

### 15.3 校准指标

对于有明确真实标签的数据集，可以考虑：

- Precision。
- Recall。
- False Positive Rate。
- False Negative Rate。
- Brier Score。
- Reliability Diagram。
- Calibration Error。

这些指标适合在明确的数据集和统计定义下使用，不能仅根据少量案例得出稳定结论。

### 15.4 校准分层

应当按不同问题类型和证据来源分别分析：

- Accessibility Rule。
- Visual Evaluation。
- User Research。
- Task Performance。
- AI Diagnostic。
- Expert Review。

不能用一个总体置信度校准结果证明所有诊断类型都具有相同的准确性。

### 15.5 专家一致性

可以通过多名独立评价人员对同一 Finding 进行审查，研究评价一致性。

对于合适的数据类型，可以使用：

- Cohen's Kappa。
- Fleiss' Kappa。
- Krippendorff's Alpha。

具体方法取决于评价者人数、数据尺度和缺失情况。

### 15.6 校准结论

校准结果可以用于：

- 优化 FindingTemplate。
- 改进规则。
- 修正置信度映射。
- 调整证据要求。
- 识别系统性误报。

不能为了提高历史校准分数而改变问题真实标签。

---

## 16. 数据契约与版本治理

### 16.1 SeverityLevel

```typescript
type SeverityLevel = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' | 'COSMETIC';
```

### 16.2 PriorityLevel

```typescript
type PriorityLevel = 'IMMEDIATE' | 'HIGH' | 'NORMAL' | 'LOW';
```

### 16.3 ConfidenceLevel

```typescript
type ConfidenceLevel = 'UNDETERMINED' | 'VERY_LOW' | 'LOW' | 'MODERATE' | 'HIGH' | 'VERY_HIGH';
```

### 16.4 FindingDiagnosticAssessment

```typescript
interface FindingDiagnosticAssessment {
  findingId: string;

  templateId: string;
  templateVersion: string;

  classificationId: string;

  severityAssessment: {
    level: SeverityLevel;

    rationale: string;

    impactEvidenceIds: string[];
  };

  priorityAssessment: {
    level: PriorityLevel;

    rationale: string;

    assessedAt: string;
  };

  confidenceAssessment: {
    level: ConfidenceLevel;

    rationale: string;

    supportingEvidenceIds: string[];

    contradictingEvidenceIds: string[];

    limitations: string[];
  };

  assessedAt: string;

  assessedBy: string;
}
```

### 16.5 版本规则

FindingTemplate、Classification Catalog 和 Confidence Policy 均必须独立版本管理。

任何可能影响正式评价结论的修改，都必须记录版本变化。

### 16.6 历史兼容

旧版本中已存在的：

- S2。
- P1。
- HIGH。

不能直接被解释成新模型中的完整正式评价结果。

迁移时必须明确：

- 原始字段。
- 新字段。
- 映射规则。
- 无法映射的内容。
- 迁移后需要复核的记录。

### 16.7 缺失属性

没有证据支持的属性必须允许为空或标记为 UNDETERMINED。

不允许为了满足 Schema 要求而自动填充 HIGH、P1 或默认严重度。

---

## 17. Reporting 与 Inspector 展示要求

### 17.1 Finding 展示

必须清晰展示：

- Finding ID。
- FindingTemplate。
- 分类。
- 问题描述。
- Severity。
- Priority。
- Confidence。
- 关联 Dimension。
- 证据数量。
- 证据完整性。
- 反证信息。
- 根因假设。

### 17.2 三属性分离展示

界面不能只展示一个综合等级。

建议：

```text
Finding
  |
  +-- Severity
  |     HIGH
  |
  +-- Priority
  |     IMMEDIATE
  |
  +-- Confidence
        MODERATE
```

这个例子表示：

问题潜在影响较高、应当优先处理，但当前证据仍然需要进一步加强。

### 17.3 置信度解释

查看 Confidence 时，应当能够查看：

- 支持证据。
- 反向证据。
- 证据独立性。
- 测量方法。
- 适用性。
- 可复现性。
- 未解决的不确定因素。

### 17.4 AI 内容披露

AI 生成的描述和建议必须具有清晰的来源标记。

不能让用户误以为 AI 生成的根因已经通过专家验证。

### 17.5 报告统计

建议支持：

- 按分类统计 Finding。
- 按 Severity 统计。
- 按 Priority 统计。
- 按 Confidence 统计。
- 按确认状态统计。
- 按证据质量统计。
- 按来源统计。
- 按误报率和复现率统计。

---

## 18. 测试与验收规范

### 18.1 FindingTemplate Tests

必须覆盖：

- 模板加载。
- 模板版本。
- 模板状态。
- 模板变量。
- 必要变量缺失。
- 分类关联。
- 维度关联。
- 证据要求。
- 模板映射失败。

### 18.2 Classification Tests

必须覆盖：

- 分类 ID 唯一。
- 父子分类关系。
- 不存在的分类。
- 废弃分类引用。
- 多分类约束。
- 分类与维度分离。

### 18.3 Severity Tests

必须覆盖：

- 五级严重度。
- 影响范围。
- 关键任务影响。
- 可恢复性。
- 不同 UX 维度的严重度。
- 严重度升级。
- 严重度降级。
- 证据不足时的潜在严重度表达。

### 18.4 Priority Tests

必须覆盖：

- 四级优先级。
- 严重度不同但优先级相同。
- 严重度相同但优先级不同。
- 修复成本变化。
- 业务时限变化。
- 高风险低置信度。
- 优先级调整审计。

### 18.5 Confidence Tests

必须覆盖：

- 不可靠证据。
- 高相关性证据。
- 多条相关证据。
- 独立证据。
- 反向证据。
- 缺失数据。
- 环境不适用。
- 不可复现结果。
- AI 生成判断。
- 人工确认结果。

### 18.6 Root Cause Tests

必须验证：

- Finding Confidence 与 Root Cause Confidence 分离。
- 多个根因假设可以共存。
- 根因未经验证时不能设为 CONFIRMED。
- 证据发生变化时重新评估置信度。
- 不存在因果过度推断。

### 18.7 状态约束测试

必须验证：

- Candidate 不因模板存在自动确认。
- Rule Failed 不自动获得 HIGH Confidence。
- 正式确认满足对应模板的证据要求。
- Rejected 必须保留驳回依据。
- Resolved 必须具有验证证据。

### 18.8 校准测试

对于已启用的统计校准能力，必须验证：

- 数据集版本。
- 标签质量。
- 校准样本规模。
- 类别分布。
- 校准计算。
- 评估结果复现性。

---

## 19. 分阶段实施计划

### Phase 1：FindingTemplate 规范化

交付：

- FindingClassificationCatalog。
- FindingTemplate。
- 模板变量系统。
- RuleFindingBinding。
- 模板映射机制。
- 模板版本治理。

完成标准：

不同诊断来源能够通过统一模板产生结构化 Finding Candidate。

### Phase 2：Severity 与 Priority 统一

交付：

- 五级 Severity 模型。
- 四级 Priority 模型。
- 影响评价规则。
- 优先级评价规则。
- 模板默认严重度机制。
- 变更审计。

完成标准：

Severity 与 Priority 完全分离，不再出现所有规则失败固定为 S2 / P1 的实现方式。

### Phase 3：Confidence 体系建设

交付：

- ConfidenceLevel。
- Evidence Support Relation。
- Evidence Independence Assessment。
- Contradicting Evidence。
- Finding Confidence。
- Root Cause Confidence。
- 置信度解释机制。

完成标准：

每个正式诊断结论都能够解释其置信度来源及未解决的不确定因素。

### Phase 4：校准与智能诊断

交付：

- 历史诊断样本集。
- 专家标注机制。
- 误报和漏报统计。
- 置信度校准分析。
- AI Diagnostic Assessment。
- AI 诊断人工审查机制。

完成标准：

置信度评价能够根据真实历史诊断结果持续优化，AI 生成的诊断建议具有明确的证据边界。

---

## 20. 当前实现整改要求

根据此前仓库审查发现的问题，实施时应重点检查：

1. `FindingTemplate` 是否真正参与诊断结果创建。
2. 规则是否能够绑定正式模板版本。
3. 规则失败是否被直接标记为 `CONFIRMED_DEFECT`。
4. 严重度是否统一固定为 `S2`。
5. 优先级是否统一固定为 `P1`。
6. 置信度是否统一固定为 `HIGH`。
7. 是否能够保留支持证据和反向证据。
8. 是否能够区分 Finding Confidence 与 Root Cause Confidence。
9. 模板版本是否进入 Finding 历史记录。
10. 人工审查是否能够改变诊断状态和属性。

首期优先将固定赋值改为：

- 依据 FindingTemplate 产生问题结构。
- 依据实际影响评估 Severity。
- 依据治理规则评估 Priority。
- 依据证据评价 Confidence。

不应仅将固定常量替换成几个新的条件分支，而不建立对应的领域定义和测试。

所有实现调整必须依照 UXQ-IMP-00-02 先重新验证当前源码状态。

---

## 21. 最终验收标准

| 编号  | 验收项     | 要求                             |
| ----- | ---------- | -------------------------------- |
| FT-01 | 模板体系   | FindingTemplate 具有统一结构     |
| FT-02 | 分类体系   | Classification 与 Dimension 分离 |
| FT-03 | 模板版本   | 正式模板不可原地覆盖             |
| FT-04 | 模板映射   | Rule 可以映射模板                |
| FT-05 | 变量验证   | 不允许生成虚构事实               |
| FT-06 | Severity   | 严重程度具有独立评价机制         |
| FT-07 | Priority   | 优先级具有独立评价机制           |
| FT-08 | Confidence | 置信度具有证据依据               |
| FT-09 | 证据关系   | 支持证据和反证均可追溯           |
| FT-10 | 根因分离   | 根因置信度独立于问题置信度       |
| FT-11 | AI 边界    | AI 结果不能绕过确认机制          |
| FT-12 | 历史兼容   | 旧诊断数据可以受控迁移           |

所有验收项必须具有真实实现和自动化测试依据。

---

## 22. 最终规范要求

UXQ FindingTemplate 与诊断置信度必须遵守：

1. FindingTemplate 负责结构定义，不负责自动确认问题。
2. Finding Classification 不得与 Dimension ID 混淆。
3. RuleResult 不得直接决定所有 Finding 属性。
4. 模板变量必须具有明确来源。
5. 事实、解释和根因假设必须分离。
6. Severity、Priority 和 Confidence 必须独立。
7. Severity 必须根据实际影响判断。
8. Priority 必须考虑治理环境和处理紧迫程度。
9. Confidence 必须依据证据质量和支持程度。
10. 不得通过证据数量简单累计置信度。
11. 反向证据必须纳入评价。
12. Finding Confidence 与 Root Cause Confidence 必须分离。
13. AI 输出必须标记为建议，不能直接作为事实。
14. 置信度等级不能未经校准解释为统计概率。
15. 模板、分类和置信度策略必须独立版本化。
16. 所有正式诊断结论必须能够解释其属性判断依据。

### 最终目标

建立一套标准化的问题分类、描述和诊断可信度管理体系。

通过 FindingTemplate 确保不同诊断来源产生统一、可治理的 Finding；通过 Severity 和 Priority 确保问题影响和处理顺序得到合理区分；通过 Diagnostic Confidence 确保证据不足、结论不确定和根因假设不会被误认为确定事实。

**最终目标：让 UXQ 不仅能够发现问题，还能够准确表达问题、合理评价影响、科学管理诊断可信度，并清晰说明每一项诊断结论为什么值得相信。**

---

**文档结束**
