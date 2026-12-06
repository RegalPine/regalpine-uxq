# UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范

**文档编号**：UXQ-IMP-01-01  
**文档名称**：UX 评价维度体系与 Dimension Catalog 规范  
**英文名称**：UX Evaluation Dimension System and Dimension Catalog Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：领域模型规范 / 评价体系规范 / 契约规范  
**上位规范**：

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 采用多维度评价模型，对目标产品的用户体验质量进行系统化评价。

当前实现已经建立六个正式评价维度：

| ID  | 维度名称             |
| --- | -------------------- |
| D01 | 任务有效性           |
| D02 | 操作效率             |
| D03 | 可理解性与认知支持   |
| D04 | 可访问性与包容性     |
| D05 | 交互可靠性与错误恢复 |
| D06 | 主观体验             |

与此同时，产品说明中存在覆盖 16 个 UX 评价维度的描述，但当前正式契约尚未建立对应的十六维机器可读定义。

这导致以下问题：

1. 产品能力描述与正式领域模型不一致。
2. 评价维度缺少统一的权威数据来源。
3. 维度、子维度和指标之间的层次关系不够明确。
4. 指标可能存在多维归属和重复计分问题。
5. 评分策略与维度定义之间缺少清晰的版本关联。
6. 增加评价维度时可能需要同时修改多个模块。
7. 报告、诊断和回归结果可能出现维度定义不一致。

因此，需要建立统一的 Dimension Catalog。

### 1.2 建立目标

本规范定义：

1. UX 评价维度的领域语义。
2. Dimension Catalog 的数据模型。
3. 维度层级及父子关系。
4. 维度标识与命名规则。
5. 维度与指标的关联规则。
6. 维度版本管理。
7. 维度生命周期。
8. 维度扩展机制。
9. Schema 和 TypeScript 契约要求。
10. 与现有六维模型的兼容和迁移策略。

### 1.3 核心设计目标

建立：

**一个权威维度目录、一套稳定标识、一种统一层级模型、一套指标关联规则、一条完整版本演进路径。**

### 1.4 适用范围

适用于：

- Core。
- Contracts。
- Metrics。
- Measurement。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。
- Reporting。
- CLI。
- Inspector。
- Agent Skill。

---

## 2. 核心设计决策

### 2.1 六维正式基线

UXQ 当前正式一级评价维度确定为六个。

现有 `D01–D06` 标识和名称作为兼容性基线保留。

| ID  | 正式名称             | 英文名称                                   |
| --- | -------------------- | ------------------------------------------ |
| D01 | 任务有效性           | Task Effectiveness                         |
| D02 | 操作效率             | Operational Efficiency                     |
| D03 | 可理解性与认知支持   | Understandability and Cognitive Support    |
| D04 | 可访问性与包容性     | Accessibility and Inclusion                |
| D05 | 交互可靠性与错误恢复 | Interaction Reliability and Error Recovery |
| D06 | 主观体验             | Subjective Experience                      |

以上六个一级维度是本规范定义的内置维度。

### 2.2 十六维描述的处理

当前不将 README 中的 16 个维度描述直接认定为已经实现的正式维度体系。

处理原则：

1. 六个现有一级维度继续作为正式基线。
2. 十六维描述需要重新梳理业务定义。
3. 如果是六个一级维度下的细分，应建立二级维度。
4. 如果其中包含测量指标，应当归入 Metric，而不是 Dimension。
5. 如果属于设计原则、评价特征或技术检查项，应当根据领域语义分别归类。
6. 未经正式批准的维度不得进入评分策略和正式报告。

README 应在完成模型统一之前移除未经机器可读目录支撑的十六维断言。

### 2.3 层次化模型

Dimension Catalog 必须支持以下层级：

```text
UX Evaluation
      |
      v
Root Dimension
      |
      v
Subdimension
      |
      v
Metric Definition
      |
      v
Measurement Result
```

其中：

- Root Dimension：一级正式评价维度。
- Subdimension：可选的二级细分维度。
- Metric Definition：实际用于测量和评价的指标定义。
- Measurement Result：执行测量后产生的结果。

Root Dimension 是核心评价体系的稳定组成部分。

Subdimension 用于细化评价领域，不要求所有一级维度都必须具有子维度。

Metric 是测量对象，不属于 Dimension 的子类型。

