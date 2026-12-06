# UXQ-IMP-01-03：缺失数据处理与评分完整性规范

**文档编号**：UXQ-IMP-01-03  
**文档名称**：缺失数据处理与评分完整性规范  
**英文名称**：Missing Data Handling and Scoring Integrity Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：数据治理规范 / 评分完整性规范 / 核心领域规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 的评价流程依赖多个指标产生测量结果。

在实际评价过程中，并非所有指标都一定能够获得有效数据。

例如：

- 某些指标尚未执行测量。
- 某些页面状态无法访问。
- 某些测量过程发生异常。
- 某些指标不适用于当前产品。
- 某些测量结果不满足有效性要求。
- 某些数据因评价策略被排除。
- 某些指标在特定条件下允许采用经过明确验证的估计方法。

如果不区分这些情况，评分引擎就可能出现：

1. 未测量数据被当作零分。
2. 测量失败被错误解释为产品质量差。
3. 不适用指标被计入覆盖率分母。
4. 有效数据被错误排除。
5. 缺失值被隐式插补。
6. 排除指标导致评价覆盖率虚高。
7. 插补数据被误认为真实测量结果。
8. 报告只展示最终分数，不披露数据完整性。
9. 历史评分无法追溯当时的数据处理方式。

这些问题会直接影响 UXQ 评分的正确性和可信度。

### 1.2 文档目标

本规范建立完整的 Missing Data Governance 机制，定义：

1. 缺失数据的领域概念。
2. 数据适用性与测量状态的分离模型。
3. 缺失原因分类体系。
4. 缺失数据生命周期。
5. 缺失值处理策略。
6. 指标排除机制。
7. 数据插补机制及限制。
8. 评分完整性计算。
9. 数据覆盖率与评分覆盖率。
10. 缺失数据对评价结果的影响。
11. 历史数据兼容性。
12. 测试与验收要求。

### 1.3 核心目标

使 UXQ 能够明确回答：

- 数据是否应该被测量？
- 为什么没有获得测量结果？
- 测量是否真正失败？
- 当前数据是否有效？
- 哪些数据可以参与评分？
- 哪些数据允许被排除？
- 哪些数据可以采用插补方法？
- 插补结果是否可信？
- 缺失数据对最终评分产生什么影响？

### 1.4 适用范围

适用于：

- Measurement。
- Metrics。
- Scoring。
- Evidence。
- Execution。
- Diagnostic。
- Regression。
- Reporting。
- Contracts。
- CLI。
- Inspector。

---

## 2. 核心设计原则

### 2.1 状态正交原则

指标适用性、测量状态和评分处理状态属于不同的领域概念。

必须分别建模。

不能将以下情况全部放进一个相互混淆的状态枚举：

- 不适用。
- 未测量。
- 测量失败。
- 数据无效。
- 主动排除。
- 插补完成。

### 2.2 原始数据保留原则

原始测量数据必须独立保存。

不得通过插补、标准化、排除等过程直接覆盖原始输入。

### 2.3 缺失不等于失败原则

没有获得测量结果，并不必然意味着产品存在 UX 问题。

例如：

- 自动化环境无法访问页面，不等于页面不可访问。
- 测量超时，不等于真实用户操作一定超时。
- 测试设备不支持某种输入方式，不等于产品不支持该输入方式。

必须区分测量系统的问题与被评价产品的问题。

### 2.4 不适用优先独立判断原则

只有经过适用性判断并提供理由的指标，才能被认定为 NOT_APPLICABLE。

不得利用不适用状态隐藏测量失败或缺失数据。

### 2.5 排除必须披露原则

排除指标不能被静默删除。

必须记录排除原因、责任主体和对覆盖率的影响。

### 2.6 插补必须显式原则

任何插补都必须使用正式登记的算法。

不得通过默认值填充实现所谓的插补。

### 2.7 实测优先原则

真实有效测量数据优先于估计数据。

在不存在充分方法依据时，应保留缺失状态，而不是生成估计分数。

### 2.8 可信度透明原则

采用插补或排除策略后，必须明确披露：

- 实测数据比例。
- 缺失数据比例。
- 插补数据比例。
- 排除数据比例。
- 评价覆盖率。
- 剩余数据完整性风险。

### 2.9 保守评分原则

缺失数据不能在没有证据的情况下提高评价结果。

如果无法确认缺失数据对评分的影响，应当降低评价完整性等级，而不是默认采用有利于被评价对象的处理方式。

---

## 3. 缺失数据领域模型

### 3.1 核心模型

建立三个相互独立的状态维度：

1. Applicability Status：指标适用性状态。
2. Measurement Status：测量状态。
3. Scoring Disposition：评分处理状态。

三者共同描述一个指标在当前评价中的实际情况。

```text
Metric Evaluation State
          |
          +--------------------------+
          |                          |
          v                          v
 Applicability Status       Measurement Status
          |                          |
          |                          |
          +------------+-------------+
                       |
                       v
               Scoring Disposition
                       |
                       v
                Scoring Result
```

### 3.2 Applicability Status

用于回答指标是否适用于当前评价对象。

支持：

| 状态           | 含义           |
| -------------- | -------------- |
| APPLICABLE     | 指标适用       |
| NOT_APPLICABLE | 指标不适用     |
| UNDETERMINED   | 适用性尚未确定 |

