# UXQ-IMP-01-04：评分聚合与重复计分防护规范

**文档编号**：UXQ-IMP-01-04  
**文档名称**：评分聚合与重复计分防护规范  
**英文名称**：Scoring Aggregation and Duplicate Contribution Prevention Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：核心领域规范 / 评分算法规范 / 数据完整性规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范
- UXQ-IMP-01-03：缺失数据处理与评分完整性规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 采用分层评分模型，将原始测量结果转换成指标评分，再聚合成维度评分和总体评分。

理论上的数据关系为：

```text
Measurement Results
        |
        v
    Metric Scores
        |
        v
   Dimension Scores
        |
        v
    Overall Score
```

但在实际工程实现中，评分对象之间可能存在复杂关联。

例如：

- 一个 Metric 可以关联多个评价维度。
- 一个 Dimension 可以包含多个 Subdimension。
- 一个 Measurement Result 可以被多个指标引用。
- 一个 MetricScore 可能因任务重试产生多个版本。
- 同一次评分可能被重复触发。
- 重新计算可能产生重复 ScoreResult。
- 同一个 DimensionScore 可能被多个聚合节点引用。
- 父维度和子维度可能同时参与 Overall Score。

如果没有明确的聚合身份、贡献关系和唯一性约束，就可能出现：

1. 同一个指标重复计分。
2. 同一个 ScoreResult 被重复聚合。
3. 父维度和子维度重复贡献。
4. 多维度指标产生重复贡献。
5. 同一个评分任务被重复执行而产生多个互相冲突的结果。
6. 重试导致历史评分被覆盖。
7. 评分关联 ID 不一致，导致重复计分检测失效。
8. 报告中的分数无法还原真实贡献路径。

因此，需要建立统一的 Scoring Aggregation 与 Duplicate Contribution Prevention 机制。

### 1.2 规范目标

本规范定义：

1. 评分对象的层次关系。
2. 评分对象的唯一身份。
3. MetricScore 的唯一评分贡献。
4. Metric 与 Dimension 的绑定约束。
5. 多维度指标处理规则。
6. 父子维度聚合规则。
7. Overall Score 聚合规则。
8. 重复计分检测机制。
9. 聚合幂等性。
10. 评分数据血缘。
11. 聚合异常处理。
12. 测试与验收标准。

### 1.3 核心目标

保证 UXQ 的每一份正式评分结果：

- 来源明确。
- 身份唯一。
- 贡献关系明确。
- 不存在重复计分。
- 不存在层级重复贡献。
- 可以重建计算路径。
- 可以识别重复执行。
- 可以验证聚合完整性。

### 1.4 适用范围

适用于：

- Scoring。
- Metrics。
- Measurement。
- Dimension Catalog。
- Evidence。
- Execution。
- Diagnostic。
- Regression。
- Reporting。
- Contracts。
- Persistence。

---

## 2. 评分聚合基本原则

### 2.1 单一贡献原则

同一个 MetricScore 在同一次正式聚合中只能产生一次有效贡献。

不得通过多个引用路径重复使用同一个评分结果。

### 2.2 评分层级分离原则

不同类型的评分对象必须保持独立：

- MetricScore。
- SubdimensionScore。
- DimensionScore。
- OverallScore。

不同层级之间不得直接混合计算。

### 2.3 父子聚合唯一原则

一个父维度只能聚合其直接子维度的评分结果。

不能同时直接聚合孙级维度和中间子维度。

对于本系列当前规定的两级维度模型：

- 一级维度包含二级维度时，一级维度通过二级维度聚合。
- 一级维度没有二级维度时，可以直接聚合 MetricScore。
- 同一个一级维度不得同时通过两种方式重复计入相同指标贡献。

### 2.4 唯一评分归属原则

每个正式参与评分的 Metric 必须具有唯一的主要评分归属。

允许一个指标关联多个评价维度，但只能在一个主要评分维度中产生正式评分贡献。

### 2.5 数据血缘完整原则

每个聚合结果必须保留其全部直接输入及其版本信息。

不得只保留最终分数而丢失计算来源。

### 2.6 幂等执行原则

同一输入、同一策略和同一算法版本重复执行，不得产生重复的评分贡献。

### 2.7 原始数据不可重复计分原则

同一原始测量数据被多个指标引用时，必须分析这些指标之间的独立性。

不能仅因为产生了多个不同 Metric ID，就默认它们代表完全独立的评价贡献。

### 2.8 失败显式原则

发现重复计分、层级错误、引用冲突或聚合循环时，必须生成明确错误。

