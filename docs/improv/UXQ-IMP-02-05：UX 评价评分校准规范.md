# UXQ-IMP-02-05：UX 评价评分校准规范

**文档编号**：UXQ-IMP-02-05  
**文档名称**：UX 评价评分校准规范  
**英文名称**：UX Evaluation Score Calibration Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：评分模型规范 / 评价一致性规范 / 基准数据治理规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范
- UXQ-IMP-01-03：缺失数据处理与评分完整性规范
- UXQ-IMP-01-04：评分聚合与重复计分防护规范
- UXQ-IMP-02-01：Diagnostic Finding 生命周期规范
- UXQ-IMP-02-02：FindingTemplate 与诊断置信度规范
- UXQ-IMP-02-03：Evidence Provenance 证据溯源规范
- UXQ-IMP-02-04：UX Metric 测量有效性规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 通过 Metric、Dimension 和 Overall Score 对用户体验质量进行量化评价。

已有评分规范已经定义：

- Metric Score 的标准化范围。
- Metric Weight。
- Dimension Weight。
- Dimension Score 聚合公式。
- Overall Score 聚合公式。
- Measurement Coverage。
- 必要指标与必要维度的评分门禁。
- 重复计分防护。

这些规则解决了评分计算的一致性和数据完整性问题。

但是，公式正确并不意味着评分尺度合理。

例如：

1. 一个指标使用 0–100 分，另一个指标也使用 0–100 分，但两者的 80 分可能代表完全不同的质量水平。
2. 一个指标的 90 分可能容易取得，另一个指标的 90 分可能代表极高质量。
3. 某个指标只使用 40–100 分区间，仍然可能被错误地当作完整的 0–100 质量尺度。
4. 两个评价对象的 Overall Score 分别为 82 和 78，但它们的测量环境、指标映射和评分策略可能并不一致。
5. 某个维度中的多个高度相关指标可能重复放大同一种质量特征。
6. 不同专家对同一个问题的严重程度判断可能相差很大。
7. 基准数据集发生变化后，历史百分位数和排名可能发生变化。
8. 评分阈值如果没有业务依据，可能导致大量对象被错误分类。

这些问题不属于普通的公式计算错误，而属于评分校准问题。

### 1.2 规范目标

本规范建立 UXQ Score Calibration Framework，统一管理：

1. Score Scale Calibration。
2. Metric Score Calibration。
3. Dimension Score Calibration。
4. Overall Score Calibration。
5. Expert Rating Calibration。
6. Reference Dataset。
7. Benchmark Dataset。
8. Score Distribution Analysis。
9. Weight Sensitivity Analysis。
10. Threshold Calibration。
11. Score Interpretation。
12. Calibration Versioning。
13. Calibration Drift Monitoring。
14. Historical Score Compatibility。

### 1.3 核心原则

**评分必须具有稳定的解释依据，而不能仅仅具有统一的数值范围。**

0–100 是统一的数值表达范围，不自动意味着：

- 80 分代表 80% 的质量。
- 90 分比 45 分好一倍。
- 所有指标的 80 分具有相同含义。
- 所有评价对象的 80 分都具有相同的外部表现。
- 任意两个版本的 80 分都可以直接比较。

### 1.4 适用范围

本规范适用于：

- Metric Score。
- Subdimension Score。
- Dimension Score。
- Overall Score。
- Expert Evaluation。
- Heuristic Evaluation。
- Benchmark。
- Score Interpretation。
- Quality Threshold。
- Historical Score Analysis。
- Score Regression。
- Evaluation Report。

---

## 2. 校准体系在 UXQ 中的定位

### 2.1 测量、评分与校准的职责分离

UXQ 必须区分三个过程：

**Measurement：测量**

回答：

测量对象是什么？观测数据从哪里来？测量结果是否有效？

**Scoring：评分**

回答：

怎样将有效测量结果按照既定评分规则转换为分数？

**Calibration：校准**

回答：

评分规则、评分尺度、权重和阈值是否具有合理的解释依据？不同评价之间是否具有预期的一致性和可比性？

三者关系：

```text
Measurement
     |
     v
Measurement Result
     |
     v
Measurement Validity
     |
     v
Scoring Definition
     |
     v
Raw / Normalized Metric Score
     |
     v
Calibration Profile
     |
     v
Calibrated Metric Score
     |
     v
Dimension Aggregation
     |
     v
Dimension Calibration
     |
     v
Overall Aggregation
     |
     v
Overall Calibration
     |
     v
Score Interpretation
```

### 2.2 与既有评分规范的关系

本规范不推翻 UXQ-IMP-01-02。

既有聚合公式继续作为评分计算的基本规则。

本规范重点增加：

- 评分映射依据。
- 评分锚点。
- 参考数据。
- 专家一致性。
- 结果分布分析。
- 权重敏感性分析。
- 阈值验证。
- 评分模型版本管理。

### 2.3 不得混淆的对象

| 对象                 | 职责           |
| -------------------- | -------------- |
| Measurement Result   | 原始测量结果   |
| Metric Score         | 指标评分       |
| Dimension Score      | 维度聚合评分   |
| Overall Score        | 总体评价分数   |
| Calibration Profile  | 校准参数与依据 |
| Reference Dataset    | 校准参考数据   |
| Benchmark Dataset    | 比较基准数据   |
| Score Interpretation | 分数解释规则   |
| Threshold Definition | 等级或决策阈值 |

### 2.4 校准边界

校准不能改变：

- MeasurementResult 原始值。
- Evidence 原始内容。
- 既有 Measurement Protocol 的执行事实。
- Dimension Catalog 中的维度身份。
- Finding 的原始证据。
- 已冻结的评分聚合不变量。

校准通过版本化规则产生新的评分解释结果，不应覆盖原始测量事实。

---

## 3. 校准核心概念

### 3.1 Score Scale

评分尺度。

定义分数的数值范围、方向、含义和解释规则。

UXQ 的统一评分表达范围为：

\[
Score\in[0,100]
\]

但不同指标的 0–100 映射必须拥有各自明确的语义依据。

### 3.2 Score Anchor

评分锚点。

用来定义某个测量结果或评价表现对应的典型分数。

例如：

| 锚点         | 原始结果 | 对应评分 |
| ------------ | -------: | -------: |
| Unacceptable |    10 秒 |        0 |
| Weak         |     7 秒 |       40 |
| Acceptable   |     5 秒 |       70 |
| Strong       |     3 秒 |       90 |
| Excellent    |     2 秒 |      100 |

上表仅用于说明锚点结构。实际阈值必须由具体 Metric 的操作性定义和验证证据决定。

### 3.3 Calibration Profile

校准配置。

用于管理特定评分模型的校准参数、锚点、权重、阈值、适用范围和验证依据。

### 3.4 Reference Dataset

参考数据集。

用于分析评分模型的测量值分布、指标表现范围以及评分解释的合理性。

### 3.5 Benchmark

基准。

用于将评价对象与具有明确条件的参考对象进行比较。

### 3.6 Calibration Dataset

校准数据集。

用于建立、调整或验证评分映射、权重、阈值和评价标准的数据集合。

### 3.7 Calibration Target

