# UXQ-IMP-01-02：评分计算与覆盖率治理规范

**文档编号**：UXQ-IMP-01-02  
**文档名称**：评分计算与覆盖率治理规范  
**英文名称**：Scoring Calculation and Coverage Governance Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：核心算法规范 / 评分领域规范 / 数据质量规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范

---

## 1. 文档目的

### 1.1 建立背景

评分引擎是 UXQ 的核心领域能力之一。

它将 Measurement 产生的测量结果，依据 Metric 的评分定义、维度配置和 ScoringPolicy 转换为结构化评分结果。

评分结果进一步用于：

- Dimension Score。
- Overall Score。
- UX Quality Assessment。
- Diagnostic。
- Regression。
- Reporting。
- Quality Governance。

如果评分计算本身存在语义偏差，即使测量和证据采集准确，最终评价结果也可能失去可信度。

当前实现审查发现以下需要重点治理的问题：

1. 全局最低覆盖率和维度最低覆盖率没有得到正确区分。
2. 部分评分策略配置可能没有被实际执行。
3. 指标评分的标准化机制需要统一。
4. 缺失指标可能导致维度评分产生误导。
5. 维度聚合和总体聚合的计算边界需要进一步明确。
6. 同一评分结果可能存在重复计入风险。
7. 评分结果缺少完整的计算依据和版本信息。
8. 评分结果需要明确区分完整、部分和阻断状态。

### 1.2 建立目标

本规范建立统一的评分计算模型，定义：

1. 评分对象与数据流。
2. Metric Score 标准化。
3. 指标权重模型。
4. Dimension Score 聚合。
5. Overall Score 聚合。
6. 全局最低覆盖率。
7. 维度最低覆盖率。
8. 必要指标约束。
9. 评分阻断机制。
10. 评分精度和舍入规则。
11. 评分结果解释机制。
12. 评分计算可复现性。

### 1.3 核心设计目标

建立一套具有以下特征的评分体系：

- 计算过程确定。
- 计算公式明确。
- 输入数据有来源。
- 权重语义一致。
- 覆盖率真实反映数据完整程度。
- 缺失数据不被伪装为有效数据。
- 评分结果可以完整追溯。
- 不同版本的评分结果可以进行受控比较。

### 1.4 适用范围

本规范适用于：

- Metrics。
- Measurement。
- Scoring。
- Contracts。
- Evidence。
- Execution。
- Diagnostic。
- Regression。
- Reporting。
- CLI。
- Inspector。

---

## 2. 评分引擎基本原则

### 2.1 测量与评分分离

Measurement 负责产生实际测量结果。

Scoring 负责根据正式评分定义计算评分。

两者必须保持独立。

例如：

```text
Measurement Result
      |
      | rawValue = 12.5
      v
Metric Scoring Definition
      |
      v
Score Normalization
      |
      v
Metric Score = 85
```

这里的 12.5 是原始测量结果，85 是经过评分规则转换后的标准化分数。

两者不能共用同一个没有明确语义的 `score` 字段。

### 2.2 评分与维度目录分离

Dimension Catalog 负责定义评价维度。

ScoringPolicy 负责定义本次评价如何使用这些维度。

不得将权重、最低覆盖率和聚合参数直接写入 DimensionDefinition，导致维度定义与评分策略耦合。

### 2.3 确定性计算原则

评分引擎必须采用确定性算法。

相同的：

- Metric Results。
- Metric Scoring Definitions。
- Dimension Catalog Version。
- ScoringPolicy Version。
- Normalization Algorithm Version。

必须产生一致的评分结果。

### 2.4 不允许隐式插补

未测量的指标不能被自动视作：

- 0 分。
- 100 分。
- 平均分。
- 其他默认分数。

任何插补都必须经过明确的缺失数据处理策略。

本版本默认采用排除缺失指标并披露覆盖率的方式，不定义实际插补算法。

### 2.5 权重语义明确

Metric Weight 和 Dimension Weight 属于不同层次：

- Metric Weight：指标在所属维度中的重要程度。
- Dimension Weight：维度在总体评价中的重要程度。

不得将两个层次的权重混为一体。

### 2.6 硬约束优先

覆盖率不足、必要指标缺失和必要维度不可评分，都必须按照明确规则阻止正式评分。

不得通过其他高分抵消关键数据完整性问题。

### 2.7 原始结果不可覆盖

评分结果必须保留原始测量结果和评分过程信息。

重新计算产生的新结果必须作为新的评价结果保存，不能直接覆盖历史评分快照。

---

## 3. 评分领域模型

### 3.1 核心对象