禁止通过忽略重复项的方式静默修正评分。

---

## 3. 评分对象体系

### 3.1 评分对象定义

| 对象              | 说明           | 主要输入                         |
| ----------------- | -------------- | -------------------------------- |
| MeasurementResult | 原始测量结果   | 测量活动                         |
| MetricScore       | 指标标准化评分 | MeasurementResult                |
| SubdimensionScore | 二级维度评分   | MetricScore                      |
| DimensionScore    | 一级维度评分   | MetricScore 或 SubdimensionScore |
| OverallScore      | 总体评分       | 一级 DimensionScore              |

### 3.2 对象关系

```mermaid
flowchart TD
    A[Measurement Results] --> B[Metric Scoring]
    B --> C[Metric Scores]
    C --> D[Subdimension Aggregation]
    D --> E[Subdimension Scores]
    E --> F[Root Dimension Aggregation]
    F --> G[Dimension Scores]
    G --> H[Overall Aggregation]
    H --> I[Overall Score]
```

当一级维度不包含二级维度时：

```text
Measurement Results
        |
        v
    Metric Scores
        |
        v
    Dimension Score
        |
        v
    Overall Score
```

### 3.3 对象不可混用

以下操作禁止：

- 用 MetricResult ID 代替 MetricScore ID。
- 用 Metric ID 代替 MetricScore ID。
- 用 Dimension ID 代替 DimensionScore ID。
- 将多个 MeasurementResult 直接当成 DimensionScore 聚合输入。
- 将父维度 ID 和子维度 ID 当成同一层级对象处理。
- 将报告展示 ID 当成评分计算 ID。

每个评分对象必须使用类型明确的唯一标识。

---

## 4. 评分唯一性体系

### 4.1 唯一性目标

必须解决三个不同层面的唯一性问题：

1. 业务对象唯一性。
2. 评分结果唯一性。
3. 聚合贡献唯一性。

三者不能通过一个简单的 ID 去重机制替代。

### 4.2 MetricScore Identity

一次指标评分必须具有明确的身份。

建议采用以下唯一性组成：

```text
MetricScore Identity
  evaluationId
  metricId
  metricDefinitionVersion
  scoringDefinitionVersion
  evaluationScopeId
  measurementPopulationId
  scoringExecutionId
```

其中：

- evaluationId：评价活动。
- metricId：指标定义。
- metricDefinitionVersion：指标定义版本。
- scoringDefinitionVersion：评分算法定义版本。
- evaluationScopeId：评价范围。
- measurementPopulationId：测量样本或群体范围。
- scoringExecutionId：具体评分执行。

具体字段应根据现有模型选择，不要求所有场景都具有独立 populationId。

### 4.3 重复结果判定

同一评分执行中，如果存在两个 MetricScore：

- 指向相同 Metric。
- 使用相同评价范围。
- 使用相同评分定义版本。
- 使用相同测量输入集合。
- 却产生不同有效评分结果。

必须将其视为冲突，而不能任意选择一个结果。

### 4.4 ID 与业务身份分离

MetricScore ID 用于标识某个结果对象。

MetricScore Identity 用于识别两个结果是否代表同一项业务评分。

两个不同 ID 不代表两个独立的评分贡献。

### 4.5 不可变性

已完成评分的 MetricScore 必须不可原地修改。

如果重新测量或重新计算：

- 创建新评分执行。
- 生成新的结果对象。
- 保留原始结果。
- 通过版本或替代关系建立关联。

不得静默覆盖历史分数。

---

## 5. MetricScore 唯一贡献模型

### 5.1 定义

MetricScore 是某个 Metric 在特定评价范围和评分策略下形成的标准化评分结果。

MetricScore 只能通过正式的 Scoring Contribution 被纳入上层聚合。

### 5.2 ScoringContribution

建议建立独立的评分贡献对象。

```typescript
interface ScoringContribution {
  contributionId: string;

  sourceScoreId: string;

  sourceScoreType: 'METRIC_SCORE' | 'SUBDIMENSION_SCORE' | 'DIMENSION_SCORE';

  targetDimensionId?: string;

  targetAggregationId: string;

  inputWeight: number;

  normalizedWeight?: number;

  contributionValue: number;

  sourceVersion: string;

  status: 'VALID' | 'EXCLUDED' | 'REJECTED';
}
```

### 5.3 贡献唯一性

同一个来源评分结果，在相同评分执行和聚合层级内不得被重复计入。

建议使用唯一约束：

```text
UNIQUE(
  scoringExecutionId,
  targetAggregationId,
  sourceScoreType,
  sourceScoreId
)
```