校准目标。

可以是：

- Metric。
- Dimension。
- Overall Score。
- Expert Rubric。
- Threshold。
- Benchmark Group。

### 3.8 Score Interpretation

分数解释。

说明分数在当前评分模型下意味着什么，以及可以支持什么结论。

---

## 4. 校准体系总体架构

### 4.1 分层模型

UXQ 应建立四层校准模型。

#### L1：Metric Calibration

校准单个指标的原始测量值到 Metric Score 的映射。

#### L2：Dimension Calibration

校准维度内部的指标组合、权重和维度评分解释。

#### L3：Overall Calibration

校准多个一级维度汇总为 Overall Score 的模型。

#### L4：Interpretation Calibration

校准分数等级、阈值、基准比较和解释规则。

### 4.2 整体关系

```text
Metric Definitions
       |
       v
Metric Calibration Profiles
       |
       v
Metric Scores
       |
       v
Dimension Weight Calibration
       |
       v
Dimension Scores
       |
       v
Overall Weight Calibration
       |
       v
Overall Score
       |
       v
Threshold Calibration
       |
       v
Score Interpretation
       |
       v
Benchmark and Governance
```

### 4.3 校准对象必须有明确身份

所有校准配置必须明确：

- Calibration ID。
- Target Type。
- Target ID。
- Target Version。
- Calibration Version。
- Calibration Method。
- Reference Dataset。
- Validation Evidence。
- Approval Status。

不能创建没有明确对象和适用范围的全局校准参数。

### 4.4 校准作用域

校准至少支持：

- GLOBAL。
- PRODUCT_TYPE。
- EVALUATION_PROFILE。
- DIMENSION。
- METRIC。
- BENCHMARK_GROUP。

具体使用何种作用域，应根据指标的实际测量意义决定。

不能为了获得某个期望结果而随意切换校准作用域。

---

## 5. 评分尺度校准

### 5.1 基本要求

所有正式评分都应使用统一的数值表达范围，但必须定义分数的实际解释意义。

### 5.2 0–100 分的语义限制

0–100 分是一种标准化表达尺度。

除非评分模型具有明确的比例尺度依据，否则不能解释为百分比完成率。

例如：

- 80 分不等于完成了 80% 的 UX 质量目标。
- 90 分不意味着真实用户体验是 45 分对象的两倍。
- 20 分不意味着只具备 20% 的可用性。

### 5.3 Scale Definition

建议定义：

```typescript
interface ScoreScaleDefinition {
  scaleId: string;

  name: string;

  minimum: number;

  maximum: number;

  direction: 'HIGHER_IS_BETTER';

  semanticMeaning: string;

  anchorDefinitions: ScoreAnchor[];

  interpretationRules: string[];

  version: string;
}
```

### 5.4 评分锚点

每个正式 Metric 必须具有明确的评分解释锚点。

至少要定义：

- Minimum Anchor。
- Maximum Anchor。
- Intermediate Anchor。
- Meaning。
- Source。
- Validation Reference。

锚点可以来自：

- 经过验证的测量标准。
- 明确的业务要求。
- 用户研究结果。
- 专家评价标准。
- 真实使用数据。
- 经批准的产品质量目标。

不能仅凭开发者直觉设定全部锚点。

### 5.5 锚点一致性

校准锚点应满足：

1. 数值顺序合理。
2. 方向一致。
3. 语义没有冲突。
4. 不存在无法解释的反向变化。
5. 边界条件明确。
6. 有效范围明确。
7. 外推规则明确。

### 5.6 评分区间饱和

某些指标在达到目标水平后，继续改善不一定具有相同的用户价值。

例如：

一个页面的加载时间从 10 秒下降到 5 秒，与从 2 秒下降到 1 秒，对用户体验的意义可能不同。

因此，某些指标不适合使用简单线性映射。

可以根据实际验证结果使用：

- Piecewise Linear Mapping。
- Threshold Mapping。
- Saturating Function。
- Target Range Mapping。
- Rubric Mapping。

具体函数必须明确且可解释。

---

## 6. Metric Score 校准

### 6.1 校准目标

将原始 Measurement Result 转换为具有合理解释意义的 Metric Score。

### 6.2 必须分离三个值

```text
Raw Measurement
       |
       v
Normalized Measurement
       |
       v
Metric Score
```

**Raw Measurement：**

真实采集或人工输入的原始测量值。

**Normalized Measurement：**

完成单位转换、数据规范化等处理后的数值。

**Metric Score：**

根据 Metric Scoring Definition 计算的标准化分数。

不得用 Metric Score 替换原始数据。

### 6.3 校准函数类型

建议支持：

- LINEAR。
- PIECEWISE_LINEAR。
- THRESHOLD。
- TARGET_RANGE。
- RUBRIC。
- MONOTONIC_NONLINEAR。
- REFERENCE_BASED。

### 6.4 线性映射

适用于具有合理线性解释的指标。

对于 Higher Is Better：

\[
S(x)=100\times\frac{x-L}{U-L}
\]

对于 Lower Is Better：

\[
S(x)=100\times\frac{U-x}{U-L}
\]

其中：

- \(L\)：低端锚点。
- \(U\)：高端锚点。
- \(x\)：经过验证的测量值。

在使用前必须确认：

- \(L\) 和 \(U\) 的实际含义。
- 映射方向。
- 有效输入范围。
- 超出范围处理规则。

### 6.5 截断规则

当结果超过有效区间时，可以采用：

\[
S_{bounded}(x)=\min(100,\max(0,S(x)))
\]

但是必须明确这只是分数边界处理，并不意味着原始测量值被截断。

原始数据必须保留。

### 6.6 分段线性映射

当指标在不同区间具有不同业务意义时，使用分段映射。

例如：

```text
Raw Value
    |
    v
Anchor A ------ Score 0
    |
    v
Anchor B ------ Score 40
    |
    v
Anchor C ------ Score 70
    |
    v
Anchor D ------ Score 90
    |
    v
Anchor E ------ Score 100
```

相邻锚点之间根据配置计算。

每个区间必须定义：

- 输入范围。
- 输出范围。
- 插值方式。
- 边界行为。
- 是否允许外推。

### 6.7 Threshold Mapping

对于具有明确合规或通过条件的指标，可以使用阈值映射。

例如：

- NOT_MET。
- PARTIALLY_MET。
- MET。
- EXCEEDS_EXPECTATION。

必须使用明确的 Rubric 或阈值规则。

不能将所有二元测量都强制制造出虚假的连续评分精度。

### 6.8 Target Range Mapping

某些指标具有目标区间。

例如：

任务响应延迟并不是越低越好到无限程度，或者某些交互节奏可能存在合理区间。

可以采用目标区间映射：

- TARGET_RANGE。
- ACCEPTABLE_RANGE。
- OUTSIDE_TARGET。
- SEVERELY_OUTSIDE_TARGET。

目标区间和惩罚函数必须有明确依据。

### 6.9 Rubric Mapping

适用于专家或规则评价。

必须定义：

- 评价等级。
- 评价描述。
- 判定证据。
- 分数映射。
- 评价边界。
- 争议处理规则。

