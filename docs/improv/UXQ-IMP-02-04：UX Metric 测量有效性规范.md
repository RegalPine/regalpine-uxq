# UXQ-IMP-02-04：UX Metric 测量有效性规范

**文档编号**：UXQ-IMP-02-04  
**文档名称**：UX Metric 测量有效性规范  
**英文名称**：UX Metric Measurement Validity Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：测量科学规范 / 指标领域规范 / 数据质量规范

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

---

## 1. 文档目的

### 1.1 建立背景

UXQ 通过 Metric 对用户体验质量进行测量和评价。

Metric 是连接 UX 领域概念与实际测量活动的核心领域对象。

但 UX 领域中的很多概念并不能直接观察。

例如：

- 任务有效性。
- 操作效率。
- 认知负荷。
- 信息可理解性。
- 用户信任。
- 用户满意度。
- 情感体验。
- 包容性体验。

这些概念往往需要通过用户行为、问卷、专家评价、交互记录或其他可观察变量进行间接测量。

这意味着，UXQ 必须解决一个根本问题：

**一个 Metric 能够被程序计算，并不代表它测量了它所声称的 UX 概念。**

例如：

- 页面点击次数少，不一定意味着操作效率高。
- 用户停留时间长，不一定意味着用户投入程度高。
- DOM 元素数量少，不一定意味着认知负荷低。
- 页面加载时间短，不一定意味着用户感知响应速度快。
- 自动化无障碍检测通过，不意味着所有用户都能够顺利使用产品。
- 某个问卷结果得分高，也不自动证明测量工具具有足够的构念效度。

缺少测量有效性治理，将导致：

1. 指标定义与实际测量对象不一致。
2. 代理指标被误认为直接测量指标。
3. 测量方法缺少理论和业务依据。
4. 指标单位和尺度不明确。
5. 测量环境变化导致结果不可比较。
6. 重复测量产生不一致结果。
7. 测量误差无法识别。
8. 样本选择不合理。
9. 评价结论超出指标的适用范围。
10. AI 和自动化结果被过度解释。

因此，需要建立 UX Metric Measurement Validity 规范。

### 1.2 文档目标

本规范定义：

1. UX 构念与 Metric 的关系。
2. Construct Definition。
3. Operational Definition。
4. Observable Variable。
5. Measurement Method。
6. Measurement Scale。
7. Construct Validity。
8. Reliability。
9. Measurement Error。
10. Proxy Metric。
11. Sampling。
12. Context of Use。
13. Measurement Protocol。
14. Measurement Reproducibility。
15. Metric Applicability。
16. Measurement Validity Assessment。
17. 与 Scoring、Evidence、Diagnostic 的集成。

### 1.3 核心目标

建立以下完整测量链：

```text
UX Construct
     |
     v
Construct Definition
     |
     v
Measurement Objective
     |
     v
Observable Variables
     |
     v
Metric Definition
     |
     v
Measurement Method
     |
     v
Measurement Execution
     |
     v
Measurement Result
     |
     v
Measurement Validity Assessment
     |
     v
Evidence-backed Evaluation
```

### 1.4 适用范围

适用于：

- Dimension Catalog。
- Metric Definition。
- Measurement。
- Evidence。
- Scoring。
- Diagnostic。
- Regression。
- Reporting。
- User Research。
- Expert Evaluation。
- Browser Measurement。
- AI-assisted Measurement。

---

## 2. 核心设计原则

### 2.1 构念优先原则

指标必须首先明确其试图测量的 UX 概念。

不能先选择容易采集的数据，再反向赋予其未经验证的 UX 含义。

### 2.2 操作化定义原则

每个正式 Metric 必须具有 Operational Definition。

必须说明：

- 测量对象。
- 观察变量。
- 测量条件。
- 测量方法。
- 结果单位。
- 计算过程。
- 结果解释。
- 适用边界。

### 2.3 测量有效性与计算正确性分离原则

程序正确计算一个指标，不代表该指标有效测量了目标构念。

必须区分：

- Algorithm Correctness：算法计算是否正确。
- Measurement Reliability：测量结果是否稳定。
- Measurement Validity：测量是否真正支持目标解释。
- Evidence Integrity：证据内容是否完整。

四者不能相互替代。

### 2.4 方法适配原则

不同 UX 构念必须选择适当的测量方法。

技术自动化能够观察的事实，不应被无限扩展解释成用户主观体验。

### 2.5 情境依赖原则

所有重要 UX 测量都应明确使用情境。

相同界面在不同用户、任务、设备、环境和组织条件下，可能产生不同结果。

### 2.6 实测与代理分离原则

直接测量和代理测量必须明确区分。

不能把代理指标当成目标构念本身。

### 2.7 不确定性透明原则

无法确定测量结果的准确程度时，应明确记录不确定性。

不能只输出一个看似精确的数值。

### 2.8 证据驱动原则

正式 Measurement Result 必须能够追溯到原始观测、测量方法、环境和证据。

### 2.9 适用范围约束原则

每个 Metric 都必须定义适用条件和排除条件。

超出适用范围的测量结果不能自动参与正式评价。

---

## 3. UX Measurement 理论模型

### 3.1 测量对象的层次

UXQ 必须区分以下对象：

| 层次 | 名称                | 说明           |
| ---- | ------------------- | -------------- |
| L1   | UX Construct        | 理论或业务概念 |
| L2   | Construct Facet     | 构念的具体组成 |
| L3   | Observable Variable | 实际可观察变量 |
| L4   | Metric              | 标准化测量定义 |
| L5   | Measurement         | 具体测量活动   |
| L6   | Measurement Result  | 测量结果       |

例如：

```text
UX Construct:
  Operational Efficiency
        |
        v
Construct Facet:
  Task Completion Effort
        |
        v
Observable Variable:
  Task Completion Time
        |
        v
Metric:
  Task Completion Duration
        |
        v
Measurement:
  Recorded Start-to-Completion Duration
        |
        v
Result:
  12.5 seconds
```

### 3.2 Construct

Construct 是需要测量的理论或业务概念。

例如：

- Cognitive Load。
- User Satisfaction。
- User Trust。
- Perceived Usability。
- Task Effectiveness。

Construct 本身通常不能直接通过一个简单的数据采集操作获得。

### 3.3 Construct Facet

Facet 是构念内部具有明确意义的组成方面。

例如：

Cognitive Load 可以根据具体理论和研究方法区分不同方面的认知负荷。

但 UXQ 不得未经正式理论定义，就自行将不同构念分量混合成一个指标。

### 3.4 Observable Variable

Observable Variable 是实际可以观察或记录的数据。

例如：

- 完成任务耗时。
- 错误数量。
- 点击次数。
- 任务完成结果。
- 问卷回答。
- 用户访谈记录。
- 键盘焦点顺序。

### 3.5 Metric

Metric 将观察变量及测量方法组织为标准化指标定义。

Metric 必须说明实际观察变量与目标构念之间的关系。

### 3.6 Measurement