### 2.4 不增加独立领域包

Dimension Catalog 在当前阶段作为核心领域契约能力管理。

优先放入现有 Contracts 和相关领域包，不为了建立目录而新增独立 npm package。

只有未来出现明确的独立发布、外部消费或独立生命周期需求时，才考虑拆分专门包。

### 2.5 维度与评分策略分离

Dimension Catalog 不负责定义具体评分权重。

维度目录回答：

- 有哪些评价维度？
- 每个维度评价什么？
- 维度之间有什么关系？
- 哪些指标可以归属于该维度？

ScoringPolicy 回答：

- 参与本次评价的维度有哪些？
- 各维度权重是多少？
- 如何计算覆盖率？
- 如何聚合评分？

两者必须通过版本化引用关联。

---

## 3. 评价维度领域模型

### 3.1 核心领域对象

Dimension Catalog 包含以下核心对象：

| 对象                   | 职责               |
| ---------------------- | ------------------ |
| DimensionCatalog       | 维度目录及版本管理 |
| DimensionDefinition    | 一级或二级维度定义 |
| DimensionRelationship  | 维度之间的层级关系 |
| MetricBinding          | 维度与指标的关联   |
| DimensionLifecycle     | 维度生命周期       |
| DimensionCompatibility | 维度版本兼容关系   |

### 3.2 领域关系

```mermaid
classDiagram
    class DimensionCatalog {
        +catalogId
        +catalogVersion
        +dimensions
    }

    class DimensionDefinition {
        +dimensionId
        +name
        +level
        +parentDimensionId
        +status
        +scope
    }

    class MetricDefinition {
        +metricId
        +name
        +measurementMethod
    }

    class MetricBinding {
        +metricId
        +scoringDimensionId
        +relatedDimensionIds
    }

    class ScoringPolicy {
        +policyId
        +catalogVersion
        +dimensionWeights
    }

    DimensionCatalog "1" --> "*" DimensionDefinition
    DimensionDefinition "1" --> "*" DimensionDefinition : parent-child
    DimensionDefinition "1" --> "*" MetricBinding
    MetricBinding "*" --> "1" MetricDefinition
    ScoringPolicy --> DimensionCatalog
```

### 3.3 DimensionCatalog

DimensionCatalog 是权威维度目录。

必须具备：

- 唯一目录标识。
- 目录版本。
- 正式维度定义列表。
- 层级关系。
- 生命周期状态。
- 兼容性信息。
- 创建和更新时间。
- 目录完整性校验。

同一个目录版本发布后必须保持不可变。

如需修改，应创建新版本。

### 3.4 DimensionDefinition

每个维度必须定义：

1. 维度标识。
2. 正式名称。
3. 英文名称。
4. 定义。
5. 评价目标。
6. 适用范围。
7. 不适用范围。
8. 评价层级。
9. 父维度。
10. 指标关联。
11. 证据要求。
12. 生命周期状态。

---

## 4. 六个一级评价维度定义

### 4.1 D01：任务有效性

**英文名称：Task Effectiveness**

定义：

衡量用户能否通过产品完成预期任务，以及任务结果是否正确、完整并满足目标要求。

核心评价问题：

- 用户能否完成目标任务？
- 用户是否获得预期结果？
- 任务结果是否准确？
- 是否存在任务中断或未完成？
- 产品是否支持用户达到目标？

评价范围：

- 任务完成率。
- 任务成功率。
- 目标达成程度。
- 任务结果正确性。
- 任务完成完整性。
- 关键任务失败率。

典型指标：

| 指标方向 | 示例                         |
| -------- | ---------------------------- |
| 完成情况 | Task Completion Rate         |
| 成功情况 | Task Success Rate            |
| 结果质量 | Task Outcome Correctness     |
| 失败情况 | Task Failure Rate            |
| 完整性   | Task Completion Completeness |

测量方式：

- 任务执行观察。
- 用户测试。
- 任务结果校验。
- 测试场景自动化。
- 用户研究记录。

排除范围：

单纯的执行时间和操作次数主要归入 D02。

交互失败后的恢复能力主要归入 D05。

### 4.2 D02：操作效率

**英文名称：Operational Efficiency**

定义：

衡量用户在完成目标任务过程中所需的时间、操作步骤和实际付出。

核心评价问题：