要求：

- APPLICABLE 指标进入正常测量流程。
- NOT_APPLICABLE 指标不进入适用指标的覆盖率分母。
- UNDETERMINED 不得直接从覆盖率计算中排除。

UNDETERMINED 必须在正式评价完成前解决，或者触发评价限制。

### 3.3 Measurement Status

用于描述测量过程及测量结果的状态。

支持：

| 状态               | 含义           |
| ------------------ | -------------- |
| NOT_STARTED        | 尚未开始       |
| PENDING            | 等待执行       |
| NOT_MEASURED       | 未获得测量结果 |
| MEASURED           | 已获得测量结果 |
| MEASUREMENT_FAILED | 测量执行失败   |
| INVALID            | 测量结果无效   |

其中：

**NOT_MEASURED**

表示没有实际获得测量数据，但不一定发生了执行异常。

例如：测量任务尚未执行或测量范围未完成。

**MEASURED**

表示已经获得原始测量数据，但不自动代表该数据已通过有效性验证。

**MEASUREMENT_FAILED**

表示测量过程发生了可以识别的执行失败。

**INVALID**

表示测量结果不符合指标定义的数据有效性要求。

例如：数据格式错误、数值超出合法范围或缺少必要字段。

### 3.4 Scoring Disposition

用于描述一个指标最终如何进入评分计算。

支持：

| 状态         | 含义                     |
| ------------ | ------------------------ |
| PENDING      | 尚未确定处理方式         |
| INCLUDED     | 使用有效实测数据参与评分 |
| EXCLUDED     | 按正式策略排除           |
| IMPUTED      | 使用正式插补结果参与评分 |
| BLOCKED      | 无法参与评分，触发阻断   |
| NOT_SCORABLE | 指标不具备可评分条件     |

注意：

EXCLUDED 与 NOT_APPLICABLE 不是同一概念。

NOT_APPLICABLE 表示该指标在当前评价范围内不适用。

EXCLUDED 表示指标原本适用，但依据明确的评分或治理规则不参与当前评分计算。

EXCLUDED 不应自动从覆盖率分母中删除。

### 3.5 三维状态组合示例

| 适用性         | 测量状态           | 评分处理     | 解释                   |
| -------------- | ------------------ | ------------ | ---------------------- |
| APPLICABLE     | MEASURED           | INCLUDED     | 有效实测数据参与评分   |
| APPLICABLE     | NOT_MEASURED       | BLOCKED      | 尚未测量               |
| APPLICABLE     | MEASUREMENT_FAILED | BLOCKED      | 测量失败               |
| APPLICABLE     | INVALID            | BLOCKED      | 数据无效               |
| NOT_APPLICABLE | NOT_STARTED        | NOT_SCORABLE | 当前评价不适用         |
| APPLICABLE     | MEASURED           | EXCLUDED     | 有数据，但按策略排除   |
| APPLICABLE     | NOT_MEASURED       | IMPUTED      | 使用经过批准的插补数据 |
| UNDETERMINED   | NOT_STARTED        | BLOCKED      | 适用性未确定           |

上述状态组合必须受到合法性校验，不能允许任意组合。

---

## 4. 缺失原因分类体系

### 4.1 定义

每一个未获得有效实测数据的指标，都必须尽可能记录 Missing Reason。

缺失原因描述的是数据为什么没有获得，而不是简单描述当前状态。

### 4.2 缺失原因枚举

#### MR01：测量未执行

`NOT_EXECUTED`

原因：

- 测量任务尚未执行。
- 评价流程中断。
- 指标未加入本次执行计划。

#### MR02：执行环境限制

`ENVIRONMENT_LIMITATION`

原因：

- 浏览器不支持必要功能。
- 测试环境不具备指定设备能力。
- 环境无法提供必要输入方式。
- 资源权限受限。

#### MR03：访问限制

`ACCESS_RESTRICTION`

原因：

- 页面无法访问。
- 访问授权不足。
- 网络资源不可用。
- 测试账号权限不足。

#### MR04：测量工具失败

`MEASUREMENT_TOOL_FAILURE`

原因：

- 测量适配器异常。
- 自动化工具异常。
- 采集过程超时。
- 测量组件运行失败。

#### MR05：目标系统状态异常

`TARGET_SYSTEM_FAILURE`

原因：

- 目标页面无法正常运行。
- 目标服务异常。
- 交互流程中断。
- 目标系统返回异常数据。

需要注意，目标系统异常本身可能是 UX 或可靠性评价的重要证据，不能一概从评分中排除。

#### MR06：数据质量问题

`DATA_QUALITY_FAILURE`

原因：

- 数据格式错误。
- 数据结构缺失。
- 数据不完整。
- 数据校验失败。
- 数据来源不可信。

#### MR07：指标不适用

`NOT_APPLICABLE_REASON`

原因：

- 指标对应的功能不存在。
- 当前产品形态不具备该评价对象。
- 评价任务不包含相关使用场景。
- 指标的适用条件不满足。

此类原因必须与 NOT_APPLICABLE 状态一起使用。

#### MR08：人为排除

`MANUAL_EXCLUSION`

原因：

- 评价人员决定排除。
- 项目范围限制。
- 数据授权限制。
- 专项评价约束。

必须记录排除依据和责任主体。

#### MR09：证据不足