Measurement 是按照既定测量方法执行一次具体测量的活动。

它必须关联：

- Metric Definition。
- Measurement Protocol。
- Context of Use。
- Evidence。
- Collector。
- 时间和环境。

### 3.7 Measurement Result

Measurement Result 是一次测量活动产生的数据结果。

结果必须保留原始数据和经过计算的派生数据。

---

## 4. UX 构念目录

### 4.1 建立原则

UXQ 应建立统一的 UX Construct Catalog。

该目录与 UXQ-IMP-01-01 的 Dimension Catalog 分离。

Dimension 表示评价领域。

Construct 表示具体需要研究和测量的 UX 概念。

一个 Dimension 可以包含多个 Constructs。

一个 Construct 也可以与多个评价维度存在关联，但必须明确其主要业务归属。

### 4.2 六个一级维度与构念关系

#### D01：任务有效性

建议构念：

- Task Success。
- Goal Achievement。
- Outcome Accuracy。
- Task Completeness。
- Task Failure。

#### D02：操作效率

建议构念：

- Task Effort。
- Task Duration。
- Interaction Effort。
- Navigation Efficiency。
- Input Efficiency。

#### D03：可理解性与认知支持

建议构念：

- Information Comprehensibility。
- Navigation Understandability。
- Mental Model Alignment。
- Cognitive Load。
- Interaction Predictability。
- Information Findability。

#### D04：可访问性与包容性

建议构念：

- Perceivability。
- Operability。
- Understandability。
- Assistive Technology Compatibility。
- Inclusive Interaction。
- Accessibility Barrier Exposure。

#### D05：交互可靠性与错误恢复

建议构念：

- Interaction Reliability。
- State Consistency。
- Error Prevention。
- Error Recovery。
- Feedback Accuracy。
- Interaction Predictability。

#### D06：主观体验

建议构念：

- User Satisfaction。
- Perceived Usability。
- User Confidence。
- User Trust。
- Emotional Experience。
- Continued Usage Intention。

以上为构念候选目录，不意味着已经批准全部构念或全部建立了有效测量方法。

正式构念必须经过定义、理论依据和测量方法审查后才能进入 ACTIVE 状态。

### 4.3 ConstructDefinition

每个构念必须定义：

- Construct ID。
- Name。
- Description。
- Theoretical Definition。
- Primary Dimension。
- Related Dimensions。
- Construct Facets。
- Observable Indicators。
- Inclusion Criteria。
- Exclusion Criteria。
- Applicable Contexts。
- Supporting References。
- Version。

### 4.4 构念粒度

不得无限细分构念。

只有当一个子构念具有独立理论含义、可识别的观察变量或明确的评价用途时，才应建立独立定义。

不能为了增加 Metric 数量而制造没有独立测量意义的构念。

---

## 5. Operational Definition 操作性定义

### 5.1 定义

Operational Definition 是将抽象 UX 构念转化为可执行测量规则的正式定义。

每个正式 Metric 必须具有完整的操作性定义。

### 5.2 必需内容

必须包含：

1. Target Construct。
2. Measurement Objective。
3. Observation Unit。
4. Observable Variables。
5. Measurement Procedure。
6. Measurement Formula。
7. Measurement Unit。
8. Measurement Scale。
9. Measurement Direction。
10. Applicable Context。
11. Exclusion Conditions。
12. Data Quality Requirements。
13. Known Limitations。

### 5.3 示例：任务完成时间

构念：

`Task Effort`

测量目标：

衡量指定用户完成指定任务所消耗的时间。

观察变量：

- Task Start Timestamp。
- Task Completion Timestamp。

计算公式：

\[
T=t_{complete}-t_{start}
\]

单位：

Seconds。

操作性定义必须明确：

- 何时开始计时。
- 什么事件表示任务完成。
- 用户中断是否计入时间。
- 页面加载时间是否计入。
- 系统等待时间如何处理。
- 任务失败是否具有有效时间结果。
- 不同用户经验是否分别记录。

只定义：

`Task Completion Time = End - Start`

不构成完整操作性定义。

### 5.4 示例：任务成功率

构念：

`Task Success`

观察变量：

- 任务是否成功完成。
- 最终结果是否正确。
- 是否满足预定任务目标。

公式：

\[
SuccessRate=
\frac{N_{successful}}{N_{valid}}\times100\%
\]

必须明确：

- 成功的判定条件。
- 无效样本处理规则。
- 部分完成如何分类。
- 任务失败的识别条件。
- 多次尝试如何统计。

不能仅根据浏览器导航成功就认为用户任务成功。

### 5.5 示例：页面点击次数

点击次数是一个可直接测量的行为变量。

但它只能直接说明某个定义范围内发生了多少次点击。

不能未经研究就把点击次数直接解释为操作效率或认知负荷。

如果用作效率代理指标，必须明确其局限和适用条件。

---

## 6. Measurement Method 测量方法体系

### 6.1 方法分类

UXQ 应建立统一的 Measurement Method Catalog。

建议支持：

| 方法       | 标识              | 主要用途               |
| ---------- | ----------------- | ---------------------- |
| 自动化测量 | AUTOMATED         | 可程序化观察的技术数据 |
| 行为测量   | BEHAVIORAL        | 用户行为与交互过程     |
| 专家评价   | EXPERT_EVALUATION | 专业判断和启发式检查   |
| 用户研究   | USER_RESEARCH     | 用户实际体验与行为研究 |
| 问卷测量   | SURVEY            | 主观体验及结构化反馈   |
| 实验测量   | EXPERIMENTAL      | 受控条件下的比较       |
| 统计分析   | STATISTICAL       | 数据分布和关系分析     |
| 混合测量   | MIXED_METHOD      | 多种方法综合评价       |

### 6.2 AUTOMATED

适用于可以明确观察和计算的数据。

例如：

- DOM 结构。
- 元素尺寸。
- CSS 计算结果。
- 资源加载时间。
- 网络请求数量。
- 对比度计算。
- 键盘焦点事件。
- 可访问名称存在性。

自动化测量必须明确其观察范围。

不能将工具无法观察的实际用户反应推断为确定结果。

### 6.3 BEHAVIORAL

基于用户实际交互过程进行测量。

例如：

- 任务耗时。
- 操作步骤。
- 任务完成率。
- 错误次数。
- 回退行为。
- 重复尝试。
- 导航路径。

行为数据必须说明：

- 是否为真实用户。
- 是否为自动化执行。
- 样本是否具有代表性。
- 行为是否受到任务引导或实验环境影响。

### 6.4 EXPERT_EVALUATION

由具备专业能力的评价人员根据明确标准实施。

例如：

- 启发式评价。
- 信息架构审查。
- 可理解性评价。
- 内容质量评价。
- 视觉层次评价。

必须记录：

- 评价人员。
- 专业背景或角色。
- 评价依据。
- 评价标准版本。
- 评价过程。
- 可能的主观偏差。

### 6.5 USER_RESEARCH

适用于：