该约束防止同一个评分结果通过多条数据记录重复进入同一聚合。

### 5.4 贡献数据保留

每个聚合结果必须记录：

- 来源评分 ID。
- 来源评分类型。
- 目标聚合 ID。
- 原始权重。
- 归一化权重。
- 贡献分值。
- 计算版本。
- 有效状态。

### 5.5 贡献验证

正式聚合前必须验证：

1. Source Score 存在。
2. Source Score 状态有效。
3. Source Score 类型符合当前聚合层级。
4. Target Aggregation 存在。
5. Source 与 Target 之间存在合法关系。
6. 不存在重复贡献。
7. 权重有效。
8. 评分范围有效。
9. 版本兼容。

---

## 6. Metric 与 Dimension 绑定治理

### 6.1 唯一主要归属

依据 UXQ-IMP-01-01，每个 Metric 必须定义唯一的主要评分归属。

```typescript
interface MetricScoringBinding {
  metricId: string;

  scoringDimensionId: string;

  relatedDimensionIds: string[];

  bindingStatus: 'ACTIVE' | 'DEPRECATED';
}
```

### 6.2 主要维度

`scoringDimensionId` 是唯一的正式评分归属。

MetricScore 只能进入该维度的评分贡献集合。

### 6.3 关联维度

`relatedDimensionIds` 用于：

- 评价结果解释。
- 问题分析。
- 维度关联展示。
- Diagnostic 分类。
- 跨维度分析。

关联维度本身不产生评分贡献。

### 6.4 重复绑定

同一个 Metric 不得在同一个 Metric Definition Version 下绑定多个主要评分维度。

发现冲突时：

- 阻止评分。
- 生成 DUPLICATE_PRIMARY_BINDING。
- 提供冲突 Metric ID。
- 提供所有相关 Dimension ID。
- 要求修复目录或绑定配置。

### 6.5 关联维度重复

当某个相关维度已经等于主要评分维度时，应拒绝重复关系。

相关维度也必须在 Dimension Catalog 中有效。

---

## 7. 多维度指标处理

### 7.1 问题定义

某些 UX 指标可能同时反映多个评价领域。

例如：

某个任务完成情况可能同时与：

- D01：任务有效性。
- D02：操作效率。
- D03：可理解性与认知支持。

存在关联。

但同一个指标的完整分值不能因此在三个维度中重复计入。

### 7.2 默认策略

默认采用：

`PRIMARY_ONLY`

即：

- 一个 Metric 一个主要评分维度。
- 一个 MetricScore 一个正式评分归属。
- 其他维度仅建立关联关系。

### 7.3 指标拆分

如果一个综合指标确实包含多个相互独立的评价构念，应当拆分成多个有明确定义的指标。

例如：

```text
Task Performance
      |
      +-- Task Completion Success
      |         |
      |         +-- D01
      |
      +-- Task Completion Time
      |         |
      |         +-- D02
      |
      +-- Task Instruction Clarity
                |
                +-- D03
```

实际是否采用这种拆分，必须根据指标定义和测量有效性确定。

不能为了评分归属而制造没有独立测量意义的指标。

### 7.4 贡献分配机制

未来如果确实存在无法拆分的跨维度指标，可以考虑建立独立的 Multi-Dimensional Contribution Policy。

该机制必须定义：

- 唯一原始 MetricScore。
- 独立贡献分量。
- 贡献比例。
- 贡献目标维度。
- 各目标维度的贡献总权重。
- 贡献计算方法。
- 跨维度重复影响检查。

所有分配比例必须满足：

\[
\sum_{d=1}^{n}\alpha_d=1
\]

其中：

- \(\alpha_d\) 为向目标维度分配的比例。

但必须注意：

比例总和为 1 只能保证形式上的贡献守恒，并不能证明各维度构念之间没有重复。

因此，还必须进行语义审查和测量有效性审查。

### 7.5 当前版本约束

UXQ 当前版本不默认支持一个完整 MetricScore 向多个 Dimension 进行评分扇出。

优先使用指标拆分和 PRIMARY_ONLY。

---

## 8. 子维度聚合规则

### 8.1 基本要求

Dimension Catalog 当前只支持：

- Root Dimension。
- Subdimension。

本规范按照两级模型定义聚合规则。

### 8.2 叶子维度

没有子维度的一级维度属于评分叶子节点。

其评分来源为 MetricScore。

\[
D_d=
\frac{
\sum_{i\in M_d}w_iS_i
}{
\sum_{i\in M_d}w_i
}
\]