`INSUFFICIENT_EVIDENCE`

原因：

- 测量结果缺少必要证据。
- 数据来源无法验证。
- 测量过程不可复现。
- 证据与指标不匹配。

#### MR10：其他原因

`OTHER`

必须填写说明，不能使用空泛的 OTHER 替代可识别的具体原因。

### 4.3 原因分类要求

每个 Missing Reason 至少包含：

- Reason Code。
- Reason Description。
- Detection Source。
- Occurred At。
- Affected Metric。
- Supporting Evidence。
- Recoverability。
- Suggested Action。

### 4.4 可恢复性

缺失原因还应标记：

| 类型                      | 含义                 |
| ------------------------- | -------------------- |
| RECOVERABLE               | 可以通过重新测量恢复 |
| CONDITIONALLY_RECOVERABLE | 满足条件后可以恢复   |
| NON_RECOVERABLE           | 当前评价任务无法恢复 |
| UNKNOWN                   | 暂时不能判断         |

对于 RECOVERABLE，系统应允许重新执行测量。

---

## 5. 缺失数据机制分类

### 5.1 统计学意义上的缺失机制

当 UXQ 使用统计数据或用户研究数据时，可以描述缺失机制。

包括：

- MCAR：Missing Completely At Random。
- MAR：Missing At Random。
- MNAR：Missing Not At Random。
- UNKNOWN：缺失机制未知。

### 5.2 MCAR

表示数据缺失与观测数据及未观测数据均没有已知系统关系。

只有具有适当统计依据时，才能标记为 MCAR。

### 5.3 MAR

表示数据缺失与已经观测到的变量存在关联，但在给定这些变量后，与未观测值不存在额外的系统关联。

### 5.4 MNAR

表示数据缺失仍然与未观测到的值存在关联。

例如，用户可能因为任务困难而中途退出，导致后续体验评价数据缺失。

这种缺失可能具有重要的评价意义。

### 5.5 UNKNOWN

当缺乏充分证据判断缺失机制时，必须使用 UNKNOWN。

禁止仅根据缺失比例或缺失原因描述就自动推断 MCAR、MAR 或 MNAR。

### 5.6 UXQ 使用约束

统计缺失机制属于可选的高级元数据。

并非所有自动化测量结果都适合进行 MCAR、MAR 或 MNAR 判断。

对于普通浏览器指标，优先记录具体的测量和执行失败原因，不应强行套用统计学缺失机制模型。

---

## 6. 缺失数据生命周期

### 6.1 状态流转

```text
Metric Planned
      |
      v
Applicability Assessment
      |
      +-------------------------+
      |                         |
      v                         v
  APPLICABLE              NOT_APPLICABLE
      |                         |
      v                         v
Measurement Execution       Finalized
      |
      +-----------------------------+
      |             |               |
      v             v               v
  MEASURED     NOT_MEASURED    MEASUREMENT_FAILED
      |             |               |
      v             +-------+-------+
 Data Validation            |
      |                     v
      |               Missing Analysis
      |                     |
      v                     v
  VALID / INVALID     Recovery / Exclusion
      |                     |
      v                     v
Scoring Disposition    Scoring Disposition
      |                     |
      +----------+----------+
                 |
                 v
            Scoring
                 |
                 v
           Final Result
```

### 6.2 适用性判定

适用性应尽可能在测量执行前完成。

如果运行期间发现原有适用性判断不正确，需要记录：

- 原有判断。
- 修改后的判断。
- 修改原因。
- 操作主体。
- 修改时间。
- 相关证据。

### 6.3 测量执行

测量过程必须产生 Measurement Execution Record。

成功、失败和未测量都应有相应的执行记录。

不能因为没有生成 MetricResult 就完全丢失测量失败信息。

### 6.4 数据验证

对于已产生的测量结果，必须执行：

- 数据类型验证。
- 数值范围验证。
- 单位验证。
- 必需字段验证。
- 证据关联验证。
- 时间与环境一致性检查。

验证失败后，状态必须转为 INVALID。

### 6.5 评分处理

只有通过数据验证的实测结果，才能直接设置为 INCLUDED。

其他状态必须经过正式缺失处理策略决定后续行为。

---

## 7. Missing Data Policy

### 7.1 策略目标

Missing Data Policy 用于规定不同缺失状态下的处理方式。

它不负责改变原始测量数据，只定义评分时的处理方法和完整性约束。

### 7.2 策略类型

本规范定义以下策略：

| 策略         | 标识                    | 行为                 |
| ------------ | ----------------------- | -------------------- |
| 排除并披露   | EXCLUDE_WITH_DISCLOSURE | 不参与评分，披露缺失 |
| 阻断评分     | BLOCK_SCORING           | 阻止对应评分         |
| 重新测量     | RETRY_MEASUREMENT       | 重新执行测量         |
| 指定方法插补 | IMPUTE_WITH_METHOD      | 使用正式插补方法     |
| 人工复核     | REQUIRE_MANUAL_REVIEW   | 由人工决定后续处理   |

### 7.3 默认策略

UXQ 默认采用：

`EXCLUDE_WITH_DISCLOSURE`

对于没有有效数据、没有正式插补定义的指标：

- 不参与 Metric Score 计算。
- 不增加实测覆盖率。
- 保留在适用指标范围内。
- 记录缺失原因。
- 对相关维度覆盖率产生影响。