- 主观体验。
- 用户信任。
- 认知负荷。
- 用户满意度。
- 用户理解。
- 用户操作困难。
- 真实场景行为。

必须明确研究设计、参与者选择、研究任务和数据采集方法。

### 6.6 SURVEY

使用问卷或量表测量主观构念。

必须明确：

- 量表名称。
- 量表版本。
- 语言版本。
- 题目内容。
- 计分方式。
- 反向题处理。
- 样本范围。
- 适用人群。
- 量表使用授权或许可要求。

不能仅仅因为问卷具有 1–5 或 1–7 的选项，就认为它具有有效的 UX 测量能力。

### 6.7 MIXED_METHOD

多个方法共同支持一个构念时，应明确：

- 各方法的测量职责。
- 输入变量。
- 综合分析方式。
- 方法间可能的冲突。
- 结论解释范围。

不得简单地将不同类型的数据取平均值，形成没有明确意义的综合指标。

---

## 7. Measurement Scale 测量尺度

### 7.1 目的

不同数据类型具有不同的数学属性。

UXQ 必须在 Metric Definition 中明确测量尺度，防止错误使用平均值、比例、加权和等计算方法。

### 7.2 四种基本尺度

#### NOMINAL 名义尺度

用于区分类别。

例如：

- 用户类型。
- 设备类别。
- 是否成功。
- 错误类型。

不具有自然顺序。

不能直接计算类别值的平均数。

#### ORDINAL 顺序尺度

具有顺序关系，但相邻等级之间的距离不一定相等。

例如：

- 非常不满意。
- 不满意。
- 一般。
- 满意。
- 非常满意。

不能在没有额外测量假设的情况下，自动认为相邻等级差异相等。

#### INTERVAL 区间尺度

具有相等的测量间隔，但零点不表示完全不存在该属性。

符合这一尺度假设时，可以使用差值等运算。

#### RATIO 比率尺度

具有有意义的绝对零点和相等间隔。

例如：

- 时间。
- 距离。
- 计数。
- 存储大小。

可以根据数据定义进行比例和比值计算。

### 7.3 MeasurementScale

建议定义：

```typescript
type MeasurementScale = 'NOMINAL' | 'ORDINAL' | 'INTERVAL' | 'RATIO';
```

### 7.4 统计方法约束

不同尺度必须使用适当的统计方法。

例如：

- 名义数据适合频数、比例和分类分析。
- 顺序数据可以使用中位数、分位数及适当的秩统计方法。
- 区间和比率数据可以根据分布及研究假设使用均值、方差等方法。

不能因为 TypeScript 数据类型为 number，就将其认定为适合任何算术处理。

### 7.5 量表与评分尺度的关系

必须区分：

- Measurement Scale：原始观测数据的尺度。
- Metric Score：通过评分规则转换后的标准化分值。

原始测量是 ORDINAL，并不意味着转换为 0–100 之后就获得了真实的等距属性。

标准化分数的数学范围不自动证明其具有等距测量特性。

### 7.6 量表复合得分

多个问卷题目合成一个维度分数时，必须明确：

- 题目归属。
- 计分规则。
- 反向题。
- 缺失题处理。
- 权重。
- 量表结构。
- 信度和效度依据。

未经验证的题目集合不能直接称为成熟心理测量量表。

---

## 8. Construct Validity 构念效度

### 8.1 定义

Construct Validity 用于判断测量结果是否能够支持对目标构念的解释。

它回答：

**当前 Metric 是否真正测量了它所声称的 UX 概念？**

### 8.2 效度不是单独的计算属性

效度是针对：

- 特定解释。
- 特定用途。
- 特定人群。
- 特定情境。

所形成的证据支持判断。

同一个 Metric 可以在一种环境中具有合理的测量效度，但在另一种环境中不再适用。

### 8.3 效度证据分类

UXQ 应支持以下几种效度证据。

#### CONTENT VALIDITY

内容效度。

评价观察变量是否充分覆盖目标构念的重要内容。

例如：

仅通过点击次数评价操作效率，可能遗漏任务耗时、操作错误和路径复杂度。

#### CONSTRUCT VALIDITY

构念效度。

检查测量结构是否符合目标构念的理论定义。

包括：

- Convergent Evidence。
- Discriminant Evidence。
- Theoretical Relationship。

#### CRITERION-RELATED VALIDITY

效标关联效度。

通过与具有合理依据的外部效标比较，验证指标是否具有预期关系。

例如：

自动化任务成功指标与独立的人工任务结果是否具有合理一致性。

#### ECOLOGICAL VALIDITY

生态效度。

判断测量结果在真实用户和实际使用情境下是否具有代表性。

例如：

在高度受控的自动化测试环境下测得的耗时，不一定能够代表真实用户在实际工作环境中的任务耗时。

这些效度证据可以组合使用，不要求每个 Metric 都采用完全相同的方法。

### 8.4 效度验证方法

可以采用：

- 专家内容审查。
- 用户研究。
- 已知组比较。
- 收敛效度分析。
- 区分效度分析。
- 理论关系检验。
- 外部效标比较。
- 跨情境验证。

### 8.5 效度限制

不能因为：

- 计算公式正确。
- 工具运行成功。
- 统计相关性较高。
- 单次人工检查通过。

就自动认为 Construct Validity 已经成立。

必须根据具体构念、测量方法和证据确定。

---

## 9. Reliability 测量信度

### 9.1 定义

Reliability 表示测量在适当条件下的一致性与稳定性。

信度高并不等于效度高。

例如：

某个工具每次都稳定地记录按钮点击次数，说明其可能具有良好的记录一致性。

但这并不能证明点击次数是有效的认知负荷指标。

### 9.2 信度类型

UXQ 至少区分：

- Test-Retest Reliability。
- Inter-Rater Reliability。
- Intra-Rater Reliability。
- Internal Consistency。
- Measurement Repeatability。
- Measurement Reproducibility。

### 9.3 Test-Retest Reliability

同一测量工具在合理稳定的条件下，对同一对象进行重复测量，分析结果是否具有一致性。

必须考虑：

- 用户记忆效应。
- 学习效应。
- 任务熟悉度。
- 页面状态变化。
- 环境变化。

重复执行并不一定意味着真实值没有发生变化。

### 9.4 Inter-Rater Reliability

不同评价人员对同一评价对象进行评价时，结论是否具有足够一致性。

适用于：

- 专家启发式评价。
- 主观问题分类。
- Finding 严重度评价。
- 内容可理解性评价。

可根据数据类型使用：

- Cohen's Kappa。
- Fleiss' Kappa。
- Weighted Kappa。
- Intraclass Correlation Coefficient。
- Krippendorff's Alpha。

方法选择必须符合评价者数量和数据尺度。

### 9.5 Intra-Rater Reliability

同一评价人员在不同时间重复评价同一对象时，判断是否具有稳定性。

用于分析人工评价标准是否清晰，以及评价人员是否能够保持一致。

### 9.6 Internal Consistency

用于研究多个题目是否能够合理反映同一个潜在构念。

常见方法：