其中：

- \(M_d\) 是归属于该一级维度的有效指标集合。

### 8.3 有子维度的一级维度

如果某个一级维度包含二级维度：

- 指标绑定到二级维度。
- 二级维度通过 MetricScore 聚合。
- 一级维度通过二级维度聚合。

计算形式：

\[
S_{sub,j}
=

\frac{
\sum_{i\in M_j}w_iS_i
}{
\sum_{i\in M_j}w_i
}
\]

一级维度：

\[
S_{root}
=

\frac{
\sum_{j\in C(root)}W_jS_{sub,j}
}{
\sum_{j\in C(root)}W_j
}
\]

其中：

- \(C(root)\)：一级维度的直接子维度。
- \(W_j\)：子维度权重。

### 8.4 禁止混合聚合

当一级维度包含二级维度时，默认禁止：

- 一级维度直接聚合全部 MetricScore。
- 一级维度再聚合子维度分数。

否则相同的指标可能在两个不同路径重复贡献。

### 8.5 直接指标例外

如果业务确实需要某个一级维度同时包含直接指标和子维度，需要先建立独立的虚拟分类节点，或者将直接指标组织成一个明确的二级维度。

不得通过隐式的双路径聚合解决。

### 8.6 子维度权重

每个子维度必须在所属父维度下配置权重。

权重归一化范围仅限同一父维度的直接子节点。

不同父维度之间的子维度权重没有直接可比性。

---

## 9. Overall Score 聚合规则

### 9.1 总体评分输入

Overall Score 只能接收：

**正式一级 DimensionScore。**

不能接收：

- MetricScore。
- SubdimensionScore。
- MeasurementResult。
- Finding Score。
- Diagnostic Confidence。
- Evidence Quality Score。

### 9.2 一级维度唯一性

同一个 Dimension ID 在同一次总体评分中只能产生一个有效 DimensionScore。

如果存在多个候选结果，必须根据评分执行、维度版本和策略版本确定唯一有效结果。

### 9.3 父子维度重复检测

假设 D01 下存在两个子维度：

- D01.S01。
- D01.S02。

以下聚合结构非法：

```text
Overall Score
    |
    +-- D01
    |    |
    |    +-- D01.S01
    |    +-- D01.S02
    |
    +-- D01.S01
```

原因：

D01 已经包含两个子维度的评分，再将 D01.S01 直接作为总体评分输入，就发生了重复贡献。

### 9.4 Overall Score 正确结构

```text
Overall Score
    |
    +-- D01
    |    |
    |    +-- D01.S01
    |    +-- D01.S02
    |
    +-- D02
    |    |
    |    +-- Metric Scores
    |
    +-- D03
         |
         +-- Metric Scores
```

Overall Score 只接收 D01、D02、D03 等一级维度的最终评分。

### 9.5 总体聚合公式

\[
S_{overall}
=

\frac{
\sum_{d\in R}W_dS_d
}{
\sum_{d\in R}W_d
}
\]

其中：

- \(R\)：有效一级维度集合。
- \(W_d\)：一级维度权重。
- \(S_d\)：一级维度评分。

该公式遵循 UXQ-IMP-01-02 的覆盖率与必要维度约束。

---

## 10. 重复计分检测模型

### 10.1 检测层次

重复计分检测分为五层：

| 层次 | 检查对象              | 检查目标     |
| ---- | --------------------- | ------------ |
| L1   | MeasurementResult     | 输入数据重复 |
| L2   | MetricScore           | 指标评分重复 |
| L3   | DimensionContribution | 维度贡献重复 |
| L4   | DimensionScore        | 维度结果重复 |
| L5   | OverallContribution   | 总体评分重复 |

### 10.2 L1：MeasurementResult 检测

检查：

- 相同测量记录是否重复使用。
- 同一个观测样本是否被意外复制。
- 输入结果集合是否重复。
- 相同测量结果是否被重复记录成独立观测值。

注意：

在多个指标共享同一个 MeasurementResult 的情况下，不能自动判定为错误。

只有当指标定义或评分策略要求观测独立性，而实际输入违反该要求时，才构成重复观测问题。

### 10.3 L2：MetricScore 检测

检查：

- 相同业务评分身份是否生成多个结果。
- 相同 MetricScore ID 是否出现多次。
- 相同指标在同一次维度聚合中是否出现多个贡献。
- 同一个 Metric 是否绑定多个主要评分维度。

### 10.4 L3：DimensionContribution 检测

检查：