### 7.4 必要指标

如果指标被标记为 REQUIRED：

- 无有效实测数据时，默认阻断相关维度评分。
- 不允许仅通过 EXCLUDE_WITH_DISCLOSURE 忽略。
- 只有专项策略明确允许，且经过批准的替代机制有效时，才能解除阻断。

### 7.5 必要维度

如果一个必要维度由于缺失数据无法满足评分条件，必须阻断 Overall Score。

不得只因为其他维度分数较高而继续产生完整总体评分。

---

## 8. 排除机制

### 8.1 排除定义

EXCLUDED 表示一个本来适用于评价范围的指标，没有使用其原始测量结果参与评分。

排除不改变其适用性。

### 8.2 排除类型

支持：

- POLICY_EXCLUSION：根据策略排除。
- QUALITY_EXCLUSION：数据质量不满足要求。
- MANUAL_EXCLUSION：人工决定排除。
- DUPLICATE_EXCLUSION：重复数据排除。
- INVALID_CONTEXT：执行环境不符合评价条件。

### 8.3 排除约束

每项排除必须记录：

1. Metric ID。
2. 原始测量状态。
3. 排除类型。
4. 排除原因。
5. 排除依据。
6. 操作主体。
7. 操作时间。
8. 关联证据。
9. 是否可以恢复。

### 8.4 排除与覆盖率

排除指标不能自动从覆盖率分母中删除。

例如：

| Metric | 权重 | 状态     |
| ------ | ---: | -------- |
| M01    |   40 | INCLUDED |
| M02    |   30 | EXCLUDED |
| M03    |   30 | INCLUDED |

其适用指标权重仍然是 100。

实测覆盖率：

\[
C=\frac{40+30}{40+30+30}=70\%
\]

不能因为 M02 被排除，就将覆盖率变成 100%。

### 8.5 排除审批

下列情形必须进行显式人工审批：

- 必要指标被排除。
- 排除影响总体评分。
- 排除改变评价范围。
- 同一指标大量重复被排除。
- 排除可能隐藏真实产品问题。

普通自动化执行失败不得直接由执行器自行将指标认定为 NOT_APPLICABLE。

---

## 9. 重新测量与数据恢复

### 9.1 重试机制

对于可恢复的缺失情况，可以重新执行 Measurement。

例如：

- 浏览器临时异常。
- 网络请求超时。
- 测量适配器临时不可用。
- 页面加载暂时失败。

### 9.2 重试约束

重试必须设置：

- 最大重试次数。
- 重试间隔策略。
- 超时限制。
- 重试原因。
- 重试执行记录。
- 失败终止条件。

禁止无限重试。

### 9.3 结果选择

同一个 Metric 的多次测量结果必须具有明确的关联关系。

不得简单使用最后一次执行结果覆盖所有历史记录。

Metric Scoring 应依据预先定义的结果选择策略，例如：

- FIRST_VALID_RESULT。
- LATEST_VALID_RESULT。
- AGGREGATED_VALID_RESULTS。
- MANUAL_SELECTION。

选择策略必须明确其适用条件。

### 9.4 重试结果与证据

重新测量成功后：

- 保留原有失败记录。
- 保留原始失败原因。
- 新建测量结果。
- 关联新证据。
- 更新当前评分处理状态。

不得删除原始失败记录来制造一次成功的执行历史。

---

## 10. 插补机制

### 10.1 插补定义

Imputation 是采用具有明确统计或领域依据的方法，对缺失数据进行估计，并生成独立于实测数据的估计结果。

插补不是简单的默认值填充。

### 10.2 使用原则

UXQ 默认不启用插补。

只有满足以下条件时，才能使用插补：

1. 指标具有明确的数据定义。
2. 插补方法经过正式批准。
3. 插补输入具有充分的数据依据。
4. 插补适用条件得到验证。
5. 插补误差具有评估依据。
6. 插补结果能够独立追溯。
7. 插补对评分的影响可量化。
8. 实测覆盖率仍然被独立披露。

### 10.3 禁止的插补方式

禁止：

- 默认填充 0。
- 默认填充 100。
- 无依据填充平均分。
- 直接复制相邻指标分数。
- 使用当前维度平均分替代缺失指标。
- 使用其他维度的评分替代当前指标。
- 由 AI 无依据生成测量值。
- 将插补值伪装为实测值。

### 10.4 可考虑的插补方法

在适当的数据条件下，可以评估：

| 方法                    | 适用方向                             |
| ----------------------- | ------------------------------------ |
| Mean Imputation         | 满足条件的近似连续数据               |
| Median Imputation       | 具有合理稳健性依据的连续数据         |
| Regression Imputation   | 有足够观测变量和模型验证的数据       |
| Multiple Imputation     | 适合统计推断的缺失数据               |
| Domain-based Estimation | 具有明确业务模型和经验验证的领域数据 |

上述方法不代表已经获得 UXQ 插补能力认证。

不同方法必须按照具体指标的数据特征进行评估。

尤其对于用户满意度、主观体验、任务成功率等指标，不能未经验证就用统计插补代替真实用户反馈。

### 10.5 插补算法注册

所有允许使用的插补算法必须进入统一目录。

每个算法至少定义：