不能只定义“优秀 90 分、良好 80 分”，却没有等级的可操作解释。

### 6.10 非线性映射

只有在存在明确业务或实证依据时，才能使用非线性映射。

必须说明：

- 函数形式。
- 参数。
- 参数估计方法。
- 校准样本。
- 验证结果。
- 适用边界。

不能为了让最终评分看起来更好而随意使用非线性变换。

### 6.11 百分位数映射限制

Percentile Mapping 表示当前对象在特定参考样本中的相对位置。

它不等同于绝对质量分数。

例如：

某个对象在一个整体较差的样本集合中处于第 90 百分位，并不能证明其 UX 质量达到优秀水平。

因此：

- Percentile 可以作为独立比较指标。
- 不得默认替代绝对评分。
- 必须披露参考数据集和适用范围。
- 参考样本变化后，必须重新解释其含义。

### 6.12 原始分数与校准分数

建议分别保留：

- Raw Metric Value。
- Normalized Metric Value。
- Uncalibrated Score。
- Calibrated Score。

某些简单指标可能不需要额外的二次校准。

不能为了满足模型复杂度而重复执行没有意义的分数转换。

---

## 7. Dimension Score 校准

### 7.1 校准目标

Dimension Score 用于表达某个一级或二级 UX 评价维度的综合表现。

它必须同时满足：

- 指标有效。
- 指标权重合理。
- 评价范围明确。
- 覆盖率满足要求。
- 聚合路径不存在重复计分。

### 7.2 基本公式

延续 UXQ-IMP-01-02：

\[
D_d=
\frac{\sum_{i=1}^{n}w_iS_i}
{\sum_{i=1}^{n}w_i}
\]

其中：

- \(S_i\)：符合准入规则的 Metric Score。
- \(w_i\)：指标权重。

### 7.3 权重来源

Dimension 内的 Metric Weight 必须有明确依据。

可以来自：

- 用户价值研究。
- 业务目标。
- 专家共识。
- 风险影响。
- 评价目标。
- 经验证的统计模型。

权重不能只因为某个指标易于采集，就被设置得更高。

### 7.4 权重归一化

维度内部权重应符合对应 ScoringPolicy 的定义。

如果配置使用相对权重，实际计算时应明确是否归一化。

不得在多个处理层重复归一化，造成隐性权重变化。

### 7.5 高相关指标

多个指标高度相关时，可能对相同的质量特征重复贡献。

例如：

- 页面元素数量。
- 页面 DOM 复杂度。
- 页面结构节点数量。

如果三个指标实际反映相近的结构复杂性，直接同时采用较大权重，可能造成结构复杂性被重复强调。

必须执行：

1. 指标语义审查。
2. 相关性分析。
3. 重复信息分析。
4. 权重影响分析。
5. 必要时删除或合并指标。

统计相关性高不自动说明两个指标完全冗余，必须结合领域定义判断。

### 7.6 维度覆盖率

继续使用 UXQ-IMP-01-02 的 Dimension Coverage。

校准不能通过重新分配权重掩盖缺失数据。

必要指标缺失、必要维度缺失和覆盖率不足，继续执行既有门禁。

### 7.7 Dimension Calibration Review

每个正式维度都应进行：

- 指标集合审查。
- 权重审查。
- 相关性分析。
- 分数分布分析。
- 极端情况分析。
- 与专家总体判断的比较。

---

## 8. Overall Score 校准

### 8.1 基本原则

Overall Score 只能根据一级 Dimension Score 聚合。

遵循 UXQ-IMP-01-04 的防重复计分规则。

### 8.2 基本公式

\[
O=
\frac{\sum_{d=1}^{m}W_dD_d}
{\sum_{d=1}^{m}W_d}
\]

其中：

- \(D_d\)：一级 Dimension Score。
- \(W_d\)：一级 Dimension Weight。

### 8.3 维度权重确定

总体权重必须基于明确的评价目标。

例如：

产品级 UX 综合评价与关键业务流程评价，可能具有不同的维度重要性。

但改变权重意味着评价模型发生变化，不能作为同一模型下的普通参数调整。

### 8.4 整体补偿效应

加权平均允许维度之间相互补偿。

例如：

某个对象可通过较高的视觉体验分数，部分补偿较低的任务有效性分数。

但某些质量问题不能被其他维度抵消。

例如：

- 关键任务无法完成。
- 严重可访问性障碍。
- 严重交互可靠性问题。
- 关键安全或隐私相关交互问题。

因此必须保留 Hard Gate。

### 8.5 Hard Gate

Hard Gate 必须在总体评分解释之前执行。

规则应明确：

- 触发条件。
- 严重程度。
- 影响维度。
- 影响范围。
- 结果处理方式。
- 解除条件。

Hard Gate 不应被平均分覆盖。

### 8.6 Overall Calibration Review

总体评分至少需要检查：

- 维度贡献。
- 单一维度支配情况。
- 补偿效应。
- 权重变化影响。
- Hard Gate 结果。
- 覆盖率。
- 与外部判断的一致性。
- 分数解释的稳定性。

### 8.7 不应重复校准

如果 Dimension Score 已经按照正式规则计算，Overall Score 不应再次以不透明方式调整。

任何额外的非线性总体转换都必须：

- 有明确目标。
- 有验证证据。
- 独立版本化。
- 保留原始聚合结果。
- 说明对不同对象的影响。

---

## 9. Expert Rating Calibration 专家评分校准

### 9.1 适用范围

适用于：

- Heuristic Evaluation。
- Expert Review。
- Visual Quality Review。
- Content Review。
- Interaction Review。
- Accessibility Expert Review。
- Manual Finding Severity Assessment。

### 9.2 专家评分的一致性问题

专家可能因为以下因素产生评分差异：

- 专业经验。
- 领域知识。
- 评分习惯。
- 严重程度理解。
- 评价尺度掌握程度。
- 个人偏好。
- 情境理解差异。

UXQ 必须区分合理的专业判断差异和不合理的评价尺度偏差。

### 9.3 Rating Rubric

每种专家评分都必须具有明确的 Rubric。

至少包括：

- Rating Dimension。
- Rating Levels。
- Level Description。
- Evidence Requirement。
- Scoring Rule。
- Edge Cases。
- Adjudication Rule。

### 9.4 Calibration Sample

应建立专家校准样本集。

样本应覆盖：

- 明显合格案例。
- 明显不合格案例。
- 临界案例。
- 容易产生分歧的案例。
- 不同严重程度案例。
- 不同产品类型和情境。

样本不能全部选择容易判断的案例。

### 9.5 Anchor Examples

建立标准示例：

- Anchor Case。
- Expected Rating。
- Rationale。
- Supporting Evidence。
- Alternative Interpretation。
- Known Ambiguity。

Anchor Example 用于辅助专家理解评分标准。

不能将历史示例当作永久不变的绝对真值。

### 9.6 独立评分

在需要评价一致性的校准过程中，专家应在没有相互影响的情况下完成独立评分。

避免提前查看其他专家的判断。

### 9.7 一致性分析

根据评分数据类型选择适当方法：

**类别型评分：**

- Cohen's Kappa。
- Fleiss' Kappa。
- Krippendorff's Alpha。