- 用户完成任务需要多少时间？
- 是否存在不必要的操作？
- 操作路径是否合理？
- 是否需要重复输入？
- 是否存在明显的操作成本？

评价范围：

- 任务耗时。
- 操作步骤。
- 操作次数。
- 导航效率。
- 输入成本。
- 重复操作。
- 操作路径长度。

典型指标：

| 指标方向 | 示例                        |
| -------- | --------------------------- |
| 时间     | Task Completion Time        |
| 操作数量 | Interaction Count           |
| 路径长度 | Task Path Length            |
| 输入成本 | Input Effort                |
| 操作冗余 | Redundant Interaction Ratio |

测量方式：

- 用户任务观察。
- 交互事件记录。
- 自动化执行。
- 用户研究。
- 受控实验。

重要约束：

自动化脚本执行耗时不能直接等同于真实用户任务耗时。

不同设备、用户经验、任务复杂度和测试环境必须纳入可比性分析。

### 4.3 D03：可理解性与认知支持

**英文名称：Understandability and Cognitive Support**

定义：

衡量产品是否能够帮助用户理解信息、识别操作含义、建立正确的心智模型并有效完成认知任务。

核心评价问题：

- 用户能否理解页面内容？
- 用户能否识别操作目的？
- 用户能否理解当前所处的位置？
- 信息表达是否清晰？
- 产品是否提供必要的认知支持？
- 用户是否需要承担不必要的记忆负担？

评价范围：

- 信息可理解性。
- 文案清晰度。
- 信息架构。
- 导航理解。
- 操作可预测性。
- 心智模型支持。
- 认知负荷。
- 信息组织合理性。

典型指标：

| 指标方向     | 示例                         |
| ------------ | ---------------------------- |
| 内容理解     | Content Comprehensibility    |
| 导航理解     | Navigation Understandability |
| 操作可预测性 | Interaction Predictability   |
| 认知负荷     | Cognitive Load               |
| 信息组织     | Information Organization     |

测量方式：

- 专家评价。
- 用户理解测试。
- 问卷。
- 用户访谈。
- 认知负荷研究。
- 信息结构分析。

重要约束：

DOM 元素数量、页面文本数量和自动化执行步骤不能单独作为认知负荷的直接测量值。

自动化分析只能提供认知负荷相关的代理指标，必须明确说明其局限性。

### 4.4 D04：可访问性与包容性

**英文名称：Accessibility and Inclusion**

定义：

衡量产品是否能够支持不同能力、设备、交互方式和使用环境下的用户有效访问和操作。

核心评价问题：

- 用户能否使用键盘完成操作？
- 辅助技术能否正确理解页面？
- 信息是否具有足够的感知可访问性？
- 是否存在不必要的交互障碍？
- 产品是否考虑多样化用户需求？

评价范围：

- 键盘操作。
- 语义结构。
- 可访问名称。
- 色彩对比度。
- 屏幕阅读器支持。
- 焦点管理。
- 错误提示。
- 响应式适配。
- 不同输入方式支持。
- 包容性设计。

典型指标：

| 指标方向   | 示例                          |
| ---------- | ----------------------------- |
| 键盘操作   | Keyboard Accessibility        |
| 语义完整性 | Semantic Accessibility        |
| 对比度     | Color Contrast                |
| 焦点管理   | Focus Management              |
| 辅助技术   | Assistive Technology Support  |
| 包容性     | Inclusive Interaction Support |

测量方式：

- 自动化无障碍检测。
- WCAG 符合性检查。
- 键盘交互测试。
- 屏幕阅读器测试。
- 专家评价。
- 不同用户群体研究。

重要约束：

自动化无障碍检查通过不能直接证明产品完全符合 WCAG，也不能证明所有残障用户都能够无障碍使用。

必须区分自动化检测结果、人工检查结果和真实用户研究结果。

### 4.5 D05：交互可靠性与错误恢复

**英文名称：Interaction Reliability and Error Recovery**

定义：

衡量产品交互过程是否稳定、一致、可预测，以及用户在发生错误时能否理解、处理和恢复。

核心评价问题：

- 用户操作是否得到正确响应？
- 是否存在交互状态异常？
- 是否出现操作结果与预期不一致？
- 错误是否得到明确提示？
- 用户是否能够从错误中恢复？
- 重要操作是否具备合理保护？

评价范围：