- 同一个 MetricScore 是否重复进入目标维度。
- 同一个来源是否通过不同引用路径重复进入同一维度。
- 贡献记录是否重复。
- 贡献权重是否异常。

### 10.5 L4：DimensionScore 检测

检查：

- 同一维度是否产生多个冲突结果。
- 同一个 DimensionScore 是否被重复聚合。
- 父子维度是否同时作为同一级别输入。
- 维度结果是否来自不一致的目录版本。

### 10.6 L5：OverallContribution 检测

检查：

- 同一个一级维度是否重复出现。
- 同一个 Score ID 是否出现多次。
- 父子维度是否同时参与总体评分。
- 同一个维度是否通过不同聚合路径重复贡献。

### 10.7 类型安全要求

不同 ID 类型必须进行严格区分。

推荐：

```typescript
type MetricResultId = string & {
  readonly __brand: 'MetricResultId';
};

type MetricScoreId = string & {
  readonly __brand: 'MetricScoreId';
};

type DimensionScoreId = string & {
  readonly __brand: 'DimensionScoreId';
};

type OverallScoreId = string & {
  readonly __brand: 'OverallScoreId';
};
```

禁止：

```typescript
metricResult.id === metricScore.id;
```

作为重复评分判断依据。

不同类型 ID 没有可比语义。

必须检查同一对象类型的 ID，或者检查经过定义的业务身份。

---

## 11. 语义重复与指标独立性

### 11.1 定义

技术上的唯一 ID 并不意味着业务上的独立测量。

两个不同 Metric 可能使用同一原始测量数据，或者测量高度重叠的 UX 构念。

这类问题属于语义重复风险。

### 11.2 两类重复

**结构性重复：**

同一个评分对象或贡献记录出现多次。

可以通过 ID、业务键和唯一约束自动检测。

**语义性重复：**

不同 Metric 的评价内容、测量范围或计算依据高度重叠。

通常需要通过 Metric Definition 审查来判断。

### 11.3 指标独立性声明

建议在 MetricDefinition 中支持：

```typescript
interface MetricIndependence {
  independenceGroupId?: string;

  relatedMetricIds: string[];

  redundancyRisk: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'UNKNOWN';
}
```

其中：

- independenceGroupId：具有相同或高度重叠测量目的的指标分组。
- relatedMetricIds：相关指标。
- redundancyRisk：冗余风险程度。

### 11.4 处理要求

如果两个指标存在高度重叠：

1. 检查是否属于相同评价构念。
2. 检查测量方法是否重复。
3. 检查是否使用相同原始数据。
4. 检查是否在维度权重中重复放大同一现象。
5. 决定保留、拆分或调整权重。

不能仅因为两个指标使用同一测量输入，就自动将其合并。

同一事实可能合理支持多个不同构念的评价。

### 11.5 人工审查

对于 HIGH 或 UNKNOWN 风险的指标，应当要求专家审查或明确说明。

未经过合理性确认的重复构念不能被自动视为独立的评分贡献。

---

## 12. 聚合唯一性与幂等性

### 12.1 聚合身份

每次聚合必须具有唯一身份。

建议：

```typescript
interface AggregationIdentity {
  aggregationId: string;

  scoringExecutionId: string;

  aggregationType: 'SUBDIMENSION' | 'DIMENSION' | 'OVERALL';

  targetId: string;

  policyVersion: string;

  algorithmVersion: string;

  inputFingerprint: string;
}
```

### 12.2 Input Fingerprint

Input Fingerprint 用于识别聚合输入集合。

建议包含：

- 所有输入 Score ID。
- 输入权重。
- 输入顺序的规范化结果。
- 策略版本。
- 算法版本。
- 目录版本。
- 适用范围。

不能只使用输入列表的普通字符串连接生成指纹。

应采用确定性序列化和可靠的哈希算法。

### 12.3 幂等性原则

当以下内容完全一致时：

- Scoring Execution。
- Aggregation Type。
- Target ID。
- Policy Version。
- Algorithm Version。
- Input Fingerprint。

重复执行应当返回已有结果，或者生成语义完全一致的结果引用。

不应创建重复的有效贡献记录。

### 12.4 同键不同输入

如果 Aggregation Identity 的业务键相同，但 Input Fingerprint 不同：

必须产生 AGGREGATION_INPUT_CONFLICT。

不得直接覆盖已有结果。

### 12.5 重试机制

评分任务发生重试时：

- 使用相同的逻辑任务身份。
- 保留实际执行尝试记录。
- 避免创建重复贡献。
- 只有完整验证通过后才提交正式结果。

失败的聚合尝试不能留下半成品有效评分。