**有序等级评分：**

- Weighted Kappa。
- Ordinal Agreement Analysis。
- 适当的秩一致性分析。

**连续评分：**

- Intraclass Correlation Coefficient。
- 评分差异分布。
- Bland–Altman Analysis（适用条件下）。

方法选择必须考虑：

- 评价者数量。
- 评分尺度。
- 样本结构。
- 评价任务。
- 缺失值情况。
- 测量假设。

### 9.8 专家一致性不是专家正确性

多个专家给出相同评分，并不自动证明评分正确。

一致性必须与评价标准的有效性分开判断。

### 9.9 评分分歧处理

出现明显分歧时，可以采用：

1. 重新检查评价证据。
2. 确认评分标准是否存在歧义。
3. 进行专家讨论。
4. 由指定审查者进行 Adjudication。
5. 更新 Rubric。
6. 必要时重新评价受影响样本。

不得直接通过取平均值掩盖严重的语义分歧。

### 9.10 评价人员记录

应记录：

- Rater ID。
- Role。
- Qualification Category。
- Rubric Version。
- Evaluation Context。
- Rating Timestamp。
- Adjudication Status。

不应为了评分校准收集无关的个人敏感信息。

---

## 10. Reference Dataset 参考数据集治理

### 10.1 定义

Reference Dataset 是用于评分校准、分布分析、锚点验证和比较研究的数据集合。

### 10.2 建立目的

参考数据集可以用于：

- 了解指标实际取值范围。
- 检查评分映射合理性。
- 识别异常分布。
- 评估评分锚点。
- 比较不同产品类型。
- 验证评分模型稳定性。

### 10.3 数据来源

可以来自：

- 经过授权的产品评价数据。
- 真实用户研究。
- 专家评分样本。
- 标准测试场景。
- 经验证的公开研究数据。
- 经批准的内部测试数据。

### 10.4 Dataset Definition

每个参考数据集必须记录：

- Dataset ID。
- Dataset Version。
- Dataset Purpose。
- Target Population。
- Product Category。
- Sampling Method。
- Sample Size。
- Inclusion Criteria。
- Exclusion Criteria。
- Collection Period。
- Data Source。
- Measurement Protocol Versions。
- Known Biases。
- Privacy Classification。
- Validation Status。

### 10.5 数据集分组

不能不加区分地将所有产品样本混合在同一个参考分布中。

至少需要考虑：

- Product Type。
- Interaction Type。
- User Group。
- Device Class。
- Evaluation Context。
- Task Category。

只有在测量语义和比较条件足够接近时，才允许组成同一 Benchmark Group。

### 10.6 数据代表性

必须说明参考数据集代表什么。

例如：

一个只包含高质量 SaaS 产品页面的参考数据集，不能自然代表全部 Web 产品。

### 10.7 数据质量

应检查：

- 缺失数据。
- 重复样本。
- 异常值。
- 测量协议差异。
- 过期样本。
- 样本偏差。
- 数据来源可靠性。

### 10.8 数据版本化

参考数据集一旦发布，必须保持不可变。

修改样本集合必须产生新版本。

历史校准必须能够追溯当时使用的数据集版本。

### 10.9 隐私保护

参考数据集应遵循：

- 数据最小化。
- 访问控制。
- 去标识化。
- 授权范围限制。
- 保留期限。
- 数据删除政策。

不能因为数据用于评分研究，就默认获得无限制使用权限。

---

## 11. Benchmark 基准体系

### 11.1 基准类型

UXQ 应区分：

**ABSOLUTE BENCHMARK**

基于明确质量要求或经过认可的评价锚点。

**REFERENCE BENCHMARK**

基于经过定义的参考样本集合。

**INDUSTRY BENCHMARK**

来自特定行业或产品类别的比较数据。

**HISTORICAL BENCHMARK**

来自同一评价对象历史版本的对照数据。

**EXPERT BENCHMARK**

来自经过校准的专家评分和标准案例。

### 11.2 Benchmark Group

每个 Benchmark Group 必须定义：

- Group ID。
- Product Scope。
- Context。
- Metric Compatibility。
- Measurement Compatibility。
- Dataset Version。
- Benchmark Period。
- Statistical Summary。
- Known Limitations。

### 11.3 基准可比条件

比较之前必须验证：

1. Metric Definition 兼容。
2. Measurement Protocol 兼容。
3. 使用情境足够接近。
4. 测量单位相同或可以合理转换。
5. 评分模型具有兼容性。
6. 样本范围有明确解释。

### 11.4 绝对分数与相对排名

两者必须分别表示：

- Absolute Score：按照绝对锚点计算。
- Relative Rank：相对于指定参考样本的排名。

不得将相对排名包装成绝对质量评价。

### 11.5 基准更新

基准更新应有明确周期与版本。

更新时必须分析：

- 样本变化。
- 分布变化。
- 行业变化。
- 指标变化。
- 比较结果变化。

不能在没有披露的情况下直接替换 Benchmark Dataset。

---

## 12. Score Distribution 分数分布分析

### 12.1 分析目标

通过真实测量数据判断评分模型是否具有合理的区分能力和解释能力。

### 12.2 基础统计

应支持：

- Count。
- Mean。
- Median。
- Standard Deviation。
- Minimum。
- Maximum。
- Quantiles。
- Interquartile Range。
- Missing Rate。
- Score Frequency。

### 12.3 分布检查

需要关注：

- Floor Effect。
- Ceiling Effect。
- Score Clustering。
- Excessive Ties。
- Extreme Skew。
- Insufficient Variability。
- Unexpected Bimodality。

### 12.4 Floor Effect

大量对象集中在最低分附近时，需要检查：

- 评分锚点是否过严。
- 指标定义是否不合理。
- 样本群体是否不匹配。
- 测量方法是否存在系统偏差。
- 实际对象是否确实具有普遍问题。

不能自动通过调高分数来消除 Floor Effect。

### 12.5 Ceiling Effect

大量对象集中在最高分附近时，需要检查：

- 指标是否缺少区分能力。
- 评分上限是否过低。
- 指标测量范围是否不足。
- 样本是否过于同质。
- 目标锚点是否不合理。

### 12.6 强制正态分布

UXQ 不得为了让评分分布好看而强制要求分数符合正态分布。

真实 UX 质量分布可能不符合正态分布。

分布形态不是评分有效性的唯一标准。

### 12.7 分数分布变化

同一 Calibration Profile 在不同时间出现明显分布变化时，应分析：

- 产品质量是否真实变化。
- 样本构成是否变化。
- 测量协议是否变化。
- 工具版本是否变化。
- 数据采集质量是否变化。

不能直接将分布变化认定为模型失效。

---

## 13. Weight Sensitivity Analysis 权重敏感性分析

### 13.1 目标

分析权重变化对 Dimension Score、Overall Score 和对象排序的影响。

### 13.2 为什么需要

加权评分模型存在一个重要问题：

不同权重设置可能产生不同评价结果，即使所有 Metric Score 保持不变。

因此权重不是纯粹的工程实现参数，而是影响评价结论的重要模型参数。

### 13.3 分析范围

必须支持：