- 交互稳定性。
- 状态一致性。
- 操作响应可靠性。
- 错误预防。
- 错误识别。
- 错误提示。
- 撤销与恢复。
- 异常反馈。
- 操作幂等性与结果一致性。

典型指标：

| 指标方向   | 示例                        |
| ---------- | --------------------------- |
| 交互可靠性 | Interaction Reliability     |
| 状态一致性 | State Consistency           |
| 错误发生   | Interaction Error Rate      |
| 错误反馈   | Error Feedback Quality      |
| 恢复能力   | Error Recovery Success Rate |
| 撤销支持   | Undo and Recovery Support   |

测量方式：

- 自动化交互测试。
- 异常场景测试。
- 状态机测试。
- 故障注入。
- 用户任务观察。
- 错误恢复测试。

重要约束：

系统运行稳定性与用户感知的交互可靠性存在联系，但并非完全相同。

技术错误日志不能直接替代用户交互质量评价。

### 4.6 D06：主观体验

**英文名称：Subjective Experience**

定义：

衡量用户在使用产品过程中的主观感受、满意程度、信任程度和整体体验评价。

核心评价问题：

- 用户对产品是否满意？
- 用户是否感到容易使用？
- 用户是否信任产品？
- 用户是否具有积极的使用感受？
- 用户是否愿意继续使用？
- 用户对整体体验如何评价？

评价范围：

- 用户满意度。
- 感知易用性。
- 感知效率。
- 使用信心。
- 用户信任。
- 情感体验。
- 整体体验评价。
- 推荐意愿。

典型指标：

| 指标方向   | 示例                     |
| ---------- | ------------------------ |
| 满意度     | User Satisfaction        |
| 易用性感知 | Perceived Usability      |
| 信心       | User Confidence          |
| 信任       | User Trust               |
| 情感体验   | Emotional Experience     |
| 推荐意愿   | Recommendation Intention |

测量方式：

- SUS。
- 问卷调查。
- 用户访谈。
- 用户评价。
- 受控实验。
- 用户反馈数据。

重要约束：

主观体验必须以真实用户数据或明确的专家评价为依据。

不得通过 DOM 检查、页面截图或代码静态分析，直接推断用户满意度或信任程度。

---

## 5. Dimension 与 Metric 的职责边界

### 5.1 基本原则

Dimension 定义评价领域。

Metric 定义可测量的评价对象。

Measurement 定义测量方法及其执行过程。

三者必须保持独立。

```text
Dimension
    |
    v
Metric Definition
    |
    v
Measurement Method
    |
    v
Measurement Result
    |
    v
Evidence
```

### 5.2 维度不等于指标

例如：

D02 操作效率是一个评价维度。

Task Completion Time 是一个指标。

实际完成任务耗时是测量结果。

用户任务测试记录和执行时间记录是证据。

不得将上述对象混合成一个没有明确语义的指标定义。

### 5.3 单指标主要评分归属

每个参与评分的 Metric 必须具有唯一的 `scoringDimensionId`。

例如：

```json
{
  "metricId": "MET-TASK-COMPLETION-TIME",
  "scoringDimensionId": "D02",
  "relatedDimensionIds": ["D01"],
  "scoringMode": "PRIMARY_ONLY"
}
```

含义：

- 主要评分归属是 D02。
- D01 是关联评价维度。
- 关联维度不能自动获得同一指标的重复评分。

### 5.4 多维度指标处理

如果某个指标确实同时反映多个评价维度，必须采用以下方法之一：

1. 拆分为多个具有独立语义的子指标。
2. 仅将其分配给一个主要评分维度。
3. 通过明确的评分分配规则将其拆分为多个独立贡献部分。

禁止将同一个完整 ScoreResult 无条件复制到多个维度。

### 5.5 Dimension 与 Rule

Rule 负责验证某种评价约束或行为条件。

一个 Rule 可以关联多个维度，但 Rule 不自动等于 Metric。

Rule 只有在明确具有评分输出、计算依据和评分绑定时，才能参与评分。

### 5.6 Dimension 与 Evidence

Evidence 是评价活动产生或引用的证据。

Evidence 不应直接归属于一个唯一维度。

一条证据可以被多个测量或规则引用，但必须保证来源和语义一致。

---

## 6. Dimension Catalog 数据模型