- Cronbach's Alpha。
- McDonald's Omega。

但内部一致性不能单独证明量表具有构念效度或单维性。

对于本身包含不同方面的综合评价体系，不应强行要求所有题目具有高内部一致性。

### 9.7 Repeatability 与 Reproducibility

**Repeatability：**

相同设备、方法、环境和执行者条件下的测量一致性。

**Reproducibility：**

在合理变化的设备、执行环境或执行主体下，测量结果能否保持可比较性。

UXQ 必须根据测量类型明确两者的验证要求。

### 9.8 计算型指标信度

对于纯确定性技术测量，可以通过以下方法验证：

- 相同输入重复计算。
- 标准测试向量。
- 边界值测试。
- 环境一致性测试。
- 实现之间的交叉验证。

但是，确定性计算只证明算法行为一致，不自动证明指标具有 UX 构念效度。

---

## 10. Measurement Error 测量误差

### 10.1 定义

Measurement Error 表示测量结果与目标测量量真实值或适当参考值之间的偏差。

### 10.2 误差模型

在适用的简化测量模型下：

\[
X=\theta+b+\varepsilon
\]

其中：

- \(X\)：观测值。
- \(\theta\)：目标真实值或参考值。
- \(b\)：系统性偏差。
- \(\varepsilon\)：随机误差。

该模型仅用于解释测量误差概念，不代表所有 UX 数据都能直接采用这一数学模型。

### 10.3 误差分类

| 类型       | 英文名称            | 示例               |
| ---------- | ------------------- | ------------------ |
| 随机误差   | Random Error        | 计时波动           |
| 系统偏差   | Systematic Bias     | 固定的时间偏差     |
| 工具误差   | Instrument Error    | 浏览器采集精度不足 |
| 环境误差   | Environmental Error | 网络环境变化       |
| 样本误差   | Sampling Error      | 样本抽样波动       |
| 观察者偏差 | Observer Bias       | 人工评价偏差       |
| 方法误差   | Method Error        | 测量起止定义不一致 |

### 10.4 误差记录

重要指标应当定义：

- Expected Error Sources。
- Measurement Precision。
- Known Bias。
- Error Handling Method。
- Calibration Requirements。
- Acceptable Tolerance。

### 10.5 系统性偏差

系统性偏差不能通过简单增加重复测量次数自动消除。

例如：

如果浏览器计时起点始终晚于真正任务起点，则重复测量可能持续产生同方向偏差。

必须通过方法或校准进行修正。

### 10.6 不确定性

对于适合统计推断的数据，应当支持记录：

- Standard Error。
- Confidence Interval。
- Measurement Uncertainty。
- Sample Variability。

对于不具备统计推断条件的数据，不得人为生成置信区间或误差范围。

### 10.7 精度与准确性分离

Precision 和 Accuracy 必须区分。

高精度不一定意味着结果接近真实值。

例如：

浏览器可以高精度地记录一个错误定义的任务起止时间。

结果仍然可能存在系统性偏差。

---

## 11. Proxy Metric 代理指标治理

### 11.1 定义

Proxy Metric 是通过可观测变量间接估计某个目标 UX 构念的指标。

它不是目标构念的直接测量。

### 11.2 为什么需要代理指标

部分 UX 构念难以在普通自动化环境中直接测量。

例如：

- 认知负荷。
- 用户信任。
- 信息理解程度。
- 主观满意度。
- 感知易用性。

因此可以通过某些可观察变量提供辅助信息。

但必须明确代理关系的限制。

### 11.3 常见代理指标

| Proxy Metric | 可能关联的构念 | 主要局限               |
| ------------ | -------------- | ---------------------- |
| 点击次数     | 操作成本       | 点击少不一定更有效     |
| 页面停留时间 | 内容参与或理解 | 时间长短存在多种解释   |
| 滚动深度     | 内容浏览行为   | 不能直接证明兴趣或满意 |
| 回退次数     | 导航困难       | 可能是合理探索         |
| 错误重试次数 | 操作困难       | 也可能来自系统异常     |
| 页面文本数量 | 信息复杂度     | 不等于认知负荷         |
| DOM 元素数量 | 结构复杂度     | 不代表实际用户理解难度 |

### 11.4 代理关系定义

每个 Proxy Metric 必须说明：

1. 目标构念。
2. 代理变量。
3. 预期关系。
4. 关系依据。
5. 验证方法。
6. 适用环境。
7. 潜在混杂因素。
8. 解释限制。

### 11.5 代理指标有效性

代理关系必须通过适当证据建立。

可以采用：

- 用户研究。
- 外部效标。
- 理论关联。
- 多变量分析。
- 已知组比较。
- 跨样本验证。

仅有相关性不一定代表代理指标具有稳定的解释能力。

### 11.6 代理指标限制

Proxy Metric 必须在结果模型中显式标记：

`measurementRole = PROXY`

报告中必须明确说明：

这是对目标构念的间接估计，而不是直接测量结果。

### 11.7 禁止过度解释

不允许：

- 将点击次数直接解释为认知负荷。
- 将停留时间直接解释为用户满意度。
- 将访问次数直接解释为用户信任。
- 将自动化交互时间直接解释为真实用户效率。
- 将 DOM 结构复杂度直接解释为用户理解难度。

除非存在足够的理论和实证依据，并且明确限定适用情境。

---

## 12. Measurement Context 使用情境

### 12.1 定义

Context of Use 是影响测量结果解释的重要条件集合。

UXQ 必须把使用情境作为 Measurement Definition 的核心组成。

### 12.2 情境组成

至少应考虑：

- User。
- Goal。
- Task。
- Device。
- Environment。
- Resource。
- Organization。
- Social Context。

### 12.3 用户因素

包括：

- 用户经验。
- 产品熟悉程度。
- 相关知识水平。
- 任务经验。
- 辅助技术使用情况。
- 与测量目标相关的能力差异。

收集个人信息时必须遵循最小化和隐私保护原则。

### 12.4 任务因素

必须定义：

- 任务目标。
- 任务起始条件。
- 任务完成条件。
- 任务复杂度。
- 任务步骤。
- 任务成功条件。
- 任务失败条件。

### 12.5 设备与环境

需要考虑：

- Desktop / Mobile。
- 视口尺寸。
- 浏览器。
- 网络条件。
- 输入方式。
- 显示设置。
- Assistive Technology。
- 系统性能。
- 语言与地区。

### 12.6 自动化环境限制

自动化浏览器可能无法真实模拟：

- 用户认知过程。
- 用户情感反馈。
- 真实用户操作犹豫。
- 辅助设备的实际使用体验。
- 不同用户的交互习惯。

因此，自动化执行上下文必须明确标记为 AUTOMATED_CONTEXT。

不能将其默认视为 REPRESENTATIVE_USER_CONTEXT。

### 12.7 情境版本

正式测量必须记录情境定义版本。

如果两个测量的用户群体、任务或环境差异明显，则不能无条件比较原始测量结果。

---

## 13. Sampling 样本设计与治理