- ImputationMethodId。
- MethodVersion。
- Description。
- InputRequirements。
- ApplicabilityConditions。
- ExclusionConditions。
- Parameters。
- ExpectedErrorCharacteristics。
- ValidationEvidence。
- ApprovalStatus。

没有正式注册的方法不得用于生产评分。

### 10.6 插补结果模型

插补结果必须单独保存：

```typescript
interface ImputationResult {
  imputationId: string;

  metricId: string;

  sourceMissingResultId: string;

  methodId: string;
  methodVersion: string;

  algorithmVersion: string;

  inputReferences: string[];

  estimatedValue: unknown;

  uncertainty?: {
    lowerBound?: number;
    upperBound?: number;
    confidenceLevel?: number;
  };

  validationReferences: string[];

  createdAt: string;
}
```

其中，`estimatedValue` 必须根据 Metric 的真实数据类型进行校验。

不确定性字段是否适用，取决于具体算法，不能强制给所有插补方法虚构置信区间。

### 10.7 插补结果状态

插补结果使用：

- GENERATED。
- VALIDATED。
- REJECTED。
- SUPERSEDED。

只有 VALIDATED 的插补结果才可以在已批准策略下参与评分。

### 10.8 实测覆盖率与插补覆盖率

必须分别统计：

- Observed Coverage：有效实测数据覆盖率。
- Imputed Coverage：通过插补补充的适用数据权重比例。
- Scoring Coverage：实际具有可用评分数据的权重覆盖率。

其中：

\[
C_{observed}
=

\frac{W_{observed}}{W_{applicable}}
\]

\[
C_{imputed}
=

\frac{W_{imputed}}{W_{applicable}}
\]

\[
C_{scoring}
=

\frac{W_{observed}+W_{imputed}}{W_{applicable}}
\]

以上公式以适用指标之间互斥的最终数据状态为前提，同一指标权重不能被重复计算。

关键要求：

**插补可以提高评分数据的可用程度，但不能增加真实测量覆盖率。**

因此，Minimum Coverage 默认校验 Observed Coverage，而不是仅仅校验 Scoring Coverage。

若特定评价类型要允许插补满足正式评分资格，必须另行定义最低实测覆盖率和插补比例上限。

### 10.9 插补敏感性分析

正式启用插补的评分策略，应当尽可能提供：

- 原始实测数据评分。
- 插补数据参与后的评分。
- 两者的差异。
- 插补数据贡献比例。
- 插补不确定性。
- 对质量等级的影响。

如果插补对最终等级产生显著影响，必须在报告中显著披露。

### 10.10 当前版本实施要求

UXQ 当前改进阶段优先实现：

`EXCLUDE_WITH_DISCLOSURE`

`IMPUTE_WITH_METHOD` 暂不作为默认可用能力。

只有插补算法注册、验证、结果存储和评分隔离能力完整实现之后，才允许启用对应的插补策略。

---

## 11. 评分完整性模型

### 11.1 完整性定义

Scoring Integrity 表示评分结果的数据基础是否充分、有效和可追溯。

它不是一个简单的覆盖率数值，而是由多个数据质量因素共同构成。

### 11.2 完整性组成

包括：

1. 数据适用性明确程度。
2. 有效实测数据比例。
3. 插补数据比例。
4. 排除数据比例。
5. 数据有效性。
6. 证据完整性。
7. 必要指标完成情况。
8. 维度评分完整性。
9. 版本一致性。
10. 评分过程完整性。

### 11.3 完整性状态

采用：

| 状态               | 含义                                 |
| ------------------ | ------------------------------------ |
| COMPLETE           | 适用范围内全部计划数据均有效         |
| ACCEPTABLE_PARTIAL | 存在缺失，但满足评分完整性门禁       |
| DEGRADED           | 数据质量下降，允许有限评价但必须披露 |
| BLOCKED            | 不满足正式评分条件                   |
| INVALID            | 数据或评分过程存在完整性错误         |

### 11.4 COMPLETE

满足：

- 所有适用的必要指标均有效。
- 所有适用的计划指标均获得有效实测数据。
- 不存在未解决的关键数据质量问题。
- 所有必要证据完整。

### 11.5 ACCEPTABLE_PARTIAL

满足：

- 存在非必要指标缺失或排除。
- 全局和维度最低实测覆盖率达标。
- 所有必要指标有效。
- 所有必要维度可以评分。
- 不存在关键完整性错误。

### 11.6 DEGRADED

适用于：

- 存在需要披露的数据限制。
- 存在经过批准的插补数据。
- 存在少量证据完整性限制。
- 评分仍然满足正式计算要求。

DEGRADED 结果必须明确披露其可信度限制。

### 11.7 BLOCKED

出现以下情况时：

- 必要指标缺失。
- 全局覆盖率不足。
- 必要维度被阻断。
- 插补超出允许限制。
- 关键数据来源无法验证。

此时不得形成正式 Overall Score。

### 11.8 INVALID

出现：

- 数据关联错误。
- 重复计分。
- 非法覆盖率计算。
- 插补数据被伪装为实测数据。
- 评分使用错误版本的策略或目录。
- 关键证据被篡改或丢失。

应当判定评分结果无效，而不是仅仅降低完整性等级。

---

## 12. 数据覆盖率治理

### 12.1 覆盖率分类

UXQ 必须区分：