### 6.1 DimensionCatalog

```typescript
interface DimensionCatalog {
  catalogId: string;
  catalogVersion: string;
  schemaVersion: string;

  locale: string;
  status: 'DRAFT' | 'ACTIVE' | 'DEPRECATED';

  dimensions: DimensionDefinition[];

  createdAt: string;
  updatedAt: string;

  compatibility: DimensionCompatibility;
}
```

### 6.2 DimensionDefinition

```typescript
interface DimensionDefinition {
  dimensionId: string;

  code: string;

  name: string;
  englishName: string;

  description: string;
  evaluationObjective: string;

  level: 'ROOT' | 'SUBDIMENSION';

  parentDimensionId: string | null;

  evaluationScope: string[];

  inclusionCriteria: string[];
  exclusionCriteria: string[];

  expectedMeasurementMethods: string[];

  evidenceRequirements: string[];

  status: 'DRAFT' | 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

  introducedIn: string;
  deprecatedIn?: string;

  relatedDimensionIds: string[];
}
```

### 6.3 DimensionCompatibility

```typescript
interface DimensionCompatibility {
  previousCatalogVersion?: string;

  compatibleCatalogVersions: string[];

  migrationRequired: boolean;

  migrationNotes?: string[];
}
```

### 6.4 MetricBinding

维度与指标的关联由独立的绑定关系表达。

```typescript
interface MetricBinding {
  metricId: string;

  scoringDimensionId: string;

  relatedDimensionIds: string[];

  bindingType: 'PRIMARY' | 'RELATED';

  status: 'ACTIVE' | 'DEPRECATED';
}
```

注意：

上述为目标领域契约结构。与现有 MetricDefinition、ScoringPolicy 的字段合并方式，应在实施阶段以当前正式 Schema 为依据，不允许出现两个相互竞争的指标定义来源。

---

## 7. 标识体系

### 7.1 标识原则

Dimension ID 必须满足：

- 全局唯一。
- 稳定。
- 不依赖显示名称。
- 不随语言变化。
- 不因文案修改而变化。
- 具有明确层级语义。
- 不允许删除后被新维度复用。

### 7.2 一级维度 ID

保留现有标识：

| 维度                 | ID  |
| -------------------- | --- |
| 任务有效性           | D01 |
| 操作效率             | D02 |
| 可理解性与认知支持   | D03 |
| 可访问性与包容性     | D04 |
| 交互可靠性与错误恢复 | D05 |
| 主观体验             | D06 |

### 7.3 二级维度 ID

建议使用父维度限定标识：

```text
D01.S01
D01.S02

D02.S01
D02.S02

D03.S01
D03.S02
```

优点：

- 保留父子关系。
- 易于识别所属维度。
- 避免不同一级维度下的子维度 ID 混淆。

二级维度应在目录正式批准后创建，不能为了满足数量目标批量生成。

### 7.4 Metric ID

Metric ID 与 Dimension ID 必须使用不同的标识空间。

不得使用 Dimension ID 代替 Metric ID。

现有 Metric ID 如已被历史数据引用，必须保持兼容。

### 7.5 ID 不可变原则

以下操作不得改变已经发布的 ID：

- 修改显示名称。
- 修改描述文字。
- 修改翻译。
- 调整排序。
- 修改报告展示标签。

如果评价语义发生根本变化，应创建新的维度定义，而不是复用旧 ID。

---

## 8. 目录层级与完整性规则

### 8.1 层级约束

当前版本支持：

- 一级维度。
- 二级维度。

暂不支持任意深度的递归层级。

未来如确实需要三级及以上分类，应另行评估模型复杂度和评分语义。

### 8.2 父子关系

必须满足：

1. 一级维度的 `parentDimensionId` 为空。
2. 二级维度必须具有父维度。
3. 父维度必须真实存在。
4. 子维度必须归属于一级维度。
5. 不允许跨目录引用不存在的维度。
6. 不允许形成循环父子关系。
7. 不允许删除仍被正式指标引用的维度。

### 8.3 子维度与直接指标绑定

当某个一级维度尚未定义子维度时，指标可以直接绑定一级维度。

当一级维度正式启用子维度后：

- 参与评分的指标应绑定到适当的叶子维度。
- 一级维度通过其子维度汇总评分。
- 不得同时将完整指标分数重复计入一级维度与子维度。
- 如果需要一级维度的直接指标，必须建立明确的独立分配机制。