| 对象                    | 职责                 |
| ----------------------- | -------------------- |
| MetricResult            | 指标测量结果         |
| MetricScoringDefinition | 指标评分转换规则     |
| MetricScore             | 单个指标的标准化评分 |
| DimensionScoringConfig  | 单个维度的评分配置   |
| DimensionScore          | 维度聚合评分         |
| ScoringPolicy           | 整体评分策略         |
| ScoringExecution        | 单次评分计算记录     |
| OverallScore            | 总体评分             |
| ScoringIssue            | 评分异常和阻断信息   |

### 3.2 评分流程

```text
Metric Results
      |
      v
Input Validation
      |
      v
Metric Scoring Definition
      |
      v
Metric Score Normalization
      |
      v
Metric Score Validation
      |
      v
Dimension Coverage Calculation
      |
      v
Dimension Score Aggregation
      |
      v
Global Coverage Calculation
      |
      v
Overall Score Aggregation
      |
      v
Final Status Determination
      |
      v
Scoring Result
```

### 3.3 职责边界

**Measurement：**

- 采集原始数据。
- 执行测量。
- 产生 Measurement Result。
- 关联测量证据。

**Scoring：**

- 验证评分输入。
- 执行分值标准化。
- 计算覆盖率。
- 执行权重聚合。
- 判定评分阻断条件。
- 生成评分结果。

**Diagnostic：**

- 根据评分结果识别异常。
- 解释异常原因。
- 生成诊断发现。

**Reporting：**

- 展示评分结果。
- 展示计算过程。
- 展示覆盖率。
- 展示评分限制。

Reporting 不得重新计算评分。

---

## 4. 统一评分尺度

### 4.1 标准分值范围

UXQ 采用统一的百分制评分尺度：

\[
S \in [0,100]
\]

所有正式 Metric Score、Dimension Score 和 Overall Score 必须使用这一尺度。

| 分值 | 含义         |
| ---: | ------------ |
|    0 | 最低评价水平 |
|   25 | 较低评价水平 |
|   50 | 中间评价水平 |
|   75 | 较高评价水平 |
|  100 | 最高评价水平 |

上述分值仅表示标准化评分的位置，不直接代表用户满意度或行业优秀程度。

真正的质量等级必须依赖正式定义的评分标准。

### 4.2 标准化前的数据类型

Measurement Result 可以使用不同的数据类型：

- Number。
- Integer。
- Percentage。
- Duration。
- Count。
- Boolean。
- Categorical。
- Ordinal。
- Structured Result。

这些原始数据不能直接参与统一加权聚合。

必须首先经过对应指标的评分转换规则。

### 4.3 评分方向

每个可评分 Metric 必须声明评分方向。

| 方向     | 标识             | 说明                   |
| -------- | ---------------- | ---------------------- |
| 越高越好 | HIGHER_IS_BETTER | 数值越大，评分越高     |
| 越低越好 | LOWER_IS_BETTER  | 数值越小，评分越高     |
| 目标区间 | TARGET_RANGE     | 处于指定区间时评分最高 |
| 分级评价 | RUBRIC_BASED     | 根据分级标准转换       |
| 规则映射 | MAPPED           | 根据确定性映射规则转换 |

缺少明确评分方向和转换规则的 Metric 不得参与正式评分。

---

## 5. Metric Score 标准化

### 5.1 标准化目标

将原始测量结果转换为 0–100 的标准化分数。

转换过程必须由 MetricScoringDefinition 定义。

### 5.2 MetricScoringDefinition

每个指标的评分定义至少包含：

```typescript
interface MetricScoringDefinition {
  metricId: string;

  scoringDefinitionId: string;
  scoringDefinitionVersion: string;

  direction: 'HIGHER_IS_BETTER' | 'LOWER_IS_BETTER' | 'TARGET_RANGE' | 'RUBRIC_BASED' | 'MAPPED';

  scoringMethod: string;

  scoreScale: {
    minimum: 0;
    maximum: 100;
  };

  parameters: Record<string, unknown>;

  algorithmVersion: string;
}
```

正式实现时，parameters 必须通过具体方法对应的 Schema 验证，不能使用未经约束的任意配置作为计算输入。

### 5.3 越高越好

对于具有明确上下界的连续型指标，可以采用线性标准化：

\[
S=\operatorname{clamp}
\left(
100\cdot\frac{x-L}{U-L},
0,
100
\right)
\]

其中：

- \(x\)：实际测量值。
- \(L\)：最低参考值。
- \(U\)：目标上限。
- \(S\)：标准化评分。

要求：

\[
U>L
\]

### 5.4 越低越好

对于越低越好的指标：

\[
S=\operatorname{clamp}
\left(
100\cdot\frac{U-x}{U-L},
0,
100
\right)
\]