| 覆盖率                 | 含义                     |
| ---------------------- | ------------------------ |
| Applicability Coverage | 适用性判断完成程度       |
| Observed Coverage      | 有效实测数据覆盖程度     |
| Imputed Coverage       | 插补数据覆盖程度         |
| Scoring Coverage       | 可用于评分的数据覆盖程度 |
| Evidence Coverage      | 必要证据完整程度         |

各覆盖率必须有独立计算定义。

### 12.2 适用性覆盖率

\[
C_a=
\frac{
W_{determined}
}{
W_{planned}
}
\]

其中，已明确为 APPLICABLE 或 NOT_APPLICABLE 的指标权重进入分子。

UNDETERMINED 指标不进入分子。

### 12.3 实测覆盖率

\[
C_o=
\frac{
W_{valid\ observed}
}{
W_{applicable}
}
\]

其中，只有通过测量有效性验证的真实观测数据进入分子。

### 12.4 插补覆盖率

\[
C_i=
\frac{
W_{validated\ imputed}
}{
W_{applicable}
}
\]

仅统计获得批准且通过验证的插补数据。

### 12.5 评分覆盖率

\[
C_s=
\frac{
W_{valid\ observed}+W_{validated\ imputed}
}{
W_{applicable}
}
\]

排除数据不计入分子。

### 12.6 证据覆盖率

\[
C_e=
\frac{
W_{evidence\ satisfied}
}{
W_{evidence\ required}
}
\]

证据覆盖率按照指标定义的必要证据要求计算，不应将非必要证据与必要证据混为一谈。

### 12.7 覆盖率展示

报告不得只展示一个笼统的 Coverage 百分数。

至少应当展示：

- 适用性覆盖率。
- 实测覆盖率。
- 评分覆盖率。
- 必要指标完成情况。
- 证据完整性。
- 缺失数据数量。
- 排除数据数量。

---

## 13. 缺失数据与评分引擎集成

### 13.1 输入处理

Scoring 接收输入后，必须首先识别数据状态。

不得直接对所有 MetricResult 调用加权平均。

### 13.2 评分资格判定

指标参与评分必须满足：

1. APPLICABLE。
2. 测量结果有效，或者存在经过批准的插补结果。
3. 评分定义有效。
4. 评分处理策略允许参与。
5. 权重有效。
6. 证据满足相应要求。

### 13.3 评分处理流程

```text
Metric Result
      |
      v
Applicability Validation
      |
      +--------------------------+
      |                          |
      v                          v
NOT_APPLICABLE              APPLICABLE
      |                          |
      v                          v
Exclude from Scope        Measurement Validation
                                 |
                  +--------------+--------------+
                  |              |              |
                  v              v              v
                VALID         MISSING         INVALID
                  |              |              |
                  v              v              v
               INCLUDE      Missing Policy    Recovery
                                 |
                  +--------------+--------------+
                  |              |              |
                  v              v              v
               EXCLUDE         IMPUTE         BLOCK
                  |              |              |
                  +--------------+--------------+
                                 |
                                 v
                        Coverage Calculation
                                 |
                                 v
                         Scoring Eligibility
                                 |
                                 v
                         Dimension / Overall
```

### 13.4 评分策略协作

UXQ-IMP-01-02 定义的：

- Global Minimum Coverage。
- Dimension Minimum Coverage。
- Required Metric。
- Required Dimension。

必须与本规范定义的缺失数据状态共同使用。

### 13.5 不允许的情况

禁止：

- 把 NOT_MEASURED 当成零分。
- 把 MEASUREMENT_FAILED 当成零分。
- 将 INVALID 数据直接参与评分。
- 将 EXCLUDED 指标从覆盖率分母中无条件删除。
- 将 NOT_APPLICABLE 与 MEASUREMENT_FAILED 混淆。
- 将 IMPUTED 结果作为 Observed Coverage。
- 将插补结果覆盖原始测量值。
- 在必要指标缺失时生成完整评分。

---

## 14. 领域数据契约

### 14.1 Metric Evaluation State

建议采用以下目标契约：

```typescript
type ApplicabilityStatus = 'APPLICABLE' | 'NOT_APPLICABLE' | 'UNDETERMINED';

type MeasurementStatus =
  'NOT_STARTED' | 'PENDING' | 'NOT_MEASURED' | 'MEASURED' | 'MEASUREMENT_FAILED' | 'INVALID';

type ScoringDisposition =
  'PENDING' | 'INCLUDED' | 'EXCLUDED' | 'IMPUTED' | 'BLOCKED' | 'NOT_SCORABLE';

interface MetricEvaluationState {
  metricId: string;

  applicabilityStatus: ApplicabilityStatus;

  measurementStatus: MeasurementStatus;

  scoringDisposition: ScoringDisposition;

  missingReason?: MissingReason;

  exclusion?: ExclusionRecord;

  imputationReference?: string;

  stateVersion: string;
}
```

### 14.2 MissingReason

```typescript
interface MissingReason {
  reasonCode: string;

  description: string;

  category:
    'EXECUTION' | 'ENVIRONMENT' | 'ACCESS' | 'DATA_QUALITY' | 'SCOPE' | 'EVIDENCE' | 'OTHER';

  recoverability: 'RECOVERABLE' | 'CONDITIONALLY_RECOVERABLE' | 'NON_RECOVERABLE' | 'UNKNOWN';

  detectedAt: string;

  evidenceReferences: string[];
}
```