### 8.4 层级完整性

每个正式维度必须具备：

- 有意义的名称。
- 明确的评价目标。
- 合理的评价范围。
- 可解释的父子关系。
- 明确的适用条件。
- 可追溯的指标关联。

只有名称而没有评价定义的维度，不得进入 ACTIVE 状态。

---

## 9. 维度目录版本管理

### 9.1 版本格式

采用 Semantic Versioning：

`MAJOR.MINOR.PATCH`

示例：

`1.0.0`

### 9.2 MAJOR 版本

发生以下变化时必须升级 MAJOR：

- 删除或替换一级维度。
- 修改维度核心语义。
- 改变父子关系并影响评价结果。
- 修改导致历史评价不可直接比较的维度定义。
- 引入不兼容的标识体系变化。

### 9.3 MINOR 版本

发生以下变化时升级 MINOR：

- 增加新的二级维度。
- 增加新的评价定义。
- 增加可选的目录元数据。
- 增加不破坏已有模型的扩展能力。

### 9.4 PATCH 版本

以下情况可以升级 PATCH：

- 修正拼写错误。
- 调整不改变语义的文字表述。
- 修正翻译。
- 补充不影响评分结果的说明。

### 9.5 版本不可变

已发布的 Dimension Catalog 不允许直接覆盖。

历史评价结果必须能够查询实际使用的目录版本。

### 9.6 目录生命周期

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

生命周期含义：

- DRAFT：草稿。
- VALIDATING：正在验证。
- APPROVED：已批准，等待激活。
- ACTIVE：正式使用。
- DEPRECATED：不建议继续使用。
- RETIRED：停止使用，仅供历史数据读取。

已经被历史评价引用的维度，即使 RETIRED，也必须保留历史标识和解释能力。

---

## 10. Dimension Catalog 与 ScoringPolicy 的关联

### 10.1 职责分离

Dimension Catalog 不保存评分权重。

ScoringPolicy 保存本次评价的评分配置。

二者通过版本引用关联：

```json
{
  "policyId": "UXQ-DEFAULT-POLICY",
  "policyVersion": "1.0.0",
  "dimensionCatalogVersion": "1.0.0",
  "dimensions": [
    {
      "dimensionId": "D01",
      "weight": 0.2,
      "minimumCoverage": 0.8
    },
    {
      "dimensionId": "D02",
      "weight": 0.2,
      "minimumCoverage": 0.8
    }
  ]
}
```

以上仅为配置结构示意，不代表规定所有正式评价都使用相同权重。

### 10.2 目录版本绑定

每份 ScoringPolicy 必须引用明确的 Dimension Catalog 版本。

不能只记录 Dimension ID，而不记录其定义版本。

### 10.3 权重配置

维度权重必须由评分策略定义。

权重总和、有效维度和缺失维度处理由后续 UXQ-IMP-01-02 规范详细定义。

### 10.4 目录变更影响

当 Dimension Catalog 发生变化时，必须检查：

- 评分策略。
- Metric Binding。
- 评价定义。
- Measurement。
- DimensionResult。
- OverallResult。
- Reporting。
- Regression。

不允许目录变化自动导致历史评分结果被重新解释。

---

## 11. Schema 与 Contracts 实施要求

### 11.1 契约权威来源

Dimension Catalog 必须具有唯一权威定义来源。

推荐组织方式：

```text
schemas/
  catalog/
    dimension-catalog.schema.json

  catalogs/
    dimensions/
      uxq-dimension-catalog.json
```

具体路径可以结合现有仓库的 Schema 目录治理进行调整，但不得出现多份互不一致的维度目录。

### 11.2 当前 DimensionId 契约调整

现有 Schema 将 `DimensionId` 定义为固定六值枚举。

这种实现适合封闭维度集合，但不适合未来的层级扩展。

建议调整为：

1. 保留 D01–D06 六个内置一级维度。
2. Dimension 引用采用统一标识格式。
3. 子维度标识采用稳定的层级格式。
4. 运行时必须通过正式 Dimension Catalog 校验引用是否存在。
5. 对未知维度返回明确的契约错误。

不能仅通过放宽字符串 Schema，就允许不存在于正式目录中的维度进入评价结果。

### 11.3 TypeScript 类型