- Metric Weight Sensitivity。
- Dimension Weight Sensitivity。
- Overall Score Sensitivity。
- Rank Sensitivity。
- Threshold Sensitivity。

### 13.4 局部扰动

对一个权重进行合理扰动，分析最终评分的变化。

例如：

```text
Baseline Weights
      |
      v
Increase Metric A Weight
      |
      v
Recalculate Scores
      |
      v
Compare Score Change
      |
      v
Evaluate Interpretation Change
```

### 13.5 多场景比较

至少应支持：

- BASELINE。
- LOW_WEIGHT_SCENARIO。
- HIGH_WEIGHT_SCENARIO。
- ALTERNATIVE_WEIGHT_SCENARIO。

每个场景都必须记录其权重来源和业务含义。

### 13.6 权重归一化

进行敏感性分析时，必须考虑权重归一化影响。

对于相对权重，可以先扰动目标权重，再根据既定策略归一化其他权重。

不能通过不一致的归一化方式制造错误比较。

### 13.7 Rank Reversal

如果轻微调整权重就引起对象排名大幅变化，应标记为 Rank Instability。

需要检查：

- 对象分数是否非常接近。
- 权重是否过度集中。
- 指标是否存在高相关性。
- 评分模型是否具有较强的补偿效应。

### 13.8 权重支配

应识别是否有单个指标或维度在总体分数中占据过大的实际影响。

可以采用贡献分析：

\[
Contribution_i=
\frac{w_iS_i}{\sum_jw_j}
\]

具体贡献分析必须结合评分范围和归一化规则解释。

### 13.9 敏感性报告

每次正式校准都应记录：

- 原始权重。
- 扰动范围。
- 分析方法。
- 分数变化。
- 排名变化。
- 结论稳定性。
- 风险说明。

### 13.10 敏感性门禁

如果合理权重变化导致关键评价结论反复变化，应要求重新审查权重依据。

不应简单选择一个能够产生预期排名的权重组合。

---

## 14. Threshold Calibration 阈值校准

### 14.1 目标

为评价结果建立具有业务意义的等级或决策阈值。

### 14.2 分数等级

可以建立：

- EXCELLENT。
- GOOD。
- ACCEPTABLE。
- NEEDS_IMPROVEMENT。
- POOR。

但等级名称本身不具备自动的量化依据。

### 14.3 Threshold Definition

每个阈值必须说明：

- Threshold ID。
- Target Score Type。
- Lower Bound。
- Upper Bound。
- Boundary Semantics。
- Decision Purpose。
- Source。
- Validation Evidence。
- Version。

### 14.4 示例

```text
Score Band: GOOD
Lower Bound: 80
Upper Bound: 89.99

Score Band: ACCEPTABLE
Lower Bound: 65
Upper Bound: 79.99
```

以上数值仅为结构示例，不构成 UXQ 的正式等级标准。

### 14.5 阈值来源

可以来自：

- 业务目标。
- 产品质量要求。
- 专家共识。
- 用户研究。
- 历史结果。
- 外部标准。
- 风险决策要求。

必须记录来源和适用范围。

### 14.6 分类阈值与评分映射分离

Threshold 用于将分数分类或触发决策。

Metric Score Mapping 用于将测量值转换为评分。

两者必须分离管理。

不能通过改变阈值来掩盖原始评分映射的问题。

### 14.7 决策成本

对于涉及质量门禁的阈值，应考虑：

- False Positive。
- False Negative。
- Decision Cost。
- Risk Severity。
- Review Cost。

例如：

一个过于严格的阈值可能导致大量误报；一个过于宽松的阈值可能放过重要 UX 缺陷。

### 14.8 临界值处理

必须定义边界值处理规则。

例如：

- 是否包含上界。
- 是否包含下界。
- 四舍五入在阈值判断前还是之后。
- 浮点精度误差如何处理。

建议阈值判定使用未舍入的内部数值，展示值单独格式化。

### 14.9 Hard Gate 优先级

Hard Gate 的判定优先于普通等级映射。

即使 Overall Score 达到高等级，也不能覆盖触发的必要质量门禁。

### 14.10 动态阈值

动态阈值必须具备：

- 明确的输入数据。
- 计算方法。
- 更新周期。
- 版本号。
- 审批流程。
- 历史回溯能力。

不允许阈值随样本变化而静默改变。

---

## 15. Calibration Validation 校准验证

### 15.1 校准与验证分离

用于拟合校准参数的数据，不能同时被当作独立验证证据。

对于需要基于数据拟合的模型，应尽可能区分：

- Calibration Dataset。
- Validation Dataset。
- Holdout Dataset。

样本有限时，可以选择适合的交叉验证方案，但必须披露其限制。

### 15.2 验证内容

至少包括：

1. Mapping Validity。
2. Score Distribution。
3. Anchor Consistency。
4. Expert Agreement。
5. Weight Stability。
6. Threshold Performance。
7. Benchmark Validity。
8. Context Compatibility。
9. Reproducibility。
10. Out-of-Sample Performance。

### 15.3 映射验证

验证评分映射是否：

- 单调方向正确。
- 边界合理。
- 不产生意外跳跃。
- 不产生无依据的饱和。
- 与锚点语义一致。
- 在有效范围内可解释。

### 15.4 外部一致性验证

在具备独立外部参照的情况下，可以比较：

- Metric Score 与专家整体判断。
- Dimension Score 与专家维度判断。
- Overall Score 与独立质量审查结果。

外部参照本身也必须经过有效性审查。

### 15.5 不可盲目追求相关性

评分与专家判断的相关性高，不自动意味着模型正确。

如果专家使用的评分标准本身不合理，模型可能只是在复制已有偏差。

必须同时检查：

- 理论依据。
- 专家标准。
- 样本质量。
- 测量有效性。
- 评分解释。

### 15.6 验证报告

每个正式 Calibration Profile 必须有验证报告：

- Validation Scope。
- Dataset References。
- Validation Methods。
- Results。
- Limitations。
- Known Risks。
- Approval Decision。

---

## 16. Calibration Method 校准方法分类

### 16.1 校准方法

UXQ 应显式记录采用的校准方式：

```typescript
type CalibrationMethod =
  'RULE_BASED' | 'EXPERT_CALIBRATED' | 'REFERENCE_BASED' | 'EMPIRICALLY_CALIBRATED' | 'HYBRID';
```

### 16.2 RULE_BASED

基于明确规则和锚点执行校准。

适用于：

- 明确业务阈值。
- 确定性技术测量。
- 明确的评分标准。

### 16.3 EXPERT_CALIBRATED

由经过校准的专家根据明确 Rubric 建立评分标准。

必须记录：

- 专家角色。
- 评价方法。
- 样本案例。
- 评分分歧处理。
- 验证结果。

### 16.4 REFERENCE_BASED

基于参考样本、外部基准或历史数据建立比较依据。

必须说明参考数据集的代表性和适用边界。

### 16.5 EMPIRICALLY_CALIBRATED

通过数据分析建立或调整评分映射、权重或阈值。

必须记录：

- 数据集。
- 变量。
- 参数估计方法。
- 假设。
- 模型验证。
- Holdout 结果。
- 模型限制。