其中：

- \(U\)：最低评分参考值。
- \(L\)：目标参考值。

必须明确参考值的业务含义，不能仅根据测量数据的最大值和最小值动态计算评分区间。

### 5.5 目标区间

对于具有明确目标区间的指标，评分规则应使用：

- 目标下界。
- 目标上界。
- 下侧容忍边界。
- 上侧容忍边界。
- 区间内评分规则。
- 区间外评分规则。

默认情况下，满足目标区间的测量结果获得该指标定义的最高分。

区间外根据明确的评分曲线进行惩罚。

### 5.6 分级评价

对于无法合理进行连续数值标准化的指标，可以使用分级评价。

例如：

| 等级       | 分值 |
| ---------- | ---: |
| Excellent  |  100 |
| Good       |   80 |
| Acceptable |   60 |
| Weak       |   40 |
| Poor       |   20 |

实际等级和分值必须由正式 Metric Scoring Definition 定义。

不得在多个模块中分别维护等级映射。

### 5.7 标准化结果验证

每次标准化必须验证：

1. 输入数据类型正确。
2. 输入单位正确。
3. 评分规则存在。
4. 参数有效。
5. 评分算法版本有效。
6. 结果为有限数值。
7. 结果处于 0–100。
8. 指标与评分定义匹配。

任何验证失败都不得生成有效 Metric Score。

---

## 6. Metric Weight 指标权重

### 6.1 定义

Metric Weight 表示指标在所属维度中的相对重要性。

每个参与评分的 Metric 必须具有明确权重。

### 6.2 权重规则

要求：

- 权重为有限正数。
- 不允许负数。
- 不允许 NaN。
- 不允许 Infinity。
- 不允许重复配置同一 Metric。
- 不允许将权重隐式继承为默认值而不披露。

权重不要求调用方必须手动归一化为总和 1。

评分引擎负责在聚合时进行归一化。

### 6.3 维度内权重归一化

对于维度 \(d\)，定义全部适用指标的权重：

\[
W_d=\sum_{i\in E_d}w_i
\]

其中：

- \(E_d\)：该维度中预先定义且适用于本次评价的指标集合。
- \(w_i\)：指标权重。

有效指标的归一化权重：

\[
\hat{w_i}=\frac{w_i}{\sum_{j\in V_d}w_j}
\]

其中 \(V_d\) 是具有有效标准化分数的指标集合。

归一化仅用于实际参与聚合的有效指标，不改变原始策略权重。

### 6.4 权重治理

权重变化属于评分策略变化。

调整权重后必须：

- 更新 ScoringPolicy 版本。
- 说明调整依据。
- 进行历史结果影响分析。
- 执行 Golden Regression。
- 保留原评分结果。

---

## 7. Dimension Score 维度评分

### 7.1 定义

Dimension Score 是所属维度下所有有效 Metric Score 的加权聚合结果。

### 7.2 聚合公式

\[
D_d=
\frac{
\sum_{i\in V_d}w_iS_i
}{
\sum_{i\in V_d}w_i
}
\]

其中：

- \(D_d\)：维度评分。
- \(V_d\)：该维度有效指标集合。
- \(S_i\)：指标标准化评分。
- \(w_i\)：指标权重。

### 7.3 聚合前置条件

必须满足：

1. Metric Score 已通过验证。
2. Metric ID 唯一。
3. Metric 归属明确。
4. 权重有效。
5. 维度存在于指定 Dimension Catalog。
6. 维度评分配置有效。
7. 覆盖率满足维度阈值。
8. 所有必要指标已取得有效结果。

任一必要条件不满足时，该维度不得产生正式 Dimension Score。

### 7.4 缺失指标的处理原则

在允许部分评价的情况下：

- 有效指标参与计算。
- 缺失指标不进入分数分子。
- 缺失指标不进入有效权重分母。
- 缺失指标仍然影响覆盖率。

这意味着：

评分计算使用有效指标的权重重新归一化，但不能忽略缺失指标对评价完整性的影响。

例如：

| Metric | 权重 | Score | 状态         |
| ------ | ---: | ----: | ------------ |
| M01    |   40 |    80 | VALID        |
| M02    |   30 |    90 | VALID        |
| M03    |   30 |     — | NOT_MEASURED |

则：

\[
D_d=\frac{40\times80+30\times90}{40+30}
\]

\[
D_d=84.29
\]

但该维度的覆盖率只有 70%。

84.29 不能脱离 70% 覆盖率单独展示。

### 7.5 零有效指标

如果某维度没有任何有效 Metric Score：