建议建立：

```typescript
type DimensionId = string & {
  readonly __brand: 'DimensionId';
};

type RootDimensionId = 'D01' | 'D02' | 'D03' | 'D04' | 'D05' | 'D06';

interface DimensionCatalogRegistry {
  catalogVersion: string;

  dimensions: ReadonlyMap<DimensionId, DimensionDefinition>;

  has(id: DimensionId): boolean;

  get(id: DimensionId): DimensionDefinition;
}
```

其中：

- RootDimensionId 用于表达内置一级维度。
- DimensionId 用于目录注册后的通用维度标识。
- 未经验证的字符串不能直接作为有效 DimensionId 使用。

### 11.4 统一导出

现有 `DIMENSION_NAMES` 应当逐步由完整目录驱动。

建议提供：

```typescript
getDimension(id);
getDimensionName(id, locale);
getParentDimension(id);
getChildDimensions(id);
getDimensionAncestors(id);
getDimensionDescendants(id);
validateDimensionReference(id);
getDimensionCatalog(version);
```

所有调用方必须通过统一目录访问维度元数据。

不允许 CLI、Inspector、Reporting 和 Skill 各自维护独立的维度名称映射表。

### 11.5 运行时校验

必须具备：

- ID 唯一性校验。
- 父维度存在性检查。
- 层级合法性检查。
- 循环引用检查。
- 指标引用有效性检查。
- 状态检查。
- 目录版本检查。
- 评分策略引用检查。

---

## 12. 与现有六维实现的兼容策略

### 12.1 兼容目标

本次目录治理不得破坏现有六维评价数据。

下列维度 ID 必须保留：

- D01。
- D02。
- D03。
- D04。
- D05。
- D06。

### 12.2 迁移要求

迁移过程中必须：

1. 保留现有维度标识。
2. 保留现有维度名称的语义。
3. 将原有名称映射到正式目录。
4. 检查所有 Metric 的维度归属。
5. 检查所有 ScoringPolicy 的维度引用。
6. 检查报告中的维度显示。
7. 检查 Skill 中的维度描述。
8. 检查历史评价结果的可读性。

### 12.3 历史结果

旧评价结果中如果没有显式记录目录版本，应通过兼容迁移逻辑识别其原始契约版本。

不能简单地把所有历史记录默认绑定到最新目录版本。

### 12.4 双读与单写

迁移期间可以支持：

- 读取旧版结构。
- 转换为统一内部模型。
- 使用新版目录进行验证。
- 按当前正式契约写入新结果。

是否支持双格式写出，必须由兼容性要求决定，不应长期维护两套独立领域模型。

---

## 13. 报告与诊断集成要求

### 13.1 Reporting

报告必须使用 Dimension Catalog 提供：

- 维度名称。
- 维度说明。
- 层级关系。
- 维度显示顺序。
- 维度版本。

不得将 ID 直接作为唯一展示内容。

### 13.2 Inspector

Inspector 必须支持：

- 一级维度展示。
- 二级维度展示。
- 父子层级导航。
- 维度定义查看。
- 维度评分查看。
- 维度关联指标查看。
- 维度证据追溯。

### 13.3 Diagnostic

Finding 应当可以关联一个或多个评价维度。

但诊断关联不自动产生重复评分。

### 13.4 Regression

回归比较时必须确认：

- 两次评价是否使用同一维度目录版本。
- 是否存在维度增加或废弃。
- 是否存在维度语义变化。
- 对应指标映射是否发生变化。

不兼容的维度结构不得直接比较原始评分。

---

## 14. 测试规范

### 14.1 Catalog Unit Tests

必须覆盖：

- 目录加载。
- 维度查找。
- 名称解析。
- 父子维度查询。
- 不存在的 ID。
- 无效状态。
- 目录版本读取。

### 14.2 Catalog Integrity Tests

必须覆盖：

| 测试场景               | 预期结果           |
| ---------------------- | ------------------ |
| 重复 Dimension ID      | 拒绝               |
| 不存在的父维度         | 拒绝               |
| 一级维度具有非法父节点 | 拒绝               |
| 循环父子关系           | 拒绝               |
| 非法层级               | 拒绝               |
| 已退役维度被新定义引用 | 按生命周期策略拒绝 |
| 无效目录版本           | 拒绝               |