### 16.6 HYBRID

结合专家知识、明确规则和统计数据。

必须明确各部分的作用，避免形成无法解释的黑箱。

### 16.7 方法选择原则

不要求所有 Metric 都进行复杂的统计校准。

对于简单、确定性、具有明确物理或业务锚点的指标，规则校准可能已经足够。

校准复杂度应与指标的风险、用途和不确定性相匹配。

---

## 17. Calibration Profile 数据模型

### 17.1 核心模型

建议采用：

```typescript
interface CalibrationProfile {
  calibrationId: string;

  calibrationVersion: string;

  name: string;

  targetType: 'METRIC' | 'DIMENSION' | 'OVERALL' | 'EXPERT_RUBRIC' | 'THRESHOLD';

  targetId: string;

  targetVersion: string;

  method:
    'RULE_BASED' | 'EXPERT_CALIBRATED' | 'REFERENCE_BASED' | 'EMPIRICALLY_CALIBRATED' | 'HYBRID';

  scope: {
    type: string;
    identifier?: string;
  };

  scoreScaleId: string;

  anchorReferences: string[];

  referenceDatasetReferences: string[];

  benchmarkReferences: string[];

  mappingDefinition?: string;

  weightSetReference?: string;

  thresholdSetReference?: string;

  validationReportReferences: string[];

  effectiveFrom: string;

  effectiveUntil?: string;

  status:
    'DRAFT' | 'UNDER_VALIDATION' | 'APPROVED' | 'ACTIVE' | 'SUSPENDED' | 'SUPERSEDED' | 'RETIRED';

  createdAt: string;

  approvedAt?: string;

  approvedBy?: string;
}
```

### 17.2 数据模型分离

建议进一步分离：

- CalibrationProfile。
- CalibrationAnchor。
- CalibrationDatasetReference。
- CalibrationValidationReport。
- WeightSet。
- ThresholdSet。
- BenchmarkDefinition。
- ScoreInterpretationDefinition。

不要把所有配置和分析结果都塞入同一个 JSON 字段。

### 17.3 不可变性

已激活的 Calibration Profile 必须不可变。

任何重要修改都必须创建新版本。

### 17.4 生效时间

Calibration Profile 必须支持生效时间。

历史评价应当能够确定当时使用的校准配置。

### 17.5 校准依赖

校准必须声明依赖：

- Metric Definition Version。
- Scoring Definition Version。
- Dimension Catalog Version。
- ScoringPolicy Version。
- Reference Dataset Version。
- Measurement Protocol Version。

依赖发生变化时，触发影响分析。

---

## 18. Score Result 校准结果模型

### 18.1 结果结构

建议定义：

```typescript
interface CalibratedScoreResult {
  scoreResultId: string;

  evaluationId: string;

  targetType: 'METRIC' | 'DIMENSION' | 'OVERALL';

  targetId: string;

  rawScore: number;

  calibratedScore?: number;

  scoreScaleId: string;

  calibrationProfileId: string;

  calibrationVersion: string;

  scoreInterpretationId?: string;

  benchmarkReference?: string;

  coverage?: number;

  measurementValidityStatus?: string;

  contributionReferences: string[];

  calculatedAt: string;

  resultVersion: string;
}
```

### 18.2 原始结果保留

校准结果不能覆盖原始 Metric Score 或原始聚合分数。

### 18.3 解释数据

Score Result 可以关联：

- Score Band。
- Benchmark Group。
- Percentile。
- Quality Gate。
- Confidence Description。

这些结果必须与主评分值区分。

### 18.4 不确定性与置信度

不确定性、Measurement Validity 和 Diagnostic Confidence 应分别管理。

不能简单地把它们压缩成一个所谓的“评分可信度分数”。

### 18.5 校准追溯

每个 CalibratedScoreResult 必须能够追溯：

- 原始 Measurement Result。
- Scoring Definition。
- Calibration Profile。
- Reference Dataset。
- Weight Set。
- Threshold Set。
- 计算版本。

---

## 19. 评分校准版本治理

### 19.1 版本原则

校准参数变化可能改变分数解释，即使原始测量数据没有变化。

因此必须严格版本化。

### 19.2 应升级版本的变更

包括：

- 评分锚点变化。
- 映射函数变化。
- 评分方向变化。
- 权重变化。
- 参考数据集变化。
- 基准组定义变化。
- 等级阈值变化。
- 专家 Rubric 变化。
- 统计模型参数变化。
- 校准方法变化。

### 19.3 版本兼容性

以下三个对象必须分别版本化：

- Measurement Definition。
- Scoring Definition。
- Calibration Profile。

它们不能共享一个不透明的总版本号。

### 19.4 历史结果解释

历史 Score Result 应当保留当时的版本引用。

不能默认使用最新校准规则重新解释历史结果。

### 19.5 历史重算

需要重新计算历史评价时，必须明确：

- 使用原始校准版本重算。
- 使用新校准版本重新评分。
- 保留旧结果与新结果之间的关联。
- 记录重算原因。
- 生成新的结果版本。

### 19.6 双版本比较

可以同时展示：

- Historical Calibration Score。
- Current Calibration Recalculated Score。

必须显式标明两者使用的模型版本不同。

不能把两者混在同一趋势线中而不说明。

---

## 20. Calibration Drift 校准漂移治理

### 20.1 定义

Calibration Drift 是校准模型所依赖的测量分布、样本条件、业务语义或外部关系发生变化，导致原有评分解释不再可靠的现象。

### 20.2 漂移类型

应关注：

- Input Distribution Drift。
- Population Drift。
- Context Drift。
- Measurement Method Drift。
- Rater Drift。
- Benchmark Drift。
- Construct Drift。
- Scoring Behavior Drift。

### 20.3 漂移监控

对长期运行的评价模型，应监控：

- 指标分布变化。
- 维度分数分布。
- 总分分布。
- 等级占比。
- 缺失率。
- 样本构成。
- 专家评分一致性。
- 基准偏差。

### 20.4 漂移判定

不能仅凭一个统计分布指标就自动判定模型失效。

必须结合：

- 变化幅度。
- 样本规模。
- 时间跨度。
- 业务变化。
- 测量条件变化。
- 实际产品变化。

### 20.5 处理流程

```text
Drift Signal
     |
     v
Impact Analysis
     |
     v
Calibration Review
     |
     +------ No Material Impact
     |             |
     |             v
     |         Record Review
     |
     +------ Material Impact
                   |
                   v
             New Calibration
                   |
                   v
               Validation
                   |
                   v
                Approval
                   |
                   v
                Activation
```

### 20.6 监控与自动更新分离

检测到漂移并不意味着可以自动修改正式评分权重、锚点或阈值。

自动监控可以产生 Review Trigger。

正式校准变更必须经过相应审批。

---

## 21. 校准治理流程

### 21.1 生命周期

```text
DRAFT
  |
  v
UNDER_VALIDATION
  |
  v
APPROVED
  |
  v
ACTIVE
  |
  +------> SUSPENDED
  |
  v
SUPERSEDED
  |
  v
RETIRED
```

### 21.2 DRAFT