### 14.3 ExclusionRecord

```typescript
interface ExclusionRecord {
  exclusionId: string;

  metricId: string;

  exclusionType: string;

  reason: string;

  approvedBy?: string;

  approvedAt?: string;

  policyReference?: string;

  evidenceReferences: string[];
}
```

### 14.4 Completeness Result

```typescript
interface ScoringCompletenessResult {
  evaluationId: string;

  status: 'COMPLETE' | 'ACCEPTABLE_PARTIAL' | 'DEGRADED' | 'BLOCKED' | 'INVALID';

  applicabilityCoverage: number;

  observedCoverage: number;

  imputedCoverage: number;

  scoringCoverage: number;

  evidenceCoverage: number;

  missingMetricIds: string[];

  excludedMetricIds: string[];

  imputedMetricIds: string[];

  blockedMetricIds: string[];

  issues: string[];
}
```

### 14.5 契约要求

以上为目标领域模型。

与现有 UXQ Schema 整合时，必须执行：

- 现有字段映射。
- 状态枚举兼容。
- JSON Schema 验证。
- TypeScript 类型生成。
- 运行时状态合法性校验。
- 旧版本数据转换。

不得同时保留两套具有相同职责的权威状态模型。

---

## 15. 缺失数据审计与追溯

### 15.1 审计目标

所有缺失数据处理行为必须可以追溯。

### 15.2 必须记录的事件

包括：

- Applicability Determined。
- Measurement Started。
- Measurement Failed。
- Measurement Completed。
- Data Validation Failed。
- Missing Data Identified。
- Measurement Retried。
- Data Excluded。
- Imputation Generated。
- Imputation Validated。
- Scoring Blocked。
- Scoring Resumed。

### 15.3 审计记录

每条审计记录至少包含：

- Event ID。
- Evaluation ID。
- Metric ID。
- Event Type。
- Previous State。
- New State。
- Event Time。
- Actor。
- Reason。
- Evidence References。

### 15.4 历史状态

不能只保存最终状态。

必须能够恢复一个指标在整个评价过程中经历的主要状态变化。

例如：

```text
NOT_STARTED
    |
    v
MEASUREMENT_FAILED
    |
    v
RETRY_STARTED
    |
    v
MEASURED
    |
    v
VALID
    |
    v
INCLUDED
```

原始失败记录必须保留。

---

## 16. 报告与诊断集成

### 16.1 Reporting

正式评价报告必须披露：

- 实测指标数量。
- 未测量指标数量。
- 测量失败指标数量。
- 无效指标数量。
- 不适用指标数量。
- 排除指标数量。
- 插补指标数量。
- 实测覆盖率。
- 评分覆盖率。
- 评分完整性状态。

### 16.2 缺失原因展示

不能把所有缺失统一显示为“数据不足”。

必须根据实际原因展示：

- 未执行。
- 访问失败。
- 环境限制。
- 测量工具失败。
- 目标系统异常。
- 数据质量问题。
- 证据不足。
- 人工排除。

### 16.3 Diagnostic

缺失数据本身有时也可能是重要发现。

例如：

某个关键交互在自动化过程中反复无法完成，不应简单地只产生一个 Measurement Failed 状态。

需要分析失败是否源于：

- 测量工具限制。
- 环境配置。
- 目标产品行为。
- 产品自身可访问性问题。
- 用户任务无法完成。

诊断时必须区分这些可能性。

### 16.4 不确定性表达

在数据不足的情况下，Diagnostic 应当允许表达：

- 证据不足。
- 结论不确定。
- 无法确认问题。
- 需要重新测量。
- 需要人工复核。

不得把缺失数据直接转换成确定的 UX 缺陷。

---

## 17. 回归评价与历史数据处理

### 17.1 缺失数据状态比较

Regression 必须比较两次评价中的：

- 指标适用性状态。
- 测量状态。
- 缺失原因。
- 排除状态。
- 插补状态。
- 数据覆盖率。
- 评分完整性。

### 17.2 禁止直接比较的情况

出现以下情况时，应标记结果不可直接比较：

- 一次是实测数据，另一次主要使用插补数据。
- 两次评价的适用指标集合不一致。
- 必要指标缺失情况不同。
- 缺失处理策略变化。
- 评分覆盖率未达到要求。
- 数据来源或环境发生重大变化。

### 17.3 历史结果保留

必须保留：

- 原始测量值。
- 原始缺失状态。
- 原始缺失原因。
- 原始排除记录。
- 原始插补记录。
- 当时使用的处理策略版本。
- 当时的评分结果。

新版本策略不得直接修改历史评价的缺失处理过程。

### 17.4 历史迁移

对于历史数据，如果无法判断缺失原因：

- 保留原有状态。
- 将无法确定的信息标记为 UNKNOWN。
- 不得推测填充原因。
- 通过兼容映射恢复可读取的领域模型。

---

## 18. 测试规范

### 18.1 State Model Tests

必须覆盖：

- APPLICABLE。
- NOT_APPLICABLE。
- UNDETERMINED。
- NOT_MEASURED。
- MEASUREMENT_FAILED。
- INVALID。
- INCLUDED。
- EXCLUDED。
- IMPUTED。
- BLOCKED。