### 13.1 适用范围

对于涉及真实用户、用户研究或统计推断的 Metric，必须建立样本设计要求。

纯技术确定性测量不一定需要用户样本，但仍然需要明确测量对象和采集范围。

### 13.2 目标总体

每个用户研究型 Metric 必须定义：

- Target Population。
- Sampling Frame。
- Inclusion Criteria。
- Exclusion Criteria。
- Sampling Method。
- Sample Size。
- Sample Characteristics。

### 13.3 抽样方法

可以根据研究目标使用：

- Simple Random Sampling。
- Stratified Sampling。
- Cluster Sampling。
- Systematic Sampling。
- Convenience Sampling。
- Purposive Sampling。

不同抽样方法具有不同代表性和偏差风险。

### 13.4 便利抽样

便利样本可以用于探索性研究。

但不得自动代表全部目标用户群体。

必须披露抽样偏差和结论限制。

### 13.5 样本数量

不得为所有 UX Metric 设置一个统一的固定样本数量。

样本规模应考虑：

- 研究目的。
- 分析方法。
- 总体变异性。
- 预期效应大小。
- 统计检验要求。
- 可接受不确定性。
- 目标人群差异。

### 13.6 分层样本

对于高度异质的用户群体，应考虑分层分析。

例如：

- 新用户与熟练用户。
- 桌面端与移动端。
- 不同辅助技术使用者。
- 不同任务经验人群。

### 13.7 样本剔除

样本剔除必须有明确规则：

- 排除原因。
- 排除数量。
- 排除时间。
- 数据处理方式。
- 对结果的影响。

不得在看到不利结果后随意剔除样本。

### 13.8 缺失样本

样本中途退出、任务未完成或调查数据缺失，应与普通未参与样本区分。

其缺失机制应遵循 UXQ-IMP-01-03。

---

## 14. Measurement Protocol 测量协议

### 14.1 定义

Measurement Protocol 是对测量流程进行规范化定义的执行协议。

每个正式 Metric 必须关联一个适用的测量协议。

### 14.2 协议内容

至少包括：

1. Measurement Objective。
2. Input Data。
3. Measurement Scope。
4. Preconditions。
5. Execution Steps。
6. Measurement Start。
7. Measurement End。
8. Observation Rules。
9. Calculation Rules。
10. Validation Rules。
11. Error Handling。
12. Evidence Requirements。
13. Output Format。
14. Known Limitations。

### 14.3 测量协议版本

Protocol 必须独立版本化。

修改以下内容时，应评估是否升级版本：

- 任务开始条件。
- 任务完成条件。
- 数据采集方式。
- 公式。
- 样本筛选方法。
- 环境要求。
- 数据有效性条件。

### 14.4 执行一致性

同一个 Measurement Protocol 的重复执行，必须遵循相同的核心测量语义。

执行器可以采用不同技术实现，但不能悄然改变测量定义。

### 14.5 执行偏差

实际执行与协议不一致时必须记录：

- Deviation ID。
- Deviation Description。
- Affected Metric。
- Deviation Impact。
- Assessment Decision。

严重偏差可能使结果失效。

---

## 15. MeasurementResult 数据模型

### 15.1 核心模型

建议建立：

```typescript
interface MeasurementResult {
  measurementResultId: string;

  evaluationId: string;

  metricId: string;

  metricDefinitionVersion: string;

  constructId: string;

  measurementProtocolId: string;

  measurementProtocolVersion: string;

  measurementMethod: string;

  measurementRole: 'DIRECT' | 'PROXY' | 'DERIVED';

  rawValue: unknown;

  normalizedValue?: unknown;

  unit?: string;

  measurementScale: MeasurementScale;

  status: 'PENDING' | 'VALID' | 'INVALID' | 'PARTIAL' | 'INCONCLUSIVE';

  contextReference: string;

  evidenceReferences: string[];

  sampleReference?: string;

  uncertainty?: MeasurementUncertainty;

  occurredAt: string;

  recordedAt: string;

  resultVersion: string;
}
```

### 15.2 rawValue

rawValue 必须保留原始观测数据。

不能直接替换为标准化后的评分。

### 15.3 normalizedValue

如果需要对数据进行单位转换、区间变换或统计规范化，应单独保存派生值。

必须关联转换方法和版本。

### 15.4 MeasurementUncertainty

```typescript
interface MeasurementUncertainty {
  method: string;

  lowerBound?: number;

  upperBound?: number;

  standardError?: number;

  confidenceLevel?: number;

  limitations: string[];
}
```

以上字段根据测量类型选择使用。

没有统计依据时，不得随意填写。

### 15.5 结果状态

VALID 表示已经满足该 Metric 规定的数据有效性要求。

INVALID 表示测量结果不满足必要要求。

PARTIAL 表示只完成了部分测量范围。

INCONCLUSIVE 表示无法据当前数据作出充分判断。

这些状态与 UXQ-IMP-01-03 的 Measurement Status 和 Scoring Disposition 必须保持兼容，不能形成新的相互冲突的状态体系。

---

## 16. Measurement Validity Assessment

### 16.1 评估目标

每个正式 Metric 应当具有对应的测量有效性评价。

该评价用于判断 Metric 的测量定义和测量方法是否有充分依据支持预期解释。

### 16.2 评价维度

建议使用：

| 维度                | 说明                   |
| ------------------- | ---------------------- |
| Construct Alignment | 测量与目标构念是否一致 |
| Content Coverage    | 是否覆盖必要的构念内容 |
| Method Validity     | 测量方法是否适用       |
| Reliability         | 是否具有足够一致性     |
| Context Validity    | 使用情境是否符合要求   |
| Sampling Validity   | 样本是否支持目标解释   |
| Criterion Evidence  | 是否有适当外部效标依据 |
| Error Control       | 是否识别主要测量误差   |

### 16.3 有效性状态

采用：

- DRAFT。
- UNDER_VALIDATION。
- VALIDATED。
- CONDITIONALLY_VALIDATED。
- LIMITED。
- INVALID。
- DEPRECATED。

### 16.4 VALIDATED

表示已有充分证据支持在声明的适用范围内使用该测量定义。

不能解释为对所有用户、环境和场景普遍有效。

### 16.5 CONDITIONALLY_VALIDATED

表示测量方法只在部分条件下具有有效性。

必须披露使用条件。

### 16.6 LIMITED

表示可以用于探索性分析或辅助诊断，但不足以单独支持正式结论。

### 16.7 INVALID

表示已有证据表明该测量方法不能支持预期解释。

### 16.8 状态变化

如果出现以下情况，必须重新评价：

- 测量方法发生变化。
- 目标构念发生变化。
- 样本群体发生重大变化。
- 测量工具版本发生变化。
- 发现严重系统偏差。
- 外部验证结果不再支持原有解释。

---

## 17. Measurement Applicability 适用性管理

### 17.1 定义

Metric Applicability 用于确定指标是否适用于当前评价对象及其使用情境。

### 17.2 适用性条件