校准方案初步建立。

尚不能用于正式评分。

### 21.3 UNDER_VALIDATION

正在验证：

- 映射函数。
- 锚点。
- 权重。
- 参考数据。
- 阈值。
- 评价一致性。

### 21.4 APPROVED

已经完成校准验证，并由授权角色批准。

### 21.5 ACTIVE

正式生效。

### 21.6 SUSPENDED

存在重大问题，暂时停止使用。

例如：

- 发现严重系统偏差。
- 参考数据无效。
- 校准依赖发生破坏性变化。
- 评分结果出现无法解释的异常。

### 21.7 SUPERSEDED

已经由新版本替代。

历史记录继续保留。

### 21.8 RETIRED

正式停止使用。

### 21.9 审批要求

重要校准变更必须具有：

- Change Request。
- Impact Analysis。
- Validation Report。
- Approval Record。
- Effective Date。
- Rollback Plan。

不得由评分算法执行者在没有审查的情况下独立修改正式校准规则。

---

## 22. 校准测试规范

### 22.1 Mapping Tests

必须覆盖：

- 最低锚点。
- 最高锚点。
- 中间锚点。
- 边界输入。
- 越界输入。
- 单调性。
- 非线性映射。
- 分段映射。
- 缺失值。
- 非法输入。

### 22.2 Scale Tests

必须验证：

- 所有正式分数均在 0–100 范围内。
- 数值范围不代表百分比质量。
- 评分方向与定义一致。
- 评分锚点解释明确。
- 标准化结果不覆盖原始测量值。

### 22.3 Dimension Tests

必须验证：

- Metric Weight 计算正确。
- 无效指标不能绕过准入规则。
- 重复 Metric 不重复贡献。
- 子维度与父维度不重复聚合。
- 覆盖率规则保持有效。

### 22.4 Overall Tests

必须验证：

- 仅聚合一级维度。
- 权重符合正式配置。
- Hard Gate 不会被平均分抵消。
- 必要维度缺失时正确阻断。
- 所有贡献可追溯。

### 22.5 Weight Sensitivity Tests

必须验证：

- 权重扰动能够触发重新计算。
- 归一化过程符合定义。
- 分数变化记录正确。
- 排名变化可以追溯。
- 超出合理范围的权重配置会被拒绝。

### 22.6 Expert Calibration Tests

必须验证：

- Rubric 等级完整。
- 评价依据明确。
- 一致性计算方式适用。
- 分歧可以审查。
- Adjudication 有记录。
- 评价版本可追溯。

### 22.7 Reference Dataset Tests

必须验证：

- 数据集身份唯一。
- 版本不可覆盖。
- 数据来源完整。
- 样本范围明确。
- 测量协议兼容。
- 统计分析输入有效。

### 22.8 Threshold Tests

必须验证：

- 区间不存在意外重叠。
- 边界完整。
- 判定使用正确精度。
- Hard Gate 优先。
- 阈值变更触发版本升级。

### 22.9 Drift Tests

必须验证：

- 分布变化能够被发现。
- 漂移分析具有上下文。
- 监控不会自动篡改正式评分模型。
- 漂移事件具备审计记录。
- 校准恢复具有版本依据。

### 22.10 Golden Calibration Tests

应建立 Golden Calibration Dataset。

为关键指标建立固定测试向量，确保不同代码版本、依赖版本和运行环境下的评分结果符合预期。

任何未解释的结果变化都必须阻断相应发布或触发审查。

---

## 23. 报告与 Inspector 要求

### 23.1 Calibration Report

正式校准报告至少展示：

- Calibration ID。
- Calibration Version。
- Calibration Method。
- Target Scope。
- Reference Dataset。
- Anchor Definitions。
- Validation Results。
- Weight Sensitivity。
- Threshold Analysis。
- Known Limitations。
- Approval Status。

### 23.2 Score Breakdown

每个评价结果应能够展开查看：

```text
Overall Score
    |
    +-- Dimension Score
    |       |
    |       +-- Metric Score
    |               |
    |               +-- Raw Measurement
    |               +-- Scoring Mapping
    |               +-- Calibration Anchor
    |               +-- Measurement Evidence
    |
    +-- Dimension Weight
    |
    +-- Calibration Profile
    |
    +-- Quality Gate
```

### 23.3 Score Interpretation

报告应说明：

- 分数对应的等级。
- 等级阈值来源。
- 当前参考范围。
- 评分模型版本。
- 适用情境。
- 比较限制。

### 23.4 版本提示

当两个评价结果使用不同 Calibration Profile 时，必须显示版本差异。

### 23.5 Benchmark 展示

Benchmark 报告应区分：

- 绝对分数。
- 相对排名。
- 参考样本分布。
- 样本数量。
- 数据集版本。
- 适用限制。

### 23.6 敏感性分析展示

应当展示：

- 基线权重。
- 替代权重场景。
- 分数变化。
- 排名变化。
- 关键影响因素。
- 结论稳定性。

### 23.7 校准透明度

用户必须能够理解：

分数来自什么规则、什么数据、什么权重和什么版本。

不允许只显示一个没有来源的 Overall Score。

---

## 24. 与其他领域模块的集成

### 24.1 Dimension Catalog

Calibration Profile 必须引用正式 Dimension ID 和目录版本。

### 24.2 Metric Catalog

Metric Calibration 必须引用正式 Metric Definition Version。

### 24.3 Measurement

Calibration 不能改变 Measurement Result 的原始事实。

### 24.4 Scoring

Scoring 执行已批准的评分定义。

Calibration 提供经过批准的锚点、映射参数和相关配置。

两者可以由同一评分执行器实现，但领域职责必须区分。

### 24.5 Evidence

所有校准依据、样本来源和验证结果都应接入 Evidence Provenance。

### 24.6 Diagnostic

评分异常可以触发诊断审查。

但低分不自动等同于 Finding。

### 24.7 Regression

同一评价对象的历史比较必须明确 Calibration Version。

版本变化时，应执行新旧评分映射兼容性分析。

### 24.8 Reporting

报告必须保留校准模型的来源、版本和解释限制。

### 24.9 Agent Skill

Agent 可以：

- 分析评分分布。
- 识别潜在权重问题。
- 生成敏感性分析方案。
- 比较不同校准版本。
- 发现可能的模型漂移。
- 生成校准审查报告。

Agent 不得：

- 未经批准修改正式权重。
- 未经验证发布新阈值。
- 伪造参考数据。
- 自动将试验性模型提升为 ACTIVE。
- 覆盖历史评分结果。

---

## 25. 实施分阶段计划

### Phase 1：评分映射治理

交付：

- Score Scale Definition。
- Score Anchor。
- Metric Calibration。
- Score Mapping Function。
- Mapping Validation。
- Calibration Profile。

完成标准：

所有正式 Metric Score 都可以追溯其原始输入、评分公式和锚点。

### Phase 2：维度与总体评分校准

交付：

- Dimension Calibration。
- Overall Calibration。
- Weight Set。
- Weight Sensitivity Analysis。
- Score Contribution Analysis。
- Hard Gate Integration。

完成标准：

所有 Dimension Score 和 Overall Score 都具有明确权重来源和校准依据。