- 不得生成默认 0 分。
- 不得生成默认满分。
- 不得生成平均分。
- 维度状态必须为 BLOCKED 或 NOT_ASSESSABLE。

具体状态由缺失原因和适用性决定。

---

## 8. Dimension Coverage 维度覆盖率

### 8.1 定义

Dimension Coverage 表示一个评价维度中，实际获得有效测量及有效评分的指标权重占适用指标总权重的比例。

### 8.2 公式

\[
C_d=
\frac{
\sum_{i\in V_d}w_i
}{
\sum_{i\in E_d}w_i
}
\times100\%
\]

其中：

- \(E_d\)：该维度中适用于本次评价的指标。
- \(V_d\)：具有有效评分结果的指标。
- \(w_i\)：指标权重。

### 8.3 有效指标条件

指标只有同时满足以下条件才能进入覆盖率分子：

1. 测量结果有效。
2. 输入数据有效。
3. 评分定义存在。
4. 标准化成功。
5. 评分结果在合法范围内。
6. 结果能够关联有效证据或规定的数据来源。

### 8.4 不适用指标

只有经过适用性判断并具有明确理由的指标，才能从分母中排除。

不适用必须提供：

- Applicability Status。
- Exclusion Reason。
- Assessment Context。
- Supporting Evidence。

不能因为指标尚未实现或测量失败，就将其标记为 NOT_APPLICABLE。

### 8.5 维度覆盖率示例

| Metric | 权重 | 状态           | 是否计入分母 | 是否计入分子 |
| ------ | ---: | -------------- | ------------ | ------------ |
| M01    |   40 | VALID          | 是           | 是           |
| M02    |   30 | VALID          | 是           | 是           |
| M03    |   20 | NOT_MEASURED   | 是           | 否           |
| M04    |   10 | NOT_APPLICABLE | 否           | 否           |

则：

\[
C_d=\frac{40+30}{40+30+20}=77.78\%
\]

不适用指标的权重不应被错误计入分母。

---

## 9. 维度最低覆盖率约束

### 9.1 配置定义

每个维度允许定义独立的 `minimumCoverage`。

例如：

```json
{
  "dimensionId": "D01",
  "weight": 0.25,
  "minimumCoverage": 0.8
}
```

该维度要求至少具有 80% 的有效指标权重覆盖率。

### 9.2 判定逻辑

\[
DimensionCoveragePass_d=
(C_d\geq T_d)
\]

其中：

- \(C_d\)：维度实际覆盖率。
- \(T_d\)：该维度最低覆盖率。

当：

\[
C_d<T_d
\]

该维度必须被阻断。

### 9.3 维度阻断行为

维度覆盖率不达标时：

- 不产生正式 Dimension Score。
- 生成 Coverage Issue。
- 记录缺失指标。
- 记录最低覆盖率。
- 记录实际覆盖率。
- 记录阻断原因。

### 9.4 必要指标约束

即使维度覆盖率达到最低要求，只要某个必要指标缺失或无效，该维度仍然必须被阻断。

即：

\[
RequiredMetricFailed_d
\Rightarrow
DimensionBlocked_d
\]

必要指标约束优先于普通覆盖率判断。

---

## 10. Global Coverage 全局覆盖率

### 10.1 定义

全局覆盖率表示整个评价任务在所有适用维度范围内的有效测量权重覆盖程度。

它不能简单等同于各维度覆盖率的算术平均值。

必须考虑维度权重。

### 10.2 计算公式

对于本次评价中适用的维度集合 \(A\)：

\[
C_G=
\frac{
\sum_{d\in A}W_dC_d
}{
\sum_{d\in A}W_d
}
\]

其中：

- \(C_G\)：全局覆盖率。
- \(W_d\)：维度在 ScoringPolicy 中的配置权重。
- \(C_d\)：对应维度覆盖率。
- \(A\)：本次评价中具有至少一个适用指标的维度集合。

这里的 \(C_d\) 应使用 0–1 表示参与计算。

### 10.3 示例

| 维度 | 权重 | 覆盖率 | 加权覆盖贡献 |
| ---- | ---: | -----: | -----------: |
| D01  |  30% |   100% |          30% |
| D02  |  25% |    80% |          20% |
| D03  |  20% |    90% |          18% |
| D04  |  15% |    60% |           9% |
| D05  |  10% |   100% |          10% |

则：

\[
C_G=30\%+20\%+18\%+9\%+10\%
\]

\[
C_G=87\%
\]

### 10.4 全局最低覆盖率

ScoringPolicy 可以声明：

```json
{
  "minimumCoverage": 0.85
}
```

其含义是整个评价任务的全局覆盖率不得低于 85%。

判定：

\[
GlobalCoveragePass=(C_G\geq T_G)
\]