每个 Metric 必须定义：

- Supported Product Types。
- Supported Contexts。
- Required Capabilities。
- Required Environments。
- Exclusion Conditions。

### 17.3 适用性状态

遵循 UXQ-IMP-01-03：

- APPLICABLE。
- NOT_APPLICABLE。
- UNDETERMINED。

不能创建另一套语义相同的独立适用性枚举。

### 17.4 不适用原因

例如：

某个指标需要鼠标悬停交互，但目标产品完全采用语音或其他非指针交互方式。

此时是否适用必须根据指标语义判定，而不是只看具体技术实现。

### 17.5 适用性误判

将本来适用的指标标为 NOT_APPLICABLE，会使覆盖率和总体评价结果产生偏差。

因此：

- 适用性定义必须经过验证。
- 自动排除必须符合规则。
- 关键排除需要审查依据。
- 不确定时保留 UNDETERMINED。

### 17.6 跨环境适用性

同一个 Metric 在不同设备、浏览器和辅助技术环境中可以有不同的适用性和测量限制。

不能强制所有环境使用完全相同的指标集合。

---

## 18. Measurement Reproducibility 可复现性

### 18.1 目标

同样的测量定义和受控条件下，能够重新执行测量并获得可比较的结果。

### 18.2 可复现性信息

必须记录：

- Metric Version。
- Protocol Version。
- Tool Version。
- Environment。
- Context。
- Input Dataset。
- Sample。
- Parameters。
- Execution Time。
- Evidence References。

### 18.3 确定性指标

对于确定性技术指标，相同输入和版本应得到完全一致的结果，允许存在定义明确的数值计算精度误差。

### 18.4 随机性指标

对于用户研究和抽样型指标，重新执行不必产生完全相同的数值。

此时需要评价：

- 统计波动。
- 样本差异。
- 置信区间。
- 方法一致性。
- 环境变化。

### 18.5 测量漂移

对于长期使用的 Metric，应监控：

- 浏览器版本变化。
- 测量工具版本变化。
- 环境性能变化。
- 采集协议变化。
- 样本变化。
- 结果分布变化。

无法解释的持续变化应触发 Measurement Review。

### 18.6 确定性与有效性

即使同一个程序每次都产生相同数值，也不能单独证明测量有效。

测量稳定性必须与构念效度分离治理。

---

## 19. Measurement Quality 与 Scoring 的关系

### 19.1 职责分离

Measurement Quality 用于评价测量数据是否可靠和适用。

Scoring 用于根据正式评分策略计算分数。

两者不能混为一个分数。

### 19.2 评分准入

正式 Metric Score 必须满足：

1. Metric 定义有效。
2. Measurement Protocol 有效。
3. Measurement Result 通过验证。
4. 测量适用性明确。
5. 必要 Evidence 有效。
6. 评分定义存在。
7. 结果满足评分准入条件。

### 19.3 有效性等级与评分资格

建议采用以下策略：

| Measurement Validity    | 正式评分资格             |
| ----------------------- | ------------------------ |
| VALIDATED               | 允许按策略评分           |
| CONDITIONALLY_VALIDATED | 条件满足时允许           |
| LIMITED                 | 默认不能单独支持正式评分 |
| INVALID                 | 禁止评分                 |
| DRAFT                   | 禁止正式评分             |
| UNDER_VALIDATION        | 禁止正式评分             |

实际准入应由 ScoringPolicy 和 Metric Definition 共同控制。

### 19.4 代理指标

Proxy Metric 可以参与评分，但必须：

- 明确声明 Proxy。
- 具有经过批准的验证依据。
- 记录适用范围。
- 说明潜在偏差。
- 受限于对应评分策略。

不允许把未经验证的代理指标当作直接构念测量。

### 19.5 质量加权限制

不建议简单使用：

\[
AdjustedScore=Score\times Reliability
\]

将信度直接乘入业务评分。

因为 Reliability 通常不是 UX 质量分数的惩罚系数。

更合理的方式是：

- 使用测量有效性作为评分准入条件。
- 使用数据质量作为评分完整性约束。
- 使用置信度描述结论支持程度。
- 使用覆盖率表示有效数据的范围。

### 19.6 诊断集成

测量结果有效性不足时：

- 可以产生测量质量问题。
- 可以要求重新测量。
- 可以限制评分。
- 可以降低诊断置信度。

不能将测量工具自身的问题直接归类为目标产品 UX 缺陷。

---

## 20. Metric Definition 完整模型

### 20.1 MetricDefinition

建议建立以下目标结构：

```typescript
interface MetricDefinition {
  metricId: string;

  metricVersion: string;

  name: string;

  description: string;

  constructId: string;

  primaryDimensionId: string;

  relatedDimensionIds: string[];

  measurementRole: 'DIRECT' | 'PROXY' | 'DERIVED';

  observableVariables: string[];

  operationalDefinition: string;

  measurementMethodId: string;

  measurementProtocolId: string;

  measurementScale: 'NOMINAL' | 'ORDINAL' | 'INTERVAL' | 'RATIO';

  measurementUnit?: string;

  direction: 'HIGHER_IS_BETTER' | 'LOWER_IS_BETTER' | 'TARGET_RANGE' | 'RUBRIC_BASED' | 'MAPPED';

  applicability: {
    inclusionConditions: string[];
    exclusionConditions: string[];
    supportedContexts: string[];
  };

  validityReferences: string[];

  reliabilityRequirements: string[];

  knownLimitations: string[];

  evidenceRequirements: string[];

  scoringDefinitionReference?: string;

  status:
    'DRAFT' | 'UNDER_VALIDATION' | 'ACTIVE' | 'CONDITIONALLY_ACTIVE' | 'DEPRECATED' | 'RETIRED';
}
```

### 20.2 设计约束

MetricDefinition 是正式指标的统一权威定义。

不能让 Measurement、Scoring 和 Reporting 各自维护相互矛盾的指标名称、单位和操作性定义。

### 20.3 Metric 与 Construct

一个 Metric 必须声明其主要测量构念。

允许通过相关构念表达辅助关系，但不能将一个没有独立解释依据的 Metric 声称为对多个构念的完整直接测量。

### 20.4 Metric 与 ScoringDefinition

Metric Definition 与 Scoring Definition 必须保持分离。

Metric Definition 说明测量什么。

Scoring Definition 说明测量值如何转换成评分。

测量公式和评分映射公式不能混淆。

---

## 21. Metric Lifecycle 指标生命周期

### 21.1 生命周期

```text
DRAFT
  |
  v
UNDER_VALIDATION
  |
  v
VALIDATED
  |
  v
ACTIVE
  |
  v
CONDITIONALLY_ACTIVE
  |
  v
DEPRECATED
  |
  v
RETIRED
```

### 21.2 DRAFT

指标处于设计阶段。

尚未获得正式测量资格。

### 21.3 UNDER_VALIDATION

正在验证操作性定义、测量方法和有效性依据。

### 21.4 VALIDATED