### Phase 3：专家评分与基准数据

交付：

- Expert Rating Rubric。
- Calibration Sample。
- Anchor Examples。
- Inter-Rater Agreement。
- Reference Dataset。
- Benchmark Group。

完成标准：

专家评价尺度可以通过标准案例和一致性分析进行审查。

### Phase 4：阈值与分布治理

交付：

- Threshold Calibration。
- Score Distribution Analysis。
- Score Interpretation。
- Benchmark Reporting。
- Golden Calibration Dataset。

完成标准：

评分等级和比较结果有明确依据，能够发现尺度失真和异常分布。

### Phase 5：长期校准治理

交付：

- Calibration Versioning。
- Calibration Lifecycle。
- Calibration Drift Monitoring。
- Historical Score Compatibility。
- Calibration Governance Workflow。

完成标准：

校准模型可以持续演进，历史结果不会因新版本发布而失去解释依据。

---

## 26. 实施优先级建议

### P0：必须优先完成

1. Metric Score Mapping 与锚点定义。
2. Metric、Dimension、Overall 的评分职责分离。
3. Calibration Profile 版本化。
4. Score Result 计算血缘。
5. Hard Gate 保护。
6. Golden Calibration Tests。

### P1：正式评价能力

1. Dimension Weight 校准。
2. Overall Weight 校准。
3. Score Distribution Analysis。
4. Threshold Calibration。
5. Expert Rating Rubric。
6. Weight Sensitivity Analysis。

### P2：基准与长期治理

1. Reference Dataset。
2. Benchmark Group。
3. Inter-Rater Agreement。
4. Calibration Drift。
5. Historical Score Compatibility。
6. Calibration Dashboard。

### 26.1 实施边界

不应一开始就构建复杂的机器学习评分模型。

建议先建立：

- 明确的测量定义。
- 可解释的评分函数。
- 可信的评分锚点。
- 正确的权重规则。
- 可追溯的校准过程。

在数据量和验证依据不足时，规则型校准通常比复杂统计模型更容易审查和维护。

---

## 27. 参考标准与方法

本规范建议参考以下方法和规范体系：

1. **Measurement Theory**：测量尺度、信度、效度、误差和解释边界。
2. **ISO 9241-11**：在特定用户、目标和使用情境下理解可用性。
3. **ISO/IEC 25010**：软件产品质量模型及其质量特征。
4. **ISO/IEC 25022**：系统与软件产品质量测量中的使用质量测量方法。
5. **Inter-Rater Reliability Methods**：用于评价多个评价者之间的一致性。
6. **Statistical Calibration Methods**：用于分析参考数据、评分映射和模型稳定性。
7. **Sensitivity Analysis**：用于分析模型参数变化对决策结果的影响。

这些方法用于建立 UXQ 的评分校准机制。

具体采用何种统计方法，必须结合数据类型、研究设计和业务目标确定。

不能仅以某个统计指标达到预设数值，就宣称评分模型已经全面有效。

---

## 28. 最终验收标准

| 编号   | 验收项                   | 验收要求                     |
| ------ | ------------------------ | ---------------------------- |
| CAL-01 | Score Scale              | 评分尺度定义完整             |
| CAL-02 | Score Anchor             | 正式指标具有合理锚点         |
| CAL-03 | Metric Calibration       | 指标映射方法可解释           |
| CAL-04 | Mapping Validation       | 映射函数通过边界与单调性验证 |
| CAL-05 | Dimension Calibration    | 维度权重有明确依据           |
| CAL-06 | Overall Calibration      | 总分聚合与解释经过审查       |
| CAL-07 | Hard Gate                | 关键门禁不被平均分覆盖       |
| CAL-08 | Expert Calibration       | 专家评分具有一致性治理       |
| CAL-09 | Reference Dataset        | 参考数据集来源和范围明确     |
| CAL-10 | Benchmark                | 比较基准适用范围明确         |
| CAL-11 | Distribution Analysis    | 能够识别评分分布异常         |
| CAL-12 | Sensitivity Analysis     | 能够分析权重影响             |
| CAL-13 | Threshold Calibration    | 阈值来源和判定逻辑明确       |
| CAL-14 | Validation               | 校准具有独立验证证据         |
| CAL-15 | Versioning               | 校准参数独立版本化           |
| CAL-16 | Drift Monitoring         | 能够识别潜在漂移             |
| CAL-17 | Historical Compatibility | 历史结果保持可追溯           |
| CAL-18 | Evidence Integration     | 校准依据可追溯到证据         |
| CAL-19 | Reporting                | 评分解释和比较限制可见       |
| CAL-20 | Golden Tests             | 评分结果具备自动化回归验证   |

所有验收项必须通过实际校准数据、测试结果和治理记录证明，不能仅以代码中存在相应类或接口作为通过依据。

---

## 29. 最终规范要求

UXQ 必须遵守以下评分校准要求：

1. 测量、评分和校准必须在领域职责上分离。
2. 统一的 0–100 数值范围不代表统一的质量含义。
3. 每个正式 Metric 必须具有明确的评分映射依据。
4. 正式映射必须具有可解释的锚点。
5. 原始测量结果必须保持不变。
6. 原始分数和校准结果必须能够分别查询。
7. Dimension Weight 必须具有明确依据。
8. Overall Weight 必须具有明确依据。
9. 高相关指标必须接受重复信息分析。
10. Overall Score 不得抵消 Hard Gate。
11. 专家评分必须建立标准 Rubric。
12. 专家评分分歧必须可以审查。
13. 参考数据集必须具有明确范围和来源。
14. Benchmark 必须满足基本可比条件。
15. 相对排名不得替代绝对质量评价。
16. 分数分布不要求强制符合正态分布。
17. 权重必须接受敏感性分析。
18. 阈值必须具有明确业务或实证依据。
19. 校准模型必须经过验证。
20. 校准参数变化必须独立版本化。
21. 校准模型漂移不得自动改变正式评分配置。
22. 历史评分必须保留原有校准版本。
23. 校准结果必须具有完整的数据和证据血缘。
24. AI 可以辅助校准分析，但不能越权修改正式评分模型。
25. 所有正式评分结果必须能够解释其评分来源、权重、锚点和适用范围。

### 最终目标

建立一套具有统一评分表达、可解释评分锚点、合理权重体系、专家一致性治理、基准数据管理和版本化演进能力的 UX Score Calibration Framework。

使 UXQ 能够科学回答：

- 80 分究竟代表什么？
- 不同 Metric 的分数如何具有合理的解释？
- 维度权重是否真实反映评价目标？
- 总分是否存在不合理的补偿效应？
- 专家评分是否具有足够的一致性？
- 当前 Benchmark 是否具有代表性？
- 评分区间是否具有足够的区分能力？
- 权重轻微变化是否会改变评价结论？
- 评价等级阈值是否具有业务依据？
- 不同版本的评分是否仍然可以比较？

**最终目标：让 UXQ 的评分体系不仅能够正确计算分数，还能够解释分数、验证分数、校准分数，并在模型持续演进的过程中保持评价尺度的可信度和可追溯性。**

---

**文档结束**