### 10.5 全局与维度阈值的关系

两种阈值具有独立作用范围：

| 配置                      | 作用范围 | 判定对象           |
| ------------------------- | -------- | ------------------ |
| Policy.minimumCoverage    | 全局     | Global Coverage    |
| Dimension.minimumCoverage | 单个维度 | Dimension Coverage |

必须分别计算和校验。

例如：

- 全局最低覆盖率为 85%。
- D01 最低覆盖率为 80%。
- D02 最低覆盖率为 90%。

此时：

- 全局覆盖率必须达到 85%。
- D01 覆盖率必须达到 80%。
- D02 覆盖率必须达到 90%。

不能简单将三个条件统一成一个 90% 阈值。

也不能使用全局阈值代替所有维度的最低覆盖率。

这是本规范明确规定的评分正确性要求。

---

## 11. Dimension Weight 维度权重

### 11.1 定义

Dimension Weight 表示某个一级评价维度对总体评分的相对贡献。

### 11.2 权重约束

要求：

- 权重必须为有限正数。
- 不得存在重复维度配置。
- 参与评分的维度必须存在于 Dimension Catalog。
- 权重总和必须大于零。
- 必须明确权重所作用的维度层级。

### 11.3 权重归一化

对于参与总体评分的有效维度集合 \(V_D\)：

\[
\hat{W_d}=
\frac{W_d}{
\sum_{j\in V_D}W_j
}
\]

未通过评分资格验证的维度不进入正式评分聚合。

但其缺失仍会影响全局覆盖率。

### 11.4 维度权重与一级目录

如果一级维度包含二级维度：

- 子维度先在一级维度内部完成聚合。
- 一级维度再参与 Overall Score。
- 不得将一级维度和其子维度同时作为两个独立评分维度参与总体评分。

否则会产生层级重复计分。

---

## 12. Overall Score 总体评分

### 12.1 定义

Overall Score 是通过各个有效一级评价维度的 Dimension Score 加权计算得到的总体评价分数。

### 12.2 聚合公式

\[
S_G=
\frac{
\sum_{d\in V_D}W_dD_d
}{
\sum_{d\in V_D}W_d
}
\]

其中：

- \(S_G\)：总体评分。
- \(V_D\)：能够生成正式评分的维度集合。
- \(W_d\)：维度权重。
- \(D_d\)：维度评分。

### 12.3 聚合前置条件

必须同时满足：

1. 全局覆盖率达标。
2. 所有必要维度均可评分。
3. 评分策略有效。
4. 所有维度评分经过验证。
5. 不存在评分数据完整性错误。
6. 维度权重有效。

### 12.4 可选维度

可选维度无法评分时：

- 可以不参与正式总体评分。
- 其缺失仍然影响全局覆盖率。
- 必须披露其状态和缺失原因。
- 不得将其权重默认为零分或直接隐去。

只有同时满足全局阈值和必要维度约束时，才能继续产生正式总体分数。

### 12.5 总体评分阻断

存在以下情况时，Overall Score 必须阻断：

- 全局覆盖率不达标。
- 必要维度不可评分。
- 评分策略无效。
- 核心数据完整性检查失败。
- 计算出现非有限数值。
- 维度评分存在重复计入。
- 目录版本不匹配。

阻断状态下不得对外提供正式 Overall Score。

---

## 13. ScoringPolicy 目标模型

### 13.1 领域配置

建议统一为以下结构：

```typescript
interface ScoringPolicy {
  policyId: string;

  policyVersion: string;

  dimensionCatalogVersion: string;

  minimumCoverage: number;

  dimensions: DimensionScoringConfig[];

  requiredDimensionIds: string[];

  rounding: {
    displayDecimals: number;
  };

  algorithmVersion: string;
}
```

### 13.2 DimensionScoringConfig

```typescript
interface DimensionScoringConfig {
  dimensionId: string;

  weight: number;

  minimumCoverage: number;

  required: boolean;

  metrics: MetricScoringConfig[];
}
```

### 13.3 MetricScoringConfig

```typescript
interface MetricScoringConfig {
  metricId: string;

  weight: number;

  required: boolean;

  scoringDefinitionId: string;

  scoringDefinitionVersion: string;
}
```

上述模型是目标契约结构。

与仓库现有 Schema 的融合必须采用渐进式迁移，不得直接以重建全部数据结构为前提。

### 13.4 策略验证

ScoringPolicy 加载时必须验证：

- 策略 ID 唯一。
- 目录版本存在。
- 维度 ID 有效。
- 指标 ID 有效。
- 权重有效。
- 覆盖率阈值合法。
- 必要维度声明有效。
- 必要指标声明有效。
- 所有评分定义版本存在。
- 不存在重复绑定。