### 12.6 并发控制

对于并发执行的评分任务，必须通过唯一约束或事务控制防止：

- 重复生成聚合结果。
- 重复插入评分贡献。
- 同一目标聚合结果被不同执行覆盖。
- 不一致输入同时提交成功。

---

## 13. 评分数据血缘

### 13.1 数据血缘目标

任何评分结果都必须能够解释：

- 从哪里产生。
- 使用什么数据。
- 采用什么规则。
- 经过哪些聚合。
- 最终形成什么结果。

### 13.2 血缘模型

```text
Evidence
   |
   v
MeasurementResult
   |
   v
MetricScore
   |
   v
ScoringContribution
   |
   v
SubdimensionScore
   |
   v
ScoringContribution
   |
   v
DimensionScore
   |
   v
ScoringContribution
   |
   v
OverallScore
```

### 13.3 必须记录的内容

每个聚合对象至少记录：

- Result ID。
- Aggregation ID。
- Parent Aggregation ID。
- Source Score IDs。
- Contribution IDs。
- Weight Configuration。
- Normalized Weights。
- Input Fingerprint。
- Scoring Policy Version。
- Aggregation Algorithm Version。
- Evaluation ID。
- Scoring Execution ID。

### 13.4 血缘完整性

必须满足：

1. 每个 MetricScore 关联有效的测量来源。
2. 每个 SubdimensionScore 关联有效的 MetricScore。
3. 每个 DimensionScore 关联合法的直接子聚合输入。
4. 每个 OverallScore 关联正式一级 DimensionScore。
5. 所有贡献都可以从最终结果向下追溯。
6. 不存在悬空评分引用。
7. 不存在循环聚合引用。

### 13.5 聚合图

整体评分血缘必须是有向无环图：

**Scoring Lineage DAG**

不允许：

- 自引用。
- 父节点引用自身后代作为直接输入。
- 循环 DimensionScore。
- 跨 Evaluation 引用评分结果。
- 跨策略版本未经验证地混合聚合。

---

## 14. 聚合正确性与权重守恒

### 14.1 权重守恒

在同一聚合节点中，有效输入的归一化权重之和必须为 1。

\[
\sum_{i=1}^{n}\hat{w_i}=1
\]

### 14.2 贡献守恒

聚合结果必须等于所有有效贡献的总和：

\[
S=\sum_{i=1}^{n}\hat{w_i}S_i
\]

其中：

- \(S_i\)：输入评分。
- \(\hat{w_i}\)：归一化权重。

### 14.3 有效权重

仅对允许参与评分的有效输入进行权重归一化。

被排除、阻断、无效和不适用输入不能偷偷进入分母。

具体覆盖率要求遵循 UXQ-IMP-01-02 和 UXQ-IMP-01-03。

### 14.4 总体贡献

同一个 Metric 的分数贡献，不得通过不同维度和多个聚合路径重复进入 Overall Score。

### 14.5 父子权重隔离

子维度权重只作用于所属父维度。

一级维度权重只作用于总体评分。

不能将父子两个层次的权重无约束地同时乘入同一个 MetricScore。

---

## 15. 错误类型与异常处理

### 15.1 Duplicate Contribution Errors

建议定义：

| 错误代码                         | 说明                     |
| -------------------------------- | ------------------------ |
| DUPLICATE_METRIC_SCORE           | 指标评分重复             |
| DUPLICATE_METRIC_CONTRIBUTION    | 指标贡献重复             |
| DUPLICATE_DIMENSION_SCORE        | 维度评分重复             |
| DUPLICATE_DIMENSION_CONTRIBUTION | 维度贡献重复             |
| DUPLICATE_OVERALL_CONTRIBUTION   | 总体评分贡献重复         |
| DUPLICATE_PRIMARY_BINDING        | 指标存在多个主要维度归属 |

### 15.2 Hierarchy Errors

| 错误代码                       | 说明             |
| ------------------------------ | ---------------- |
| INVALID_DIMENSION_HIERARCHY    | 维度层级非法     |
| PARENT_CHILD_DUPLICATE_SCORING | 父子维度重复计分 |
| MIXED_AGGREGATION_LEVEL        | 聚合输入层级混合 |
| INVALID_PARENT_REFERENCE       | 父维度引用错误   |
| AGGREGATION_CYCLE              | 聚合循环         |

### 15.3 Aggregation Errors