同时测试所有不允许的状态组合。

### 18.2 Missing Reason Tests

必须覆盖：

- 原因代码有效性。
- 原因描述非空。
- 可恢复性。
- 证据引用。
- 未知原因处理。
- 原因状态与测量状态一致性。

### 18.3 Coverage Integrity Tests

必须覆盖：

| 数据状态           | 适用分母             | 实测覆盖分子 | 评分覆盖分子 |
| ------------------ | -------------------- | ------------ | ------------ |
| INCLUDED           | 是                   | 是           | 是           |
| NOT_MEASURED       | 是                   | 否           | 否           |
| MEASUREMENT_FAILED | 是                   | 否           | 否           |
| INVALID            | 是                   | 否           | 否           |
| NOT_APPLICABLE     | 否                   | 否           | 否           |
| EXCLUDED           | 是                   | 否           | 否           |
| IMPUTED            | 是                   | 否           | 是           |
| UNDETERMINED       | 未解决前不得正式确定 | 否           | 否           |

### 18.4 Imputation Tests

如果插补能力尚未正式启用：

- `IMPUTE_WITH_METHOD` 必须被拒绝或标记为 UNSUPPORTED。
- 未注册算法不得执行。
- 未验证插补结果不得参与评分。
- 插补结果不能修改原始测量数据。

启用后还必须测试：

- 算法注册。
- 算法版本。
- 参数验证。
- 适用范围。
- 不确定性记录。
- 插补结果有效性。
- 实测覆盖率不被提高。
- 插补敏感性分析。

### 18.5 Exclusion Tests

必须覆盖：

- 人工排除。
- 策略排除。
- 必要指标排除。
- 无审批排除。
- 排除原因缺失。
- 排除导致覆盖率变化。
- 排除记录不可删除。

### 18.6 Regression Tests

必须覆盖：

- 实测结果变为缺失。
- 缺失结果恢复为实测。
- 缺失改为排除。
- 排除改为插补。
- 插补改为真实测量。
- 适用性状态发生变化。
- 评价策略版本发生变化。

### 18.7 属性测试

建议验证：

1. 排除一个适用指标不能提高实测覆盖率。
2. 插补一个缺失指标不能提高实测覆盖率。
3. 插补指标的评分覆盖率不会超过适用范围。
4. 不适用指标不会错误降低覆盖率。
5. 未知适用性不会被自动当作不适用。
6. 缺失指标不会自动产生分数。
7. 相同缺失输入和策略产生一致结果。
8. 修改缺失原因不能篡改原始测量值。
9. 排除和插补必须具有审计记录。

---

## 19. 实施分阶段计划

### Phase 1：缺失数据状态统一

交付：

- Applicability Status。
- Measurement Status。
- Scoring Disposition。
- Missing Reason Catalog。
- 合法状态组合校验。
- 历史状态映射。

完成标准：

三类状态独立管理，所有核心模块使用统一模型。

### Phase 2：缺失处理策略

交付：

- EXCLUDE_WITH_DISCLOSURE。
- BLOCK_SCORING。
- RETRY_MEASUREMENT。
- REQUIRE_MANUAL_REVIEW。
- 排除审批。
- 缺失原因审计。

完成标准：

所有缺失数据均有明确原因和处理结果，必要指标缺失能够正确阻断评分。

### Phase 3：完整性与覆盖率治理

交付：

- Applicability Coverage。
- Observed Coverage。
- Imputed Coverage。
- Scoring Coverage。
- Evidence Coverage。
- Scoring Completeness Result。

完成标准：

实测数据、估计数据、排除数据和不适用数据完全分离。

### Phase 4：插补能力扩展

交付：

- Imputation Method Registry。
- 插补算法契约。
- 插补结果模型。
- 插补质量验证。
- 插补敏感性分析。

完成标准：

只有通过正式验证和批准的插补算法，才能在特定评价场景下参与评分。

本阶段不是首期改进的必要交付，不应为了完成系列文档而提前开放插补能力。

---

## 20. 最终规范要求

UXQ 缺失数据处理必须遵守：

1. 适用性、测量状态和评分处理状态必须分离。
2. 未测量不等于测量失败。
3. 测量失败不等于产品存在 UX 缺陷。
4. 不适用必须具有明确依据。
5. 未知适用性不能默认排除。
6. 排除适用指标不能自动提高覆盖率。
7. 插补数据不能伪装为实测数据。
8. 插补结果不得覆盖原始数据。
9. 实测覆盖率与评分覆盖率必须分离。
10. 必要指标缺失必须触发相应阻断。
11. 所有缺失数据必须具备可追溯的原因和处理记录。
12. 缺失处理策略必须版本化。
13. 历史评价结果必须保留原始缺失状态。
14. 无法验证的估计数据不得参与正式评分。
15. 任何完整性不足的评价结果都必须明确披露限制。

### 最终目标

建立一个能够正确处理不完整数据的 UX 评价体系，使 UXQ 不仅能够计算有效数据的评分，还能够识别数据何时不完整、为什么不完整、缺失带来什么限制，以及当前结果是否仍然具有足够的评价可信度。

**最终目标：让数据缺失成为可识别、可解释、可追溯、可治理的正式领域状态，而不是被评分引擎隐藏或随意填充的数据空洞。**

---

**文档结束**