覆盖率配置范围：

\[
0\leq T\leq1
\]

权重配置必须大于零。

---

## 14. 评分结果模型

### 14.1 ScoringExecution

一次评分计算必须具有独立执行记录。

至少包含：

```typescript
interface ScoringExecution {
  scoringExecutionId: string;

  evaluationId: string;

  scoringPolicyId: string;
  scoringPolicyVersion: string;

  dimensionCatalogVersion: string;

  algorithmVersion: string;

  startedAt: string;
  completedAt?: string;

  status: 'RUNNING' | 'COMPLETED' | 'PARTIAL' | 'BLOCKED' | 'FAILED';
}
```

### 14.2 MetricScoreResult

必须记录：

- Metric ID。
- Measurement Result ID。
- 原始测量值。
- 原始测量单位。
- 评分定义 ID。
- 评分定义版本。
- 标准化分数。
- 评分状态。
- 权重。
- 评分证据引用。

### 14.3 DimensionScoreResult

必须记录：

- Dimension ID。
- 目录版本。
- Dimension Score。
- Dimension Coverage。
- Minimum Coverage。
- 实际有效指标数量。
- 适用指标数量。
- 有效指标 ID。
- 缺失指标 ID。
- 阻断原因。
- 权重。

### 14.4 OverallScoreResult

必须记录：

- Overall Score。
- Global Coverage。
- Minimum Coverage。
- 参与评分的维度。
- 未参与评分的维度。
- 有效维度权重。
- 阻断问题。
- 评分模型版本。
- 评分策略版本。

### 14.5 结果状态

统一采用：

| 状态           | 说明                         |
| -------------- | ---------------------------- |
| COMPLETE       | 完整评分                     |
| PARTIAL        | 满足阈值的部分评分           |
| BLOCKED        | 评分被覆盖率或必要条件阻断   |
| FAILED         | 评分计算发生执行错误         |
| NOT_ASSESSABLE | 当前评价范围无法形成有效评分 |

COMPLETE 表示适用范围内的全部计划指标均获得有效评分。

PARTIAL 表示存在缺失或排除，但全部评分门禁仍然满足。

BLOCKED 表示评分门禁失败。

FAILED 表示计算过程发生执行错误。

NOT_ASSESSABLE 表示没有足够的有效评价对象形成评分。

---

## 15. 精度与舍入规则

### 15.1 内部计算精度

评分过程中必须保留足够的内部数值精度。

不得在每一级聚合之前提前舍入。

### 15.2 显示精度

默认展示两位小数。

例如：

- 内部结果：84.2857142857。
- 展示结果：84.29。

### 15.3 舍入时点

正确顺序：

```text
Metric Normalization
       |
       v
Full Precision
       |
       v
Dimension Aggregation
       |
       v
Full Precision
       |
       v
Overall Aggregation
       |
       v
Full Precision
       |
       v
Final Display Rounding
```

不得先对每个 Metric Score 舍入，再进行维度评分。

### 15.4 数值安全

必须拒绝：

- NaN。
- Infinity。
- -Infinity。
- 非法权重。
- 超出合法评分范围的数据。
- 不满足算法约束的参数。

### 15.5 等级判定

质量等级必须基于未舍入的总体分数进行判定。

不能因为显示值四舍五入达到某个边界，就错误地改变质量等级。

例如，内部值为 79.995 时，不得仅因为显示为 80.00 就自动认定达到 80 分等级。

---

## 16. 评分异常与阻断机制

### 16.1 ScoringIssue

所有评分异常必须结构化记录。

包括：

- INVALID_POLICY。
- UNKNOWN_DIMENSION。
- UNKNOWN_METRIC。
- INVALID_WEIGHT。
- INVALID_MEASUREMENT。
- MISSING_SCORE_DEFINITION。
- NORMALIZATION_FAILURE。
- DIMENSION_COVERAGE_FAILED。
- GLOBAL_COVERAGE_FAILED。
- REQUIRED_METRIC_MISSING。
- REQUIRED_DIMENSION_BLOCKED。
- DUPLICATE_METRIC_SCORE。
- DUPLICATE_DIMENSION_AGGREGATION。
- CATALOG_VERSION_MISMATCH。
- NUMERIC_OVERFLOW。

### 16.2 阻断层级

评分阻断分为三个层级。

**Metric Level**

单个指标无法形成有效分数。

**Dimension Level**

一个维度因为覆盖率、必要指标或数据完整性问题无法形成正式分数。

**Overall Level**

整个评价任务不能形成正式总体评分。

### 16.3 阻断优先级

处理顺序：