| 错误代码                       | 说明                       |
| ------------------------------ | -------------------------- |
| INVALID_SOURCE_SCORE           | 来源评分不存在或无效       |
| INVALID_TARGET_AGGREGATION     | 目标聚合不存在             |
| AGGREGATION_INPUT_CONFLICT     | 相同聚合身份的输入发生冲突 |
| INPUT_FINGERPRINT_MISMATCH     | 输入指纹不匹配             |
| WEIGHT_CONSERVATION_FAILURE    | 权重归一化失败             |
| CONTRIBUTION_INTEGRITY_FAILURE | 贡献关系不完整             |
| VERSION_MISMATCH               | 策略或目录版本不兼容       |

### 15.4 错误处理原则

出现上述错误时：

- 阻止对应聚合。
- 保留原始输入。
- 记录错误对象。
- 提供冲突引用。
- 不产生正式评分。
- 不静默丢弃重复数据。

---

## 16. 评分结果存储模型

### 16.1 核心存储对象

建议持久化：

```text
ScoringExecution
MetricScore
DimensionScore
OverallScore

ScoringAggregation
ScoringContribution

ScoringIssue
ScoringLineage
```

### 16.2 MetricScore

保存单个指标的正式评分结果。

### 16.3 ScoringAggregation

表示一个维度或者总体评分的聚合操作。

保存：

- 聚合目标。
- 聚合类型。
- 策略版本。
- 输入指纹。
- 计算状态。
- 结果引用。

### 16.4 ScoringContribution

记录各来源评分对聚合结果的贡献。

不得只依赖聚合结果中的简单 ID 数组表达完整贡献关系。

### 16.5 ScoringLineage

可以采用独立记录或者根据聚合贡献关系实时构建。

首期不要求重复保存所有可以通过 Contribution 查询得到的数据。

应避免冗余存储导致血缘信息不一致。

### 16.6 事务一致性

聚合结果与贡献关系必须在一致的事务边界内提交。

不能发生：

- DimensionScore 已经提交，但其 Contribution 不存在。
- Contribution 已经提交，但聚合结果不存在。
- 部分贡献有效，部分贡献失败，却仍然发布完整评分。

---

## 17. 报告与诊断集成

### 17.1 Reporting

报告必须支持展示：

- MetricScore。
- DimensionScore。
- OverallScore。
- 权重。
- 归一化权重。
- 评分贡献。
- 评分来源。
- 父子维度结构。
- 重复计分检查结果。

### 17.2 评分贡献解释

报告应支持查看：

```text
Overall Score
  |
  +-- D01: 82.50
  |      |
  |      +-- D01.S01: 80.00
  |      +-- D01.S02: 85.00
  |
  +-- D02: 90.00
  |
  +-- D03: 75.00
```

并能够继续查看每个维度或子维度的指标贡献。

### 17.3 Diagnostic

重复计分错误属于评价系统自身的完整性问题，而不是目标产品 UX 缺陷。

必须进入 ScoringIssue 或系统诊断范围。

不能直接生成针对被评价产品的 UX Finding。

### 17.4 评分解释

当用户查看某个分数时，系统必须能够回答：

- 该分数来自哪个评分对象？
- 使用了哪些输入？
- 每个输入贡献多少？
- 是否存在相关维度？
- 是否经过缺失值处理？
- 是否存在重复贡献风险？
- 该结果是否通过完整性验证？

---

## 18. 测试规范

### 18.1 Identity Tests

必须覆盖：

- MetricScore 唯一身份。
- DimensionScore 唯一身份。
- OverallScore 唯一身份。
- 同业务键不同 ID。
- 同 ID 不同业务对象。
- 同一 Evaluation 中的重复评分。

### 18.2 Contribution Tests

必须覆盖：

| 场景                                    | 预期               |
| --------------------------------------- | ------------------ |
| 同一个 MetricScore 加入两次             | 拒绝               |
| 两个不同 MetricScore                    | 按合法性判断       |
| 同一 Contribution ID 重复               | 拒绝               |
| 同一 MetricScore 经两条路径进入同一维度 | 拒绝               |
| 不同 Evidence 支持相同 Metric           | 允许符合定义的情况 |
| 同一 Evidence 支持不同 Metric           | 不自动视为重复计分 |

### 18.3 Multi-dimensional Metric Tests

必须覆盖：

- 单主要维度。
- 多关联维度。
- 重复主要维度绑定。
- 关联维度不存在。
- 跨维度重复评分。
- 指标拆分。
- 未启用的多维贡献策略。

### 18.4 Hierarchy Tests

必须覆盖：

- 一级维度直接聚合指标。
- 一级维度聚合子维度。
- 子维度聚合指标。
- 父子维度同时进入 Overall。
- 不同层级混合聚合。
- 不存在的父子关系。
- 聚合循环。