### 14.3 Metric Binding Tests

必须覆盖：

- 指标不存在。
- 评分维度不存在。
- 关联维度不存在。
- 同一指标重复评分。
- 一个指标关联多个相关维度。
- 指标绑定到非叶子维度的情况。
- 子维度聚合与一级维度聚合。

### 14.4 Contract Tests

必须覆盖：

- Schema 验证。
- TypeScript 类型生成。
- 目录类型完整性。
- 运行时引用验证。
- 历史数据迁移。
- 版本兼容性。

### 14.5 Integration Tests

必须验证：

Dimension Catalog 与以下组件的一致性：

- Metrics。
- Measurement。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。
- Reporting。

### 14.6 Regression Tests

必须确保：

1. 六个现有 ID 不发生变化。
2. 原有名称不发生未经批准的语义变化。
3. 旧评价结果可以读取。
4. 新目录不会自动修改历史评分。
5. 新增子维度不会造成重复计分。
6. 报告显示与目录一致。

---

## 15. 实施与验收标准

### 15.1 第一阶段：现有模型统一

交付：

- 六维正式目录。
- 维度领域模型。
- 统一 ID 定义。
- 维度名称统一来源。
- README 维度描述修正。

验收：

- 六个一级维度与现有 Schema 一致。
- 每个维度具有明确语义。
- 所有模块使用统一名称来源。
- 不存在未经定义的正式维度。

### 15.2 第二阶段：层级与扩展能力

交付：

- Subdimension 模型。
- 父子维度关系。
- Metric Binding。
- 目录运行时校验。
- 目录版本管理。

验收：

- 支持正式定义二级维度。
- 支持父子维度查询。
- 不存在循环引用。
- 指标归属明确。
- 目录版本能够追溯。

### 15.3 第三阶段：全链路集成

交付：

- Scoring 集成。
- Measurement 集成。
- Reporting 集成。
- Diagnostic 集成。
- Regression 集成。
- Inspector 集成。

验收：

- 所有组件引用一致的目录版本。
- 评分结果可追溯到正式维度定义。
- 维度变更能够正确触发兼容性检查。
- 历史结果可以正常读取。
- 不存在重复计分。

### 15.4 总体验收

必须满足：

1. Dimension Catalog 具有唯一权威来源。
2. 六个一级维度正式冻结。
3. 维度与指标的职责边界明确。
4. 支持受控的二级维度扩展。
5. 目录版本管理有效。
6. 维度标识稳定。
7. 所有核心消费者统一读取目录。
8. 评分策略能够绑定目录版本。
9. 历史评价数据兼容。
10. 自动化测试覆盖关键不变量。

---

## 16. 非目标与限制

本规范不负责：

1. 定义所有 UX Metric 的具体计算公式。
2. 定义各维度默认评分权重。
3. 定义完整的十六个子维度名称。
4. 定义评分缺失值处理算法。
5. 定义评分聚合算法。
6. 定义所有规则的具体实现。
7. 定义 AI 自动生成维度的机制。
8. 定义全部用户研究方法的执行规范。

这些内容由后续专项规范或独立领域文档负责。

特别强调：

Dimension Catalog 是经过治理的正式领域目录，不是允许 AI 或业务调用方随意创建评分维度的动态配置列表。

---

## 17. 最终规范要求

UXQ 的评价维度体系必须满足以下原则：

1. 六个现有一级维度作为正式兼容基线。
2. Dimension Catalog 是维度信息的唯一权威来源。
3. 维度定义与指标定义必须分离。
4. 一级维度与二级维度必须具有明确层级。
5. 指标必须具有唯一的主要评分归属。
6. 关联维度不能导致重复计分。
7. 维度定义不能随意改变历史语义。
8. 所有评分策略必须引用明确的目录版本。
9. 新增维度必须经过领域定义和正式验证。
10. 产品能力描述必须与实际目录保持一致。

### 最终目标

建立一个能够长期支撑 UX 评价体系演进的统一维度模型。

它既要保证当前六个正式评价维度的稳定性，又要为未来增加细分评价领域、扩展专业指标和建立更精细的评分模型提供规范化基础。

**最终目标：让 UXQ 的所有评价活动共享同一套具有明确语义、稳定标识、层级关系、版本治理和指标映射能力的 UX Dimension Catalog。**

---

**文档结束**