1. 输入和策略验证。
2. Metric 标准化。
3. Metric 有效性校验。
4. Dimension Coverage 校验。
5. Dimension Score 聚合。
6. Global Coverage 校验。
7. 必要维度校验。
8. Overall Score 聚合。
9. 结果状态判定。

### 16.4 异常披露

任何阻断都必须披露：

- 阻断层级。
- 阻断原因。
- 对应指标或维度。
- 实际覆盖率。
- 目标覆盖率。
- 建议处理方式。

不得仅返回一个没有解释的 `null` 分数。

---

## 17. 评分可解释性要求

### 17.1 计算路径

用户必须能够从总体评分追溯到原始测量结果。

```text
Overall Score
      |
      v
Dimension Scores
      |
      v
Metric Scores
      |
      v
Metric Normalization
      |
      v
Measurement Results
      |
      v
Evidence
```

### 17.2 权重解释

必须能够展示：

- 指标原始权重。
- 指标归一化权重。
- 维度原始权重。
- 维度归一化权重。
- 缺失指标权重。
- 被排除指标的原因。

### 17.3 覆盖率解释

报告必须同时展示：

- 全局覆盖率。
- 全局最低覆盖率。
- 各维度覆盖率。
- 各维度最低覆盖率。
- 缺失指标。
- 不适用指标。
- 未评分指标。

### 17.4 评分贡献分析

应支持解释某个指标对维度分数的贡献：

\[
Contribution_i=
\hat{w_i}\times S_i
\]

应支持解释某个维度对总体分数的贡献：

\[
DimensionContribution_d=
\hat{W_d}\times D_d
\]

贡献值用于解释评分构成，不代表该指标在真实用户体验中的因果影响。

---

## 18. 评分版本与可复现性

### 18.1 评分版本体系

每次评分必须明确：

- ScoringPolicy Version。
- Metric Scoring Definition Version。
- Dimension Catalog Version。
- Normalization Algorithm Version。
- Aggregation Algorithm Version。

### 18.2 结果快照

评分完成后，必须保留完整计算快照。

快照至少包含：

- 所有输入 Metric Result。
- 所有有效 Metric Score。
- 所有维度评分结果。
- 全局覆盖率。
- 所有权重配置。
- 所有异常记录。
- 所有版本标识。

### 18.3 可复现性

在相同输入、相同版本和相同执行语义下，评分引擎必须产生一致结果。

不允许依赖：

- 不确定的遍历顺序。
- 当前系统时间作为评分输入。
- 未版本化的外部配置。
- 隐式默认值。
- 不稳定的随机算法。

### 18.4 评分模型变化

任何影响评分结果的变化都必须更新对应版本。

不能因为对外 API 没有变化，就忽略内部评分行为变化。

---

## 19. 与现有实现的迁移要求

### 19.1 现有实现复核

实施前必须检查：

- `aggregateDimension()`。
- `aggregateOverall()`。
- `shouldBlockAggregation()`。
- `checkDuplicateScoring()`。
- ScoringPolicy Schema。
- MetricResult 和 ScoreResult 数据结构。
- 现有单元测试。
- Golden Regression。

必须以当前代码实际状态判断哪些问题仍然存在。

### 19.2 优先修复事项

第一优先级：

1. 正确区分全局覆盖率和维度覆盖率。
2. 确保维度级 `minimumCoverage` 真正参与维度计算。
3. 确保评分策略的全部有效配置都得到执行。
4. 修复重复计分检查。
5. 保证无有效评分时不产生默认分数。
6. 确保覆盖率计算与正式评分使用同一套指标适用性判断。

### 19.3 兼容性要求

现有 Metric Result、Score Result 和 Dimension Result 如果需要结构调整，必须：

- 保留历史数据读取能力。
- 保留原始分数和评分版本。
- 提供迁移映射。
- 不静默修改历史评分。
- 对无法准确转换的数据明确标记。

### 19.4 不允许的迁移方式

不得：

- 直接删除旧评分字段。
- 将原始测量值转换后覆盖原字段。
- 将缺失值统一转换为零分。
- 将所有维度阈值替换成一个全局阈值。
- 通过降低最低覆盖率绕过测试失败。
- 仅修改测试期望值来掩盖计算偏差。

---

## 20. 测试与验收规范

### 20.1 Metric Normalization Tests

必须验证：

- 越高越好。
- 越低越好。
- 目标区间。
- 分级映射。
- 边界值。
- 非法输入。
- 非法参数。
- 非有限计算结果。

### 20.2 Dimension Aggregation Tests

必须覆盖：

- 单指标评分。
- 多指标等权评分。
- 多指标非等权评分。
- 部分指标缺失。
- 全部指标缺失。
- 不适用指标。
- 非法权重。
- 重复 Metric ID。