### 18.5 Idempotency Tests

必须覆盖：

1. 同一聚合请求重复提交。
2. 同一请求并发执行。
3. 同一聚合键但输入指纹相同。
4. 同一聚合键但输入指纹不同。
5. 聚合失败后重试。
6. 部分贡献提交失败。
7. 已完成聚合重新执行。

### 18.6 Weight Conservation Tests

必须验证：

\[
\sum\hat{w_i}=1
\]

并验证：

\[
S=\sum\hat{w_i}S_i
\]

同时测试：

- 权重同比缩放。
- 输入顺序变化。
- 有效指标减少。
- 子维度聚合。
- 总体聚合。

### 18.7 Lineage Tests

必须验证：

- 每个 Score 有有效父级来源。
- 不存在悬空引用。
- 不存在循环依赖。
- 不存在跨评价活动引用。
- 策略版本一致。
- 目录版本一致。
- 所有贡献可完整追溯。

### 18.8 回归测试

必须针对历史审查中发现的错误建立专门测试：

**MetricResult ID 与 MetricScore ID 比较错误。**

要求：

- 检测器只能比较同类型对象标识。
- 跨类型 ID 不能作为重复评分判断依据。
- 第三层检测必须真正生成 Issue。
- 每个检测层次必须存在独立的正向和反向测试。

不能仅通过测试覆盖率指标判断这些检查有效。

---

## 19. 实施分阶段计划

### Phase 1：唯一性与重复计分修复

交付：

- MetricScore Identity。
- DimensionScore Identity。
- OverallScore Identity。
- 重复 MetricScore 检测。
- 重复 DimensionContribution 检测。
- 重复 OverallContribution 检测。
- 修复现有类型错误的重复评分检查。

完成标准：

相同评分对象不会在同一次评分聚合中重复产生有效贡献。

### Phase 2：层级与多维绑定治理

交付：

- PRIMARY_ONLY 绑定策略。
- Metric 与 Dimension 唯一归属。
- 子维度聚合。
- 父子维度重复检测。
- 层级权重隔离。
- 聚合输入类型校验。

完成标准：

评分层级清晰，父子维度不会形成重复贡献。

### Phase 3：幂等执行与数据血缘

交付：

- AggregationIdentity。
- InputFingerprint。
- ScoringContribution。
- Aggregation Idempotency。
- Scoring Lineage。
- 事务一致性。
- 并发聚合测试。

完成标准：

重复执行不会产生重复结果，任何评分均可以完整追溯。

### Phase 4：语义冗余治理

交付：

- Metric Independence。
- Redundancy Risk。
- Metric Semantic Review。
- 评分贡献审查机制。
- 评分报告贡献分析。

完成标准：

不仅能够避免技术层面的重复计分，也能够识别指标语义重叠带来的评分偏差。

---

## 20. 最终规范要求

UXQ 评分聚合必须遵守：

1. MetricScore、DimensionScore 和 OverallScore 必须使用不同的领域身份。
2. 同一个 MetricScore 在同一次目标聚合中只能贡献一次。
3. 一个 Metric 只能拥有一个主要评分维度。
4. 关联维度不能自动产生评分贡献。
5. 多维度指标必须经过明确的拆分或贡献分配设计。
6. 子维度只能向父维度聚合。
7. 父维度与子维度不能同时重复进入同一总体评分。
8. OverallScore 只能聚合正式一级 DimensionScore。
9. 聚合过程必须具有唯一业务身份和确定性输入指纹。
10. 重复聚合必须具有幂等行为。
11. 重复贡献必须产生明确错误。
12. 不同类型的 ID 不得进行错误比较。
13. 每个评分结果都必须保留贡献关系。
14. 聚合结果必须满足权重和计算守恒。
15. 评分血缘必须形成无环、完整、可追溯的有向图。
16. 语义重复风险必须纳入指标定义治理。
17. 不得通过静默删除重复记录来掩盖聚合错误。

### 最终目标

建立一个具有严格身份管理、层级约束、贡献唯一性、幂等执行和完整数据血缘的评分聚合体系。

使 UXQ 不仅能够计算每个指标和维度的分数，还能够证明每一份评分贡献只被计算了一次，且每个总体分数都具有完整、合法、无重复的来源路径。

**最终目标：让 UXQ 的评分聚合从简单的加权平均运算，升级为具有明确领域关系、唯一贡献约束、事务一致性和可审计数据血缘的正式评分计算体系。**

---

**文档结束**