测量定义已通过有效性审查，但是否可用于生产评分仍需满足正式激活条件。

### 21.5 ACTIVE

正式指标。

可以进入正式评价定义和评分策略。

### 21.6 CONDITIONALLY_ACTIVE

仅允许在明确的适用范围内使用。

### 21.7 DEPRECATED

不建议新评价继续使用。

现有历史评价仍须能够查询。

### 21.8 RETIRED

正式停止使用。

不能删除历史测量记录及其定义版本。

### 21.9 指标变更

以下内容发生变化时，必须进行版本影响分析：

- 目标构念。
- 操作性定义。
- 观察变量。
- 测量方法。
- 计算公式。
- 测量尺度。
- 适用情境。
- 有效性依据。

影响测量语义的变更不能通过 PATCH 版本简单覆盖。

---

## 22. 测量质量评价模型

### 22.1 评价目标

UXQ 应当能够对自身 Metric 体系进行 Measurement Quality Assessment。

### 22.2 评价维度

建议采用：

| 编号 | 维度         | 主要内容                 |
| ---- | ------------ | ------------------------ |
| MQ01 | 构念清晰度   | 构念定义是否明确         |
| MQ02 | 操作化完整性 | 是否可以重复执行         |
| MQ03 | 方法适用性   | 测量方法是否合理         |
| MQ04 | 构念效度     | 测量结果是否支持目标解释 |
| MQ05 | 信度         | 测量是否稳定一致         |
| MQ06 | 样本质量     | 样本是否支持目标推断     |
| MQ07 | 情境适用性   | 测量范围是否明确         |
| MQ08 | 误差控制     | 误差是否可识别和解释     |
| MQ09 | 可复现性     | 是否能够重新执行         |
| MQ10 | 证据完整性   | 是否具有充分可追溯证据   |

### 22.3 评价结果

采用：

- VALIDATED。
- CONDITIONALLY_VALIDATED。
- LIMITED。
- INVALID。
- NOT_ASSESSED。

### 22.4 评价覆盖率

必须记录哪些方面已经得到验证。

不能只根据一个综合分数就认为 Metric 完全有效。

### 22.5 评分与门禁

以下条件应当作为 Metric 激活的必要门禁：

- 操作性定义完整。
- 测量方法确定。
- 适用条件明确。
- 结果单位和尺度明确。
- 核心数据来源可信。
- 必要有效性证据存在。

对于需要真实用户研究支持的构念，如果尚未完成相应验证，不得标记为全面 VALIDATED。

---

## 23. Metric 与 Evidence Provenance 集成

### 23.1 证据关系

每个正式 Measurement Result 必须引用符合 UXQ-IMP-02-03 的 Evidence。

### 23.2 证据类型

不同测量方法可以需要不同 Evidence。

例如：

| Metric 类型  | 主要 Evidence                             |
| ------------ | ----------------------------------------- |
| 任务耗时     | Interaction Trace、时间事件               |
| 页面加载时间 | Performance Entry、Network Evidence       |
| 色彩对比度   | DOM、Computed Style、Contrast Measurement |
| 主观满意度   | Survey Response                           |
| 认知负荷     | 用户研究记录、经过验证的量表              |
| 可访问性审查 | Accessibility Snapshot、人工审查记录      |

### 23.3 证据有效性

Evidence 必须满足：

- 来源有效。
- 采集方法有效。
- 环境适用。
- 时间有效。
- 与 Metric 存在明确关联。

### 23.4 派生数据

由原始 Evidence 计算产生的 Metric Result 必须记录：

- 原始证据。
- 计算方法。
- 算法版本。
- 输入范围。
- 执行环境。

### 23.5 证据失效传播

当原始证据失效时：

必须评估相关 MeasurementResult 和 MetricScore 是否仍然有效。

不得只更新 Evidence 状态而不检查下游计算结果。

---

## 24. Reporting 与诊断展示

### 24.1 测量结果展示

正式报告应当显示：

- Metric Name。
- Target Construct。
- Measurement Role。
- Raw Value。
- Unit。
- Normalized Value。
- Measurement Method。
- Measurement Context。
- Validity Status。
- Evidence References。
- Known Limitations。

### 24.2 代理指标披露

当使用 Proxy Metric 时，必须展示：

- 目标构念。
- 代理变量。
- 代理关系说明。
- 验证状态。
- 适用边界。
- 已知混杂因素。

### 24.3 不确定性披露

对于统计测量，应根据方法适当展示：

- 样本数量。
- 中心趋势。
- 分布信息。
- 误差范围。
- 置信区间。
- 主要限制。

### 24.4 自动化与人工评价区分

报告必须清楚标识测量方式：

- Automated。
- Semi-Automated。
- Expert Evaluated。
- User Research。
- AI Assisted。

不能让自动化分析结果被误认为已经通过真实用户验证。

### 24.5 Diagnostic 集成

只有 MeasurementResult 有效性满足要求时，才能按对应规则支持正式 Finding 确认。

测量不确定性必须进入诊断置信度评价。

---

## 25. 测试规范

### 25.1 Metric Definition Tests

必须覆盖：

- Construct ID 有效。
- Dimension ID 有效。
- Measurement Role 有效。
- Operational Definition 非空。
- Measurement Scale 正确。
- Unit 有效。
- Method Reference 有效。
- Applicability 有效。
- Status 合法。

### 25.2 Measurement Protocol Tests

必须覆盖：

- 前置条件。
- 开始事件。
- 结束事件。
- 输入数据。
- 执行顺序。
- 计算公式。
- 输出数据。
- 异常流程。
- 证据要求。

### 25.3 Scale Tests

必须验证：

- NOMINAL 不执行非法算术聚合。
- ORDINAL 不默认具有等距属性。
- INTERVAL 使用符合假设的方法。
- RATIO 能正确处理有意义的零点。
- Measurement Scale 与 Scoring Scale 分离。

### 25.4 Validity Tests

必须覆盖：

- 构念与变量不匹配。
- 内容覆盖不足。
- 方法不适用。
- 样本偏差。
- 环境不匹配。
- 代理关系未经验证。
- 外部效标冲突。
- 证据不足。

### 25.5 Reliability Tests

必须覆盖：

- 重复测量。
- 测量工具版本变化。
- 不同评价者。
- 同一评价者重复判断。
- 数据采集一致性。
- 适当情况下的量表内部一致性。

### 25.6 Measurement Error Tests

必须覆盖：

- 随机误差。
- 系统偏差。
- 时间精度。
- 单位转换。
- 环境波动。
- 样本变异。
- 异常值处理。

### 25.7 Proxy Metric Tests

必须验证：

- 代理角色正确标记。
- 目标构念存在。
- 代理关系说明完整。
- 有效性依据存在。
- 报告不夸大解释。
- 未批准代理指标不能进入正式评分。

### 25.8 Context Tests

必须覆盖：

- 不同用户群体。
- 不同设备。
- 不同浏览器。
- 不同视口。
- 不同任务定义。
- 不同使用环境。
- 辅助技术环境。