### 20.3 Coverage Tests

重点测试：

| 全局阈值 | D01 阈值 | 全局覆盖率 | D01 覆盖率 | 预期结果 |
| -------: | -------: | ---------: | ---------: | -------- |
|      80% |      80% |        90% |        90% | 通过     |
|      80% |      90% |        90% |        85% | D01 阻断 |
|      90% |      80% |        85% |        95% | 全局阻断 |
|      85% |      80% |        85% |        80% | 通过     |
|      85% |      80% |        84% |        95% | 全局阻断 |
|      80% |      90% |        95% |        90% | 通过     |

这些用例用于确保不同作用范围的覆盖率约束不会互相替代。

### 20.4 Overall Aggregation Tests

必须覆盖：

- 所有维度有效。
- 部分可选维度被阻断。
- 必要维度被阻断。
- 全局覆盖率不达标。
- 不同维度权重。
- 无有效维度。
- 重复维度评分。
- 目录版本不匹配。

### 20.5 Numeric Tests

必须验证：

- 小数精度。
- 多级加权计算。
- 最终舍入。
- 非有限数值。
- 极端输入。
- 评分边界。
- 等级判定边界。

### 20.6 Property-Based Tests

建议引入属性测试，验证：

1. 所有有效标准化分数均在 0–100。
2. 所有有效聚合结果均在 0–100。
3. 权重整体同比缩放不改变聚合结果。
4. 输入顺序变化不改变结果。
5. 不增加任何有效评分数据时，覆盖率不得提高。
6. 移除一个适用指标不得无理由提高覆盖率。
7. 同一指标不得重复贡献。
8. 无效评分不能提高有效覆盖率。
9. 在完整数据条件下，整体评分等于预期加权平均值。

### 20.7 总体验收

必须满足：

- 标准化算法完整。
- 维度聚合正确。
- 总体聚合正确。
- 全局覆盖率正确。
- 维度覆盖率正确。
- 必要指标约束有效。
- 不存在隐式插补。
- 不存在重复计分。
- 结果可追溯。
- 结果可复现。
- Golden Regression 全部符合预期。

---

## 21. 实施分阶段计划

### Phase 1：评分正确性修复

交付：

- 全局覆盖率与维度覆盖率分离。
- 修复维度级最低覆盖率。
- 修复重复计分检查。
- 修复无有效指标时的结果状态。
- 增加评分边界测试。

完成标准：

所有基础评分公式和覆盖率约束行为正确。

### Phase 2：评分模型统一

交付：

- MetricScoringDefinition。
- 标准化尺度。
- Dimension Score。
- Overall Score。
- ScoringPolicy 目标模型。
- 版本管理。

完成标准：

所有评分行为具有明确的版本化定义，不依赖隐式默认参数。

### Phase 3：评分解释与治理

交付：

- Scoring Execution Snapshot。
- 评分贡献分析。
- 结果追溯。
- 完整覆盖率报告。
- 可复现性验证。
- Golden Regression。

完成标准：

任何一个正式评分结果都可以通过其计算快照进行复核。

---

## 22. 最终规范要求

UXQ 评分引擎必须遵守：

1. 原始测量与标准化分数分离。
2. 标准化分数统一采用 0–100。
3. 每个 Metric 必须具有明确评分定义。
4. 指标权重与维度权重分离。
5. Dimension Score 只能聚合有效指标。
6. Coverage 必须反映适用数据的真实完整程度。
7. 全局阈值和维度阈值必须分别计算。
8. 必要指标缺失必须触发相应阻断。
9. 缺失值不能自动转换为零分或满分。
10. 维度不能重复计入总体评分。
11. 评分计算不得在中间阶段提前舍入。
12. 评分结果必须包含策略及算法版本。
13. 阻断结果不得伪装为正式分数。
14. 所有正式评分必须能够追溯到原始测量结果与证据。
15. 所有算法变化必须通过回归验证。

### 最终目标

建立一套数学定义清晰、业务语义明确、结果可靠、能够复核和持续演进的评分引擎。

UXQ 的评分不能只回答一个产品得了多少分，更必须回答：

- 这个分数由什么测量结果产生？
- 每个指标如何转换为标准化评分？
- 指标权重如何分配？
- 维度得分如何计算？
- 全局覆盖率是否充分？
- 哪些数据缺失？
- 为什么能够或不能产生正式评分？
- 不同版本的分数是否可以比较？

**最终目标：让 UXQ 的每一个评分结果都具有明确的计算依据、完整的数据质量约束和可验证的数学确定性。**

---

**文档结束**