### 25.9 Reproducibility Tests

必须验证：

- 同样输入和同一版本产生一致结果。
- 工具升级会记录版本差异。
- 环境变化可以被识别。
- 协议变化能够触发兼容性审查。
- 历史结果能够重新解释。

### 25.10 Property-Based Tests

建议验证：

1. 相同协议和数据不会产生不同的确定性结果。
2. 单位转换保持预期的物理量关系。
3. 非法测量数据不能标记为 VALID。
4. 测量角色和构念定义保持一致。
5. 无效证据不能满足必要证据要求。
6. 代理指标不自动成为直接测量。
7. 修改操作性定义能够触发版本变更。
8. 不适用条件发生变化时触发重新评价。

---

## 26. 实施分阶段计划

### Phase 1：Metric 定义规范化

交付：

- UX Construct Catalog。
- ConstructDefinition。
- Operational Definition。
- Observable Variable。
- Measurement Scale。
- Metric Definition 完整模型。

完成标准：

每个正式 Metric 都能够明确说明测量对象、测量变量、方法和解释范围。

### Phase 2：测量有效性治理

交付：

- Measurement Method Catalog。
- Measurement Validity Assessment。
- Reliability Assessment。
- Proxy Metric。
- Sampling Definition。
- Context of Use。

完成标准：

正式指标具有可解释的有效性和适用范围。

### Phase 3：测量误差与可复现性

交付：

- Measurement Protocol。
- Measurement Error Model。
- Measurement Uncertainty。
- Reproducibility Metadata。
- Measurement Drift Detection。

完成标准：

重要指标能够识别主要测量误差，并支持受控重复测量。

### Phase 4：评价全链路集成

交付：

- Measurement Quality Report。
- Evidence Integration。
- Scoring Eligibility。
- Metric Validity Governance。
- Metric Lifecycle Management。
- Inspector Measurement Quality 展示。

完成标准：

每个正式评价结果都可以说明测量依据、有效性和适用限制。

---

## 27. 实施优先级建议

建议优先处理以下几类指标。

### 第一类：确定性自动化指标

包括：

- Task Duration。
- Interaction Count。
- DOM Structure。
- Color Contrast。
- Accessibility Name Presence。
- Page Resource Timing。

重点是操作性定义、测量边界和可复现性。

### 第二类：代理指标

包括：

- Navigation Efficiency Proxy。
- Content Complexity Proxy。
- Cognitive Load Proxy。
- Engagement Proxy。

重点是验证代理关系及其解释限制。

### 第三类：用户研究指标

包括：

- User Satisfaction。
- Perceived Usability。
- User Trust。
- Cognitive Load。
- Emotional Experience。

重点是构念定义、样本设计、研究方法和量表验证。

不能仅通过增加自动化规则就宣称已经具备上述指标的完整测量能力。

---

## 28. 参考标准与研究方法

本规范建立时建议参考：

1. **ISO 9241-11:2018**：Ergonomics of human-system interaction — Usability: Definitions and concepts。提供特定用户、目标与使用情境下的可用性测量框架。
2. **ISO/IEC 25010:2023**：Systems and software engineering — Product quality model。提供软件产品质量特征及子特征模型。
3. **ISO/TR 25060:2023**：Common Industry Format for usability-related information。适用于规范用户体验相关信息的记录和交流。
4. **WCAG 2.2**：Web Content Accessibility Guidelines。用于构建可访问性相关测量与检查依据。
5. **W3C Accessibility Evaluation Resources**：用于区分自动化、半自动化与人工评价的能力边界。
6. **Measurement Theory**：用于规范测量尺度、信度、效度、测量误差和统计推断。

参考标准用于指导测量体系设计。

并不意味着 UXQ 自动获得相应标准的符合性认证，也不意味着所有 Metric 都必须采用相同测量模型。

---

## 29. 最终验收标准

| 编号  | 验收项                 | 要求                     |
| ----- | ---------------------- | ------------------------ |
| MV-01 | Construct Definition   | 构念定义明确             |
| MV-02 | Operational Definition | 操作性定义完整           |
| MV-03 | Observable Variable    | 观察变量明确             |
| MV-04 | Measurement Method     | 测量方法经过定义         |
| MV-05 | Measurement Scale      | 原始数据尺度明确         |
| MV-06 | Construct Validity     | 存在有效性依据           |
| MV-07 | Reliability            | 信度要求明确             |
| MV-08 | Measurement Error      | 误差来源可识别           |
| MV-09 | Proxy Governance       | 代理指标单独管理         |
| MV-10 | Context of Use         | 适用情境明确             |
| MV-11 | Sampling               | 样本设计合理             |
| MV-12 | Measurement Protocol   | 测量过程可执行           |
| MV-13 | Reproducibility        | 结果可复现或可比较       |
| MV-14 | Evidence Integration   | 结果能够追溯原始证据     |
| MV-15 | Scoring Eligibility    | 测量有效性与评分准入关联 |

所有验收项必须结合实际 Metric 和相应证据完成，不能只检查 Schema 是否存在相关字段。

---

## 30. 最终规范要求

UXQ Metric Measurement 必须遵守：

1. 每个 Metric 必须具有明确的目标构念。
2. 每个正式 Metric 必须具有完整操作性定义。
3. 构念定义与可观察变量必须分离。
4. 测量方法必须适合目标构念。
5. 测量尺度必须明确。
6. 统计运算必须符合数据尺度。
7. 信度与效度必须分别评价。
8. 测量计算正确不代表测量有效。
9. 代理指标必须显式标记并验证。
10. 使用情境必须纳入测量解释。
11. 用户研究指标必须具有合理样本设计。
12. 测量误差必须能够识别和解释。
13. 重要测量必须有明确执行协议。
14. 测量结果必须具有可追溯的 Evidence。
15. 测量有效性不足的指标不能无条件进入正式评分。
16. AI 不能仅根据可观察技术数据推断所有用户体验构念。
17. Metric 定义发生语义变化时必须版本化。
18. 历史 Measurement Result 必须能够追溯其原始定义。
19. 测量结果的解释范围不得超过其有效性证据。
20. Metric Catalog 必须持续接受测量质量审查。

### 最终目标

建立一套具有测量理论基础、规范化操作定义、可验证测量方法和完整证据追溯能力的 UX Metric 体系。

让 UXQ 不仅能够采集页面数据和计算指标，还能够科学回答：

- 我们想测量什么？
- 实际测量了什么？
- 观测变量为什么能够代表目标构念？
- 测量方法是否可靠？
- 结果是否存在系统误差？
- 是否使用了代理指标？
- 数据是否来自适当的用户和环境？
- 测量结果是否可以重复验证？
- 当前指标能支持什么结论？
- 哪些结论超出了测量能力？

**最终目标：让 UXQ 的每一个正式 Metric 都具备明确的测量对象、可执行的测量定义、适当的有效性证据和清晰的解释边界，使 UX 评价从数据采集驱动真正升级为测量科学驱动。**

---

**文档结束**
