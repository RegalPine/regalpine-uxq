# UXQ-IMP-02-06：UX 回归评价与结果可比性规范

**文档编号**：UXQ-IMP-02-06  
**文档名称**：UX 回归评价与结果可比性规范  
**英文名称**：UX Regression Evaluation and Result Comparability Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：回归评价规范 / 历史结果管理规范 / 测量兼容性规范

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
- UXQ-IMP-02-04：UX Metric 测量有效性规范
- UXQ-IMP-02-05：UX 评价评分校准规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 不仅需要对单次产品体验进行评价，还需要持续评价产品在不同版本、不同时间和不同开发阶段的用户体验质量变化。

例如：

- 产品发布新版本后，任务完成效率是否下降？
- 页面布局调整后，可访问性是否退化？
- 交互流程优化后，用户错误率是否降低？
- 新增功能是否造成原有任务流程变得复杂？
- 修复某个 Finding 后，问题是否真正消失？
- 优化一个 UX 维度时，是否损害了其他维度？
- 更换浏览器或测量工具后，指标变化是否来自测量口径？
- 修改评分权重后，总分变化是否来自产品本身？

这些问题都属于 UX Regression Evaluation 的范围。

### 1.2 核心困难

UX 回归评价不能简单地比较两个 Overall Score。

例如：

```text
Evaluation A: Overall Score = 82
Evaluation B: Overall Score = 76
```

表面上看，分数降低了 6 分。

但可能存在多种原因：

1. 产品本身确实发生退化。
2. 测量协议发生变化。
3. Metric Definition 发生变化。
4. Dimension Catalog 发生变化。
5. ScoringPolicy 权重发生变化。
6. Calibration Profile 发生变化。
7. 浏览器版本或执行环境发生变化。
8. 测试任务和用户群体发生变化。
9. 样本组成发生变化。
10. 新版本评价覆盖了更多原本未被测量的内容。

因此：

**没有可比性依据的分数差异，不能直接认定为产品质量回归。**

### 1.3 规范目标

本规范建立完整的 UX Regression Framework，统一管理：

1. Evaluation Baseline。
2. Evaluation Snapshot。
3. Evaluation Run。
4. Regression Evaluation。
5. Metric-Level Comparison。
6. Subdimension-Level Comparison。
7. Dimension-Level Comparison。
8. Overall-Level Comparison。
9. Measurement Compatibility。
10. Scoring Compatibility。
11. Calibration Compatibility。
12. Context Compatibility。
13. Cross-Version Comparison。
14. Regression Detection。
15. Regression Severity。
16. Regression Threshold。
17. Improvement Verification。
18. Historical Result Preservation。
19. Regression Evidence。
20. Evaluation Reproducibility。

### 1.4 设计目标

建立以下完整流程：

```text
Baseline Evaluation
        |
        v
Evaluation Snapshot
        |
        v
New Evaluation
        |
        v
Compatibility Assessment
        |
        v
Metric-Level Comparison
        |
        v
Dimension-Level Comparison
        |
        v
Overall-Level Comparison
        |
        v
Regression Detection
        |
        v
Regression Classification
        |
        v
Evidence Review
        |
        v
Finding / Improvement Verification
        |
        v
Regression Report
```

### 1.5 适用范围

适用于：

- Web UI 版本比较。
- 产品迭代前后比较。
- UX 优化效果验证。
- Finding 修复验证。
- CI/CD 自动化质量回归。
- 浏览器兼容性评价。
- 设计系统升级评价。
- 交互流程改造评价。
- 评价模型版本升级。
- 长期 UX 质量趋势分析。

---

## 2. 核心设计原则

### 2.1 可比性优先原则

在判断回归之前，必须先判断两个评价结果是否具有足够的可比性。

没有可比性时，应输出不可直接比较或有限比较的结论。

### 2.2 产品变化与测量变化分离原则

必须区分：

- Product Change。
- Measurement Change。
- Scoring Change。
- Calibration Change。
- Context Change。
- Population Change。

不能将所有结果变化都归因于产品变化。

### 2.3 原始事实不可覆盖原则

历史 Measurement Result、Evidence 和 Evaluation Snapshot 必须保留。

新版本评价不能覆盖历史结果。

### 2.4 多层级回归原则

UX 回归必须能够在以下层级识别：

- Metric。
- Subdimension。
- Dimension。
- Overall。

不能只依赖 Overall Score 发现质量退化。

### 2.5 多维差异原则

评价差异不只是分数差异。

还应考虑：

- Measurement Value Delta。
- Score Delta。
- Coverage Delta。
- Finding Delta。
- Severity Delta。
- Evidence Delta。
- Confidence Delta。

### 2.6 统计与实际意义分离原则

统计上显著的变化，不一定具有重要的用户体验影响。

统计上未达到显著性，也不代表没有实际重要的退化。

必须同时审查统计证据和实际影响。

### 2.7 风险门禁原则

关键 UX 问题不能被总体平均分抵消。

严重任务失败、关键无障碍障碍和关键交互可靠性问题，必须继续接受 Hard Gate 管理。

### 2.8 版本明确原则

每一次回归评价都必须明确其使用的产品版本、测量定义、评分策略、校准配置和运行环境。

### 2.9 可复现原则

对于可重复执行的评价，应保留能够重新执行评价的必要条件与证据。

对于用户研究等存在自然变异的测量，应保留研究设计和样本信息，以支持合理复核。

---

## 3. 回归评价的领域模型

### 3.1 核心对象

UXQ 应明确区分以下领域对象：

| 对象                    | 说明                           |
| ----------------------- | ------------------------------ |
| Evaluation              | 一次完整评价活动               |
| Evaluation Run          | 一次具体执行                   |
| Evaluation Snapshot     | 评价结果及其依赖定义的冻结快照 |
| Evaluation Baseline     | 被选作比较基准的历史评价快照   |
| Regression Comparison   | 两个评价快照之间的比较         |
| Comparison Dimension    | 本次比较的指标或维度范围       |
| Regression Signal       | 检测到的潜在回归信号           |
| Regression Finding      | 经确认的回归问题               |
| Regression Report       | 回归评价报告                   |
| Verification Evaluation | 用于验证修复效果的新评价       |

### 3.2 Evaluation 与 Evaluation Run

Evaluation 表示一次评价任务的逻辑身份。

Evaluation Run 表示该评价任务的一次实际执行。

同一 Evaluation 可以存在多个 Run，例如：

- 初次执行。
- 失败后重新执行。
- 不同环境执行。
- 手动复核。
- 经批准的补充测量。

不同 Run 的结果不能无条件混合。

必须保留每次执行的环境、时间和状态。

### 3.3 Evaluation Snapshot

Evaluation Snapshot 是冻结的评价快照。

它必须包含：

- 评价对象身份。
- 产品版本信息。
- 评价定义版本。
- 测量结果。
- 评分结果。
- 证据引用。
- 运行环境。
- 覆盖率。
- Findings。
- 评分和校准依赖。

Snapshot 必须不可变。

### 3.4 Evaluation Baseline

Evaluation Baseline 是经过选择并批准用于比较的历史 Evaluation Snapshot。

Baseline 不等于数据库中的最近一次评价。

Baseline 必须具有明确的选择理由和适用范围。

### 3.5 Regression Comparison

Regression Comparison 用于记录两个 Snapshot 的比较结果。

至少要保存：

- Baseline Snapshot。
- Candidate Snapshot。
- Compatibility Assessment。
- Comparison Scope。
- Delta Results。
- Regression Signals。
- Approval Status。

### 3.6 Regression Signal 与 Regression Finding

Regression Signal 表示系统检测到潜在退化。

Regression Finding 表示经过证据审查和必要确认的回归问题。

不能将单纯的分数变化直接确认为 Regression Finding。

---

## 4. 回归评价层级

### 4.1 Metric-Level Regression

指标级回归。

比较同一 Metric 在两个评价快照中的测量结果和评分结果。

例如：

- Task Completion Time 增加。
- Error Count 增加。
- Accessibility Check 失败项增加。
- Interaction Reliability Score 下降。

### 4.2 Subdimension-Level Regression

子维度级回归。

比较某个子维度中的相关指标及聚合结果。

需要注意父子维度的聚合边界，遵循 UXQ-IMP-01-04。

### 4.3 Dimension-Level Regression

一级维度级回归。

比较六个一级 Dimension：

- D01：任务有效性。
- D02：操作效率。
- D03：可理解性与认知支持。
- D04：可访问性与包容性。
- D05：交互可靠性与错误恢复。
- D06：主观体验。

### 4.4 Overall-Level Regression

总体级回归。

比较两个评价快照中的 Overall Score。

但必须通过可比性审查，并且不能跳过维度级分析。

### 4.5 Finding-Level Regression

问题级回归。

关注：

- 已解决 Finding 是否重新出现。
- 原有 Finding 是否加重。
- 新 Finding 是否出现。
- Finding 是否迁移到其他页面或流程。
- 已修复问题是否产生新的副作用。

### 4.6 质量覆盖变化

回归评价还必须检查评价覆盖变化。

例如：

新评价增加了 10 个 Metric，即使 Overall Score 下降，也不能直接认为原有功能发生退化。

必须区分：

- Same Scope Comparison。
- Expanded Scope Comparison。
- Reduced Scope Comparison。

### 4.7 各级结果关系

```text
Metric Comparison
       |
       v
Subdimension Comparison
       |
       v
Dimension Comparison
       |
       v
Overall Comparison
       |
       v
Cross-Level Consistency Review
```

各层级结果必须能够向下追溯到组成数据。

---

## 5. Evaluation Baseline 基线管理

### 5.1 基线定义

Baseline 是被正式指定为比较参照的评价快照。

它用于回答：

当前评价结果相对于什么历史状态发生了变化？

### 5.2 基线类型

UXQ 至少支持：

| 类型         | 标识                 | 说明                     |
| ------------ | -------------------- | ------------------------ |
| 初始基线     | INITIAL_BASELINE     | 产品首次正式评价         |
| 发布基线     | RELEASE_BASELINE     | 正式发布版本评价         |
| 质量基线     | QUALITY_BASELINE     | 满足既定质量目标的版本   |
| 修复前基线   | PRE_FIX_BASELINE     | 某项改进实施前的评价     |
| 最近稳定基线 | LAST_STABLE_BASELINE | 最近一次被认可的稳定版本 |
| 人工指定基线 | MANUAL_BASELINE      | 经授权选择的比较参照     |
| 历史基线     | HISTORICAL_BASELINE  | 指定时间或历史版本的基线 |

### 5.3 基线选择规则

基线选择必须考虑：

- 产品版本。
- 评价范围。
- 测量定义版本。
- 评分策略。
- 校准策略。
- 运行环境。
- 质量状态。
- 评价完整性。

不能因为某次评价分数特别高，就自动选择它作为基线。

### 5.4 稳定基线

稳定基线必须满足：

- Evaluation 状态为完成。
- 必要 Measurement Result 有效。
- 关键 Evidence 完整。
- 必要覆盖率通过。
- 评分策略已确认。
- 无未处理的关键数据完整性问题。
- 运行环境符合要求。

### 5.5 多基线

同一个产品可以存在多个用途不同的 Baseline。

例如：

- 产品整体质量基线。
- 无障碍质量基线。
- 核心任务效率基线。
- 发布质量基线。

每个 Baseline 必须声明适用范围。

### 5.6 基线更新

基线更新必须创建正式记录：

- Previous Baseline。
- New Baseline。
- Change Reason。
- Approval。
- Effective Date。
- Scope。
- Impact。

不能静默替换原有基线。

### 5.7 基线保留

历史 Baseline 不得因新基线产生而自动删除。

必须保留原快照和关联的 Comparison。

---

## 6. Evaluation Snapshot 冻结规范

### 6.1 冻结目标

Snapshot 用于保存某次评价在特定时间、特定定义和特定环境下的结果。

### 6.2 Snapshot 内容

每个正式 Snapshot 至少记录：

**评价身份：**

- Snapshot ID。
- Evaluation ID。
- Evaluation Run ID。
- Product ID。
- Product Version。
- Evaluation Scope。

**产品信息：**

- Source Revision。
- Commit SHA。
- Build ID。
- Deployment ID。
- Application Version。

**评价定义：**

- Evaluation Definition Version。
- Dimension Catalog Version。
- Metric Definition Versions。
- Measurement Protocol Versions。
- Finding Template Versions。

**测量信息：**

- Measurement Method。
- Measurement Results。
- Measurement Validity Status。
- Applicability。
- Coverage。

**评分信息：**

- ScoringPolicy Version。
- Calibration Profile Versions。
- Weight Set Version。
- Threshold Set Version。
- Metric Scores。
- Dimension Scores。
- Overall Score。

**环境信息：**

- Browser。
- Browser Version。
- Operating System。
- Viewport。
- Locale。
- Network Profile。
- Execution Tool Version。
- Environment Profile。

**证据与诊断：**

- Evidence References。
- Finding References。
- Diagnostic Rules Version。
- Provenance Information。

### 6.3 Snapshot 不可变

一旦正式冻结：

- 不得覆盖原始测量结果。
- 不得修改原始评分。
- 不得替换引用的 Evidence。
- 不得静默更改版本依赖。
- 不得通过更新字段改变历史评价含义。

### 6.4 Snapshot 补充信息

发现错误或补充信息时，应通过：

- Snapshot Annotation。
- Snapshot Correction。
- New Evaluation Snapshot。

进行处理。

不得直接修改原始冻结内容。

### 6.5 快照完整性

建议为 Snapshot 生成内容摘要或受保护的完整性标识。

完整性标识必须建立在稳定序列化规则和明确的哈希范围上。

不能仅凭一个哈希值，就认定所有外部来源和原始事实都真实有效。

### 6.6 快照重现

Snapshot 应能够回答：

- 当时评价了什么？
- 使用了什么定义？
- 在什么环境执行？
- 数据来自哪里？
- 如何计算出分数？
- 使用了哪个校准版本？
- 有哪些已知限制？

---

## 7. 比较可比性 Compatibility Assessment

### 7.1 核心要求

任何 Regression Comparison 都必须先执行 Compatibility Assessment。

该步骤是回归识别的前置门禁。

### 7.2 可比性类别

建议定义四级比较能力：

| 级别       | 标识              | 含义                                     |
| ---------- | ----------------- | ---------------------------------------- |
| 直接可比   | DIRECT_COMPARABLE | 可按相同测量与评分口径直接比较           |
| 转换后可比 | TRANSFORMABLE     | 存在经过验证的转换方法                   |
| 方向性可比 | DIRECTIONAL_ONLY  | 可以识别变化方向，但不能直接比较绝对差值 |
| 不可比较   | NOT_COMPARABLE    | 缺乏足够依据支持比较                     |

### 7.3 DIRECT_COMPARABLE

满足以下条件时可以判定：

- Metric 语义相同。
- Measurement Protocol 兼容。
- 测量单位相同。
- 测量方法兼容。
- 使用情境满足比较要求。
- Scoring Definition 兼容。
- Calibration Profile 兼容。
- 比较范围相同。
- 必要数据有效。

### 7.4 TRANSFORMABLE

两个评价使用了不同版本或口径，但具有经过验证的转换规则。

例如：

- 单位转换。
- 经批准的版本映射。
- 已验证的评分尺度换算。
- 经过桥接研究验证的测量方法转换。

必须保存：

- Transformation Definition。
- Transformation Version。
- 输入版本。
- 输出版本。
- 验证依据。
- 转换误差或限制。

未经验证的转换不能用于正式回归判定。

### 7.5 DIRECTIONAL_ONLY

可以支持变化方向判断，但不足以支持直接比较数值差。

例如：

两个工具版本对某项测量使用不同采集精度，但经过审查仍然能够确认某个问题是否出现。

必须说明方向性判断的依据。

不能展示看似精确的数值下降幅度。

### 7.6 NOT_COMPARABLE

出现以下情况之一时，可能需要判定不可比较：

- 构念定义发生实质变化。
- Metric 不再表达相同测量对象。
- 测量协议发生不可转换的变化。
- 样本和使用情境差异严重。
- 评分尺度失去映射关系。
- 校准模型完全不兼容。
- 数据质量不足。
- 评价范围无法建立共同部分。

不可比较不意味着其中某次评价无效。

它只意味着不能根据现有证据直接进行所请求的差异解释。

### 7.7 分级可比性

可比性不是整个 Evaluation 只有一个结论。

应支持：

- Evaluation-Level Compatibility。
- Metric-Level Compatibility。
- Dimension-Level Compatibility。
- Overall-Level Compatibility。

例如：

部分 Metric 可以直接比较，但总体评价因维度集合变化而不可直接比较。

这种情况下，UXQ 应保留局部比较结果，同时阻断不成立的总体回归结论。

### 7.8 Compatibility Assessment 结果

至少包含：

- Compatibility Status。
- Compared Snapshots。
- Compatibility Scope。
- Compatible Metrics。
- Incompatible Metrics。
- Transformation References。
- Exclusion Reasons。
- Known Limitations。
- Review Decision。

---

## 8. 比较兼容性检查矩阵

### 8.1 产品版本

需要检查：

- 产品是否为同一产品。
- 版本身份是否明确。
- 比较页面或功能范围是否对应。
- 目标 URL 和业务路径是否一致。
- 是否存在功能迁移或删除。

产品版本不同本身不是不可比较的理由，因为回归评价的目的本来就可能是比较不同产品版本。

### 8.2 Dimension Catalog

需要检查：

- Dimension ID 是否一致。
- Dimension 定义是否变化。
- 父子层级是否变化。
- 维度是否新增或删除。
- 维度语义是否发生实质改变。

### 8.3 Metric Definition

需要检查：

- Metric ID 是否相同。
- Construct 是否一致。
- Observable Variable 是否一致。
- Operational Definition 是否一致。
- Measurement Scale 是否一致。
- Measurement Role 是否一致。
- 适用条件是否变化。

仅仅 Metric ID 相同，不足以证明其测量语义相同。

### 8.4 Measurement Protocol

需要检查：

- 采集方式。
- 起止条件。
- 执行步骤。
- 计算公式。
- 样本规则。
- 误差处理。
- 工具实现。

### 8.5 ScoringPolicy

需要检查：

- 权重。
- 必要指标。
- 必要维度。
- 聚合算法。
- 覆盖率门槛。
- 缺失数据处理方式。
- Hard Gate。

### 8.6 Calibration Profile

需要检查：

- 评分锚点。
- 映射函数。
- 校准数据集。
- 阈值。
- 模型版本。
- 校准有效范围。

### 8.7 Execution Environment

需要检查：

- Browser。
- OS。
- Viewport。
- Network。
- Locale。
- Tool Version。
- Device Profile。
- Runtime Configuration。

环境不同并不必然阻断比较。

必须根据 Metric 的环境敏感程度判断影响。

### 8.8 Context of Use

需要检查：

- 用户群体。
- 用户经验。
- 任务定义。
- 产品使用目标。
- 输入方式。
- 辅助技术。
- 使用环境。

### 8.9 比较矩阵示例

| 检查对象             | 变化是否必然阻断 | 处理方式           |
| -------------------- | ---------------- | ------------------ |
| 产品版本             | 否               | 本身就是比较对象   |
| Dimension 定义       | 视变化程度而定   | 兼容性审查         |
| Metric 语义          | 通常是           | 需要映射或阻断     |
| Measurement Protocol | 视影响而定       | 验证转换或阻断     |
| 浏览器版本           | 否               | 分析环境影响       |
| 评分权重             | 不能忽略         | 新旧模型分开分析   |
| Calibration Profile  | 不能忽略         | 映射验证或分开评分 |
| 任务定义             | 视变化而定       | 确定共同测量范围   |
| 样本构成             | 视研究设计而定   | 分层或统计调整     |
| 证据缺失             | 可能阻断         | 降低比较范围或阻断 |

---

## 9. Cross-Version Comparison 跨版本比较

### 9.1 比较目标

跨版本比较用于评价产品发生变化后，用户体验相关测量结果的变化。

### 9.2 比较对象

必须明确：

- Baseline Version。
- Candidate Version。
- Product Artifact。
- Evaluation Scope。
- Comparison Time。
- Target Audience。
- Comparison Profile。

### 9.3 相同口径比较

首选方案是使用同一套 Metric Definition、Measurement Protocol、ScoringPolicy 和 Calibration Profile 对新旧产品进行评价。

即使产品版本不同，也保持测量和评分方法一致。

### 9.4 重新执行历史版本

如果条件允许，可以在相同工具和环境下重新评价历史版本与当前版本。

但必须保留原历史 Snapshot。

重新执行产生新的 Evaluation Run，不得覆盖历史数据。

### 9.5 双版本交叉评价

当测量环境发生变化时，可以考虑对新旧产品使用相同的新环境重新评价。

例如：

```text
Old Product Version ----+
                        |
                        +---- Same Measurement Environment
                        |
New Product Version ----+
```

这样可以降低环境变化带来的混淆。

但需要评估历史产品能否在新环境下正常运行。

### 9.6 无法重现历史环境

如果历史环境不可恢复，必须记录环境差异。

可以进行部分转换或方向性分析，但不能假设差异已经完全消除。

### 9.7 产品结构变化

如果原有页面被拆分、合并或迁移，应建立 Comparison Mapping：

- Old Page。
- New Page。
- Old Flow。
- New Flow。
- Mapping Type。
- Mapping Evidence。
- Mapping Confidence。

不能仅凭 URL 相同或名称相同认定业务流程完全一致。

---

## 10. Measurement Compatibility 测量兼容性

### 10.1 Metric 对齐

比较两个评价时，应先建立 Metric Mapping。

建议支持：

- SAME_METRIC。
- RENAMED_METRIC。
- REPLACED_METRIC。
- SPLIT_METRIC。
- MERGED_METRIC。
- NEW_METRIC。
- REMOVED_METRIC。
- NOT_EQUIVALENT。

### 10.2 SAME_METRIC

测量对象、定义和方法保持兼容。

可以按规定进行直接比较。

### 10.3 RENAMED_METRIC

仅名称变化，测量语义不变。

必须有明确的身份迁移记录。

### 10.4 REPLACED_METRIC

新指标替代旧指标。

必须说明替代关系以及两者是否具有可比性。

默认不能因为替代关系成立，就直接认定两个指标等价。

### 10.5 SPLIT_METRIC

一个旧 Metric 被拆分为多个新 Metric。

例如：

旧指标：

`Navigation Efficiency`

新指标：

- Menu Navigation Efficiency。
- Search Navigation Efficiency。

拆分后不能直接将两个新指标中的任一个与旧指标进行数值比较。

需要重新定义共同评价范围或执行桥接验证。

### 10.6 MERGED_METRIC

多个旧指标被合并成一个新指标。

必须建立合并规则和兼容性分析。

### 10.7 NEW_METRIC

新增加的指标在旧评价中不存在。

它不能直接参与新旧版本的原始差值计算。

可以用于新评价的扩展分析。

### 10.8 REMOVED_METRIC

已从评价定义中移除的指标。

必须记录移除原因。

不应简单认为删除指标就意味着相关 UX 风险已经消失。

### 10.9 共同指标集合

对于整体比较，应建立：

`Common Metric Set`

即两个评价快照中语义、定义和测量范围均可比较的指标集合。

共同集合必须明确记录，不能通过静默忽略不兼容指标形成。

---

## 11. Scoring Compatibility 评分兼容性

### 11.1 核心问题

即使两个 Metric 具有相同原始测量值，如果使用不同的评分规则，也可能产生不同的 Metric Score。

因此评分兼容性必须独立审查。

### 11.2 评分版本

必须分别记录：

- Scoring Definition Version。
- ScoringPolicy Version。
- Aggregation Algorithm Version。
- Weight Set Version。

### 11.3 同模型比较

如果两个评价使用相同评分定义和权重策略，可以直接比较符合条件的 Score。

### 11.4 不同评分模型

不同评分模型之间不允许直接将 Score Delta 解释为产品质量变化。

### 11.5 评分转换

只有经过验证的模型映射，才允许将不同评分版本转换到共同尺度。

转换必须记录：

- Source Scoring Version。
- Target Scoring Version。
- Transformation Formula。
- Validation Evidence。
- Conversion Error。
- Applicable Scope。

### 11.6 同原始值重新评分

对于保留原始 Measurement Result 的历史评价，可以使用共同评分模型重新计算历史和当前分数。

应产生独立的 Recalculated Result。

原始评分结果继续保留。

### 11.7 共同评分模型

跨版本正式比较应优先采用：

- 同一 Metric Definition。
- 同一评分函数。
- 同一权重策略。
- 同一校准配置。
- 同一阈值规则。

如果只能实现部分兼容，应将比较范围限制在可以成立的部分。

### 11.8 评分模型变化报告

当新旧评分模型不同，必须显示：

- 历史原始分数。
- 历史模型重算分数。
- 当前模型分数。
- 评分模型差异。
- 模型变化造成的影响。

---

## 12. Calibration Compatibility 校准兼容性

### 12.1 校准版本影响

根据 UXQ-IMP-02-05：

Calibration Profile 的变化可能在原始 Measurement Result 不变的情况下改变评分。

所以必须区分：

- Product-Driven Score Change。
- Scoring-Driven Score Change。
- Calibration-Driven Score Change。

### 12.2 兼容性情形

#### 情形 A：相同 Calibration Profile

若其他条件也兼容，可以按原分数比较。

#### 情形 B：新旧 Profile 有经过验证的映射

可以进行转换后比较。

必须保留转换结果和依据。

#### 情形 C：新旧 Profile 完全不同

应分别报告两套模型的结果。

不能将其差值直接归因为产品回归。

### 12.3 冻结历史评分

历史分数必须保留当时校准模型。

### 12.4 重新校准历史结果

当需要分析长期趋势时，可以将历史 Raw Measurement 重新输入共同校准模型。

但必须满足：

- 原始数据足够完整。
- 原始数据适用于新模型。
- 操作性定义仍兼容。
- 转换规则已经验证。

否则应标记无法重新校准。

### 12.5 版本变化提示

报告必须显式提示 Calibration Version 不一致的情况。

不得让用户误以为模型版本变化后的分数天然具有连续可比性。

---

## 13. Context Compatibility 使用情境兼容性

### 13.1 情境变化

UX 测量与使用情境密切相关。

因此比较时必须识别：

- 用户群体变化。
- 任务变化。
- 设备变化。
- 浏览器变化。
- 网络变化。
- 语言变化。
- 地区变化。
- 辅助技术变化。
- 用户经验变化。

### 13.2 情境一致

使用情境基本一致时，可以继续执行其他可比性检查。

### 13.3 情境差异可控制

情境不同但可以通过分层、配对或合理转换控制时，应记录采用的方法。

例如：

分别比较 Desktop 和 Mobile 的相同任务，不应直接混合所有样本后得出一个未经解释的差异。

### 13.4 情境差异不可控制

如果情境变化导致目标构念或测量对象发生实质改变，应限制或阻断比较。

### 13.5 样本组成

用户研究比较必须记录：

- Baseline Sample。
- Candidate Sample。
- Sample Size。
- Population Definition。
- Recruitment Method。
- Dropout。
- Sample Differences。

### 13.6 样本变化处理

可以根据研究设计采用：

- Stratified Comparison。
- Matched Samples。
- Weighted Adjustment。
- Repeated Measures。
- Independent Samples Analysis。

方法选择必须由研究设计决定。

不能仅凭调整权重就宣称已经消除了所有样本偏差。

### 13.7 真实用户与自动化执行

自动化浏览器执行与真实用户行为属于不同的执行方式。

不能将两种方式的任务耗时直接视为相同测量对象。

自动化数据可以用于技术行为回归检测，但必须明确其结论边界。

---

## 14. Regression Delta 差异计算

### 14.1 基础差异

对于同一指标，在可比性成立时：

\[
\Delta_i = S_{candidate,i}-S_{baseline,i}
\]

其中：

- \(S_{candidate,i}\)：当前评价分数。
- \(S_{baseline,i}\)：基线评价分数。

如果分数方向统一为越高越好：

- 正值：评分改善。
- 负值：评分退化。
- 零值：分数没有变化。

### 14.2 原始测量差异

必须支持原始测量差异：

\[
\Delta M_i=M_{candidate,i}-M_{baseline,i}
\]

其解释必须遵循 Metric 的 Measurement Direction。

对于 Lower Is Better 指标，原始值增加可能意味着质量退化，而 Score Delta 方向可能相反。

### 14.3 相对变化率

当基线值适合进行比例比较时，可以计算：

\[
R_i=
\frac{M_{candidate,i}-M_{baseline,i}}
{|M_{baseline,i}|}
\times100\%
\]

必须注意：

- 基线接近零时，比例变化可能失真。
- 具有有意义零点的比率尺度更适合此类解释。
- 顺序尺度不应直接使用比例变化率。
- 负值数据必须定义适用规则。

### 14.4 绝对变化优先

不能只使用百分比变化。

例如，从 1 增加到 2 与从 100 增加到 101，比例变化和绝对变化给出的解释不同。

UXQ 应同时考虑：

- Absolute Delta。
- Relative Delta。
- Baseline Magnitude。
- Practical Significance。

### 14.5 未变化与不可测量

必须区分：

- NO_CHANGE。
- IMPROVED。
- REGRESSED。
- INCONCLUSIVE。
- NOT_COMPARABLE。
- NOT_MEASURED。

不能把缺失值直接当作零变化。

### 14.6 维度差异

Dimension Delta 必须在指标集合、权重与聚合规则兼容的条件下计算。

若使用共同 Metric 集合重新计算，应明确标记为 Common-Scope Result。

不能把共同范围的结果冒充完整维度评价分数。

### 14.7 Overall Delta

Overall Delta 只有在以下条件满足时才可以被解释为直接质量变化：

- 两边 Overall 评价范围可比。
- Dimension Catalog 兼容。
- ScoringPolicy 兼容或已完成验证转换。
- Calibration Profile 兼容或已完成验证转换。
- 覆盖率满足要求。
- Hard Gate 规则一致。
- 其他必要情境条件成立。

---

## 15. Statistical Significance 与 Practical Significance

### 15.1 核心区分

统计显著性用于判断数据变化是否能够由指定统计模型支持。

实际重要性用于判断变化是否对用户、业务或产品目标产生值得关注的影响。

两者必须分开评价。

### 15.2 Statistical Significance

对于具有适当抽样设计的数据，可以根据研究问题选择：

- Hypothesis Testing。
- Confidence Interval。
- Effect Size。
- Bootstrap Analysis。
- Bayesian Analysis。

方法必须符合：

- 数据尺度。
- 样本结构。
- 分布假设。
- 独立性或配对条件。
- 研究设计。

### 15.3 Practical Significance

需要定义实际重要性标准。

例如：

- 任务完成率下降达到预先设定的业务容忍范围。
- 任务完成时间明显增加。
- 关键操作错误频率增加。
- 核心导航路径出现新的障碍。
- 严重无障碍问题重新出现。

实际阈值应根据 Metric 和产品风险制定。

不能使用同一个通用数值阈值判断所有 UX 指标。

### 15.4 最小重要变化

对于适合定量分析的 Metric，可以定义：

Minimum Important Change。

该阈值用于说明多大的变化具有实际意义。

需要记录：

- 定义依据。
- 测量单位。
- 适用范围。
- 研究依据。
- 版本。

### 15.5 样本不足

样本量不足时，不得将未达到统计显著性解释为没有回归。

应输出：

- INCONCLUSIVE。
- Insufficient Evidence。
- Sample Limitation。

### 15.6 多重比较

当一次评价包含大量 Metric 时，可能产生大量偶然异常。

必须考虑：

- Multiple Testing。
- False Discovery Risk。
- Family-Wise Error。
- False Discovery Rate。

具体方法根据使用场景和风险选择。

对于关键安全性、严重可访问性或核心任务门禁，不应只依赖统计显著性。

### 15.7 统计结论与 Finding

统计结果可以产生 Regression Signal。

是否确认 Finding，仍然需要根据证据质量、影响和领域判断完成审查。

---

## 16. Regression Detection 回归检测

### 16.1 检测对象

UXQ 应支持以下检测来源：

- Score Regression。
- Raw Metric Regression。
- Coverage Regression。
- Finding Regression。
- Hard Gate Regression。
- Distribution Regression。
- Context Regression。

### 16.2 规则检测

对于具有明确阈值的 Metric，可以使用规则检测。

例如：

- 完成率低于目标值。
- 错误数量超过允许范围。
- 页面响应指标超出阈值。
- 可访问性关键条件从通过变为失败。

### 16.3 统计检测

对于有足够样本的数据，可以使用统计检测识别分布变化和不确定性。

必须记录所使用方法及其假设。

### 16.4 差异检测

检测内容应包括：

- Score Delta。
- Raw Value Delta。
- Coverage Delta。
- Distribution Delta。
- Finding Delta。

### 16.5 Hard Gate Detection

关键门禁变化应独立触发回归信号。

例如：

- 原先通过的关键任务现在无法完成。
- 原先可操作的键盘交互出现阻断。
- 核心表单提交流程发生失败。
- 重要交互组件无法正确恢复状态。

### 16.6 检测状态

建议定义：

- DETECTED。
- UNDER_REVIEW。
- CONFIRMED。
- REJECTED。
- DEFERRED。
- CLOSED。

这些状态属于 Regression Signal 的处理流程，不替代 UXQ-IMP-02-01 的 Finding 生命周期。

### 16.7 多来源信号合并

多个 Metric 可能指向同一回归问题。

应将它们组织为相关信号，并保留各自的原始数据。

不能因为多个信号相似，就直接丢失它们之间的独立证据关系。

### 16.8 误报管理

对于已确认的误报，应记录：

- Detection Rule。
- False Positive Reason。
- Evidence。
- Rule Adjustment Proposal。
- Review Decision。

不能通过删除异常结果的方式消除误报。

---

## 17. Regression Severity 回归严重度

### 17.1 与 Finding Severity 区分

Regression Severity 表示一次质量退化事件的影响严重程度。

Finding Severity 表示某个 UX 问题本身的严重程度。

两者具有联系，但不是同一个字段。

### 17.2 严重度因素

至少考虑：

- User Impact。
- Task Criticality。
- Population Affected。
- Affected Scope。
- Reproducibility。
- Duration。
- Accessibility Impact。
- Business Impact。
- Availability。
- Recovery Difficulty。

### 17.3 建议等级

| 等级     | 标识        | 定义                               |
| -------- | ----------- | ---------------------------------- |
| 致命回归 | R0 CRITICAL | 关键任务或核心使用能力受到严重影响 |
| 高严重度 | R1 HIGH     | 重要任务或大量用户受到明显影响     |
| 中严重度 | R2 MODERATE | 部分使用场景出现明显质量退化       |
| 低严重度 | R3 LOW      | 影响范围或严重程度有限             |
| 轻微回归 | R4 COSMETIC | 轻微体验退化，未形成实质功能障碍   |

### 17.4 严重度判定

严重度应综合考虑：

- 影响范围。
- 业务重要程度。
- 退化幅度。
- 持续性。
- 可恢复性。

不能仅根据 Overall Score Delta 自动赋予严重度。

### 17.5 Critical Override

出现以下情况时，可以触发高等级门禁：

- 核心任务无法完成。
- 大量用户无法操作关键功能。
- 严重键盘操作障碍。
- 严重辅助技术兼容问题。
- 重要交互流程持续失败。

即使 Overall Score 上升，也必须对这些风险单独处理。

### 17.6 优先级

Regression Severity 不等于 Improvement Priority。

修复优先级还需要考虑：

- 修复成本。
- 影响紧迫性。
- 业务目标。
- 依赖关系。
- 发布窗口。

---

## 18. Regression Threshold 回归阈值

### 18.1 阈值定义

每个 Metric 可以定义回归检测阈值。

必须说明：

- Regression Threshold ID。
- Target Metric。
- Comparison Method。
- Threshold Value。
- Direction。
- Applicability。
- Decision Rule。
- Validation Reference。
- Version。

### 18.2 阈值类型

建议支持：

- ABSOLUTE_DELTA。
- RELATIVE_DELTA。
- TARGET_BOUNDARY。
- DISTRIBUTION_CHANGE。
- STATISTICAL_RULE。
- HARD_GATE。
- COMPOSITE_RULE。

### 18.3 不设置统一阈值

不得为全部 UX Metric 使用一个统一回归阈值。

例如：

完成率下降 1 个百分点，与某个装饰性视觉指标下降 1 个百分点，业务意义可能完全不同。

### 18.4 阈值依据

阈值可以来自：

- 业务风险要求。
- 用户研究。
- 质量目标。
- 历史数据。
- 专家判断。
- 外部质量标准。
- 经批准的统计模型。

### 18.5 噪声容忍

对于存在自然波动的指标，应定义适当噪声范围或不确定性处理方式。

不能将所有微小数值变化都作为回归。

### 18.6 阈值版本

修改正式阈值必须版本化。

历史 Comparison 必须保留当时使用的阈值版本。

---

## 19. Finding 修复与回归验证

### 19.1 修复验证目标

当 Finding 被标记为 RESOLVED 后，应执行后续验证，确认：

1. 原问题是否消失。
2. 原触发条件是否消失。
3. 是否产生其他 UX 问题。
4. 其他维度是否受到负面影响。
5. 修复是否只在特定环境有效。

### 19.2 Verification Evaluation

每个重要 Finding 的修复应有独立的 Verification Evaluation。

必须关联：

- Original Finding。
- Original Baseline Snapshot。
- Fix Version。
- Verification Snapshot。
- Verification Scope。
- Verification Evidence。

### 19.3 验证结果

建议包括：

- VERIFIED_RESOLVED。
- PARTIALLY_RESOLVED。
- NOT_RESOLVED。
- REGRESSED_AGAIN。
- INCONCLUSIVE。

### 19.4 验证成功条件

必须满足 Finding 对应的验证要求。

不能仅凭重新执行后没有出现同样的自动化错误，就认定 UX 问题已解决。

### 19.5 复发检测

如果同一问题在后续版本再次出现，应建立复发关系：

- Original Finding。
- Previous Resolution。
- Recurrence Evidence。
- Current Finding。
- Related Release。

### 19.6 跨维度副作用

修复一个维度的问题时，应检查是否损害其他维度。

例如：

为了减少页面内容而缩短说明文字，可能改善视觉简洁度，却损害信息可理解性。

因此验证不能只覆盖原 Finding 对应的单一 Metric。

### 19.7 Finding 生命周期

回归验证必须遵循 UXQ-IMP-02-01。

不能绕过 Finding 状态治理直接修改历史问题状态。

---

## 20. Evaluation Reproducibility 回归评价可复现性

### 20.1 目标

对于自动化和确定性程度较高的测量，能够重新执行并获得可比较的结果。

### 20.2 复现输入

必须记录：

- Product Artifact。
- Source Revision。
- Evaluation Definition。
- Metric Definition。
- Measurement Protocol。
- ScoringPolicy。
- Calibration Profile。
- Execution Environment。
- Tool Version。
- Runtime Parameters。
- Test Data。
- Seed（适用时）。

### 20.3 环境复现

应支持：

- Browser Version。
- Browser Launch Configuration。
- Viewport。
- Network Profile。
- Locale。
- Timezone（适用时）。
- Operating System。
- Application Build。
- Dependency Version。

### 20.4 多次执行

对具有自然波动的测量，可以执行多次运行。

必须保留各 Run 的独立结果。

不能只保存平均值而丢失原始运行差异。

### 20.5 重复执行聚合

如果采用多次运行聚合，必须明确：

- 重复次数。
- 异常运行处理。
- 聚合方法。
- 置信区间或波动统计。
- 可接受变异范围。

不得通过反复运行直到获得满意分数的方式选择性保留结果。

### 20.6 可复现性限制

对于真实用户研究，不要求同一批用户在不同时间必然产生完全相同的结果。

此类评价的可复现性重点是：

- 研究设计可以复核。
- 样本选择可以解释。
- 测量过程可以重现。
- 数据处理可以重现。
- 统计方法可以重现。

---

## 21. 历史结果与长期趋势管理

### 21.1 历史记录

UXQ 必须保留：

- 历史 Evaluation。
- 历史 Snapshot。
- 历史 Baseline。
- 历史 Comparison。
- 历史 Regression Signal。
- 历史 Finding。
- 历史 Calibration Profile。

### 21.2 结果不可覆盖

同一产品的新评价不得直接覆盖旧评价。

历史结果只能通过关联、注释、重算或新版本表达。

### 21.3 多模型趋势

当 Measurement Definition、ScoringPolicy 或 Calibration Profile 发生变化时，应区分：

- Original Historical Trend。
- Recalculated Comparable Trend。
- Non-Comparable Historical Segment。

### 21.4 趋势断点

如果模型变化导致无法保持原有分数口径，应在历史趋势图中建立 Model Break。

不能在没有标记的情况下将两个不同评分体系连接成连续趋势。

### 21.5 长期趋势指标

建议监控：

- Overall Score。
- Dimension Score。
- Metric Score。
- Coverage。
- Regression Count。
- Regression Severity。
- Finding Recurrence。
- Resolved Finding Rate。
- Measurement Validity Status。

### 21.6 趋势解释

长期趋势应展示：

- 评价次数。
- 时间范围。
- 模型版本。
- 覆盖率变化。
- 环境变化。
- 基线变更。
- 指标定义变化。

### 21.7 数据保留

历史数据保留期限由部署策略和数据治理策略决定。

但是任何删除操作都必须遵循适用的隐私、数据保留和审计要求。

---

## 22. Regression Comparison 数据模型

### 22.1 核心模型

建议定义：

```typescript
interface RegressionComparison {
  comparisonId: string;

  comparisonVersion: string;

  baselineSnapshotId: string;

  candidateSnapshotId: string;

  comparisonScope: {
    productId: string;
    scopeIds: string[];
    metricIds: string[];
    dimensionIds: string[];
  };

  compatibility: {
    overallStatus: 'DIRECT_COMPARABLE' | 'TRANSFORMABLE' | 'DIRECTIONAL_ONLY' | 'NOT_COMPARABLE';

    compatibleMetricIds: string[];

    incompatibleMetricIds: string[];

    transformationReferences: string[];

    assessmentReference: string;
  };

  comparisonMethod: 'DIRECT' | 'TRANSFORMED' | 'COMMON_SCOPE' | 'DIRECTIONAL';

  scoreDelta?: {
    overall?: number;
    dimensions: Record<string, number>;
    metrics: Record<string, number>;
  };

  coverageDelta?: number;

  regressionSignals: string[];

  regressionFindings: string[];

  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'INCONCLUSIVE' | 'BLOCKED' | 'FAILED';

  createdAt: string;

  completedAt?: string;
}
```

### 22.2 Compatibility Assessment

Compatibility Assessment 应独立存储。

它可能随着新的验证证据而补充或重新审查，但原始评估记录不能被静默覆盖。

### 22.3 Delta Result

Metric Delta、Dimension Delta 和 Overall Delta 应分别保存。

不能只记录一个总体变化数值。

### 22.4 计算血缘

每个差异结果必须关联：

- Baseline Result。
- Candidate Result。
- Comparison Method。
- Transformation。
- Threshold。
- Evidence。

### 22.5 比较结果状态

NOT_COMPARABLE 应表示比较本身的判定结果，而不是简单使用零值。

INCONCLUSIVE 表示数据存在，但当前证据不足以判断。

BLOCKED 表示前置条件未满足，不能执行正式回归评价。

---

## 23. Regression Signal 数据模型

### 23.1 核心模型

建议建立：

```typescript
interface RegressionSignal {
  signalId: string;

  comparisonId: string;

  signalType:
    | 'METRIC_REGRESSION'
    | 'DIMENSION_REGRESSION'
    | 'OVERALL_REGRESSION'
    | 'COVERAGE_REGRESSION'
    | 'FINDING_REGRESSION'
    | 'HARD_GATE_REGRESSION'
    | 'DISTRIBUTION_REGRESSION';

  targetId: string;

  baselineValue?: unknown;

  candidateValue?: unknown;

  delta?: number;

  thresholdReference?: string;

  severity: 'R0' | 'R1' | 'R2' | 'R3' | 'R4' | 'UNASSESSED';

  evidenceReferences: string[];

  compatibilityStatus: string;

  confidenceStatus: 'SUFFICIENT' | 'LIMITED' | 'INSUFFICIENT' | 'UNASSESSED';

  status: 'DETECTED' | 'UNDER_REVIEW' | 'CONFIRMED' | 'REJECTED' | 'DEFERRED' | 'CLOSED';

  detectedAt: string;
}
```

### 23.2 严重度与置信度分离

Regression Severity 和 Confidence 必须分离。

一个潜在问题可能影响严重，但目前证据不足。

不能因为证据少，就自动降低潜在影响等级。

### 23.3 状态与 Finding 生命周期

Regression Signal 可以关联一个或多个 Finding。

被确认的产品 UX 缺陷应按照 Finding 生命周期正式管理。

---

## 24. Regression Report 回归报告

### 24.1 报告目标

报告必须让使用者明确知道：

- 比较了什么。
- 为什么可以比较。
- 哪些部分不能比较。
- 发生了什么变化。
- 变化是否构成回归。
- 回归影响是什么。
- 有哪些证据。
- 还存在哪些不确定性。

### 24.2 报告结构

建议包含：

1. Executive Summary。
2. Baseline Information。
3. Candidate Information。
4. Comparison Scope。
5. Compatibility Assessment。
6. Evaluation Environment。
7. Overall Score Comparison。
8. Dimension Delta Analysis。
9. Metric Delta Analysis。
10. Coverage Analysis。
11. Finding Regression。
12. Hard Gate Changes。
13. Statistical Analysis。
14. Regression Severity。
15. Evidence References。
16. Compatibility Limitations。
17. Recommended Actions。
18. Historical Trend。

### 24.3 报告展示原则

必须区分：

- Confirmed Regression。
- Potential Regression。
- Improvement。
- No Material Change。
- Inconclusive。
- Not Comparable。

### 24.4 不可比较提示

如果 Overall Score 不可比较，报告必须明确显示原因。

不能只隐藏分数差异而不给出解释。

### 24.5 局部比较

如果部分指标可比、部分指标不可比，应展示各自范围和结果。

不得通过删除不可比项而造成完整评价已经可比的假象。

### 24.6 改进建议

报告可以关联相关 Finding 和 ImprovementProposal。

建议必须基于实际证据，不能仅由一个总分下降自动推断具体改进措施。

---

## 25. 与既有 UXQ 模块的集成

### 25.1 Evaluation Engine

负责执行评价、生成 Measurement Result 和 Evaluation Snapshot。

### 25.2 Measurement

提供原始测量数据、测量有效性和使用情境。

遵循 UXQ-IMP-02-04。

### 25.3 Scoring

提供原始评分和聚合结果。

遵循 UXQ-IMP-01-02 与 UXQ-IMP-01-04。

### 25.4 Calibration

提供评分锚点、评分映射、权重与校准版本。

遵循 UXQ-IMP-02-05。

### 25.5 Evidence

提供回归判断所需的完整证据链。

遵循 UXQ-IMP-02-03。

### 25.6 Diagnostic

把已确认的 Regression Finding 接入 Finding 生命周期。

遵循 UXQ-IMP-02-01。

### 25.7 CI/CD

自动化回归检测应与 CI/CD 质量门禁集成。

遵循 UXQ-IMP-01-06。

### 25.8 Reporting

统一展示比较结果、版本差异和历史趋势。

### 25.9 Agent Skill

Agent 可以：

- 生成版本比较。
- 执行兼容性差异清单。
- 分析 Metric Delta。
- 分析 Dimension Delta。
- 识别潜在回归。
- 辅助解释评分变化。
- 生成回归报告。
- 推荐进一步验证方案。

Agent 不得：

- 将不可比结果直接判定为回归。
- 自动修改历史 Baseline。
- 覆盖 Evaluation Snapshot。
- 将统计不显著解释为不存在回归。
- 自动关闭尚未验证的 Finding。
- 绕过 Hard Gate。
- 伪造缺失的历史数据。

---

## 26. 测试规范

### 26.1 Snapshot Tests

必须验证：

- Snapshot 创建完整。
- Snapshot 内容不可变。
- 依赖版本完整。
- Evidence 引用有效。
- 数据完整性标识稳定。
- 重新查询结果一致。

### 26.2 Baseline Tests

必须验证：

- Baseline 选择规则有效。
- 无效 Snapshot 不能成为正式基线。
- 基线变更有审计记录。
- 多基线范围明确。
- 历史基线保留。

### 26.3 Compatibility Tests

必须验证：

- 相同定义能够识别 DIRECT_COMPARABLE。
- 具有有效转换关系时识别 TRANSFORMABLE。
- 只能判断方向时识别 DIRECTIONAL_ONLY。
- 缺乏依据时识别 NOT_COMPARABLE。
- 局部兼容不会错误提升为整体兼容。

### 26.4 Metric Mapping Tests

必须覆盖：

- 同一 Metric。
- 仅名称变化。
- 指标替代。
- 指标拆分。
- 指标合并。
- 新增指标。
- 移除指标。
- 非等价指标。

### 26.5 Delta Tests

必须验证：

- 高分更好指标的变化方向。
- 低值更好指标的变化方向。
- 目标区间指标。
- 基线为零的比例变化。
- 非连续评分。
- 缺失值。
- 无效测量。
- 多次执行结果。

### 26.6 Scoring Compatibility Tests

必须验证：

- 相同评分模型。
- 不同权重版本。
- 不同校准模型。
- 重新评分。
- 评分转换。
- 共同模型重算。
- 历史分数保留。

### 26.7 Context Compatibility Tests

必须验证：

- 相同设备环境。
- 不同浏览器。
- 不同视口。
- 不同任务定义。
- 不同用户样本。
- 不同辅助技术环境。
- 自动化与真实用户测量差异。

### 26.8 Regression Detection Tests

必须验证：

- 明确退化可以被检测。
- 明确改善可以被检测。
- 微小波动不会自动变为严重回归。
- Hard Gate 变化能够独立触发。
- 多指标信号能够关联。
- 误报能够审查。
- 无效比较不会产生正式回归结论。

### 26.9 Severity Tests

必须验证：

- 影响范围。
- 任务重要性。
- 影响持续性。
- 关键用户能力。
- 严重度与置信度分离。
- Hard Gate 优先。

### 26.10 Historical Tests

必须验证：

- 历史 Snapshot 不被覆盖。
- 历史 Scoring Version 保留。
- 历史 Calibration Version 保留。
- 新旧模型趋势断点正确。
- 历史结果重算产生新结果。
- 原结果和重算结果可追溯。

### 26.11 Golden Regression Tests

建立 Golden Regression Dataset。

至少包含：

- 明确改善案例。
- 明确回归案例。
- 无显著变化案例。
- 测量口径变化案例。
- 评分模型变化案例。
- 不可比较案例。
- Hard Gate 触发案例。
- 历史 Finding 复发案例。

CI 中必须验证系统对这些案例的判断符合预期。

---

## 27. 实施分阶段计划

### Phase 1：快照与基线

交付：

- Evaluation Snapshot。
- Evaluation Baseline。
- Baseline Lifecycle。
- Snapshot Integrity。
- Snapshot Dependency Manifest。
- Historical Result Preservation。

完成标准：

所有正式回归评价都有可追溯、不可变的历史基线。

### Phase 2：可比性评估

交付：

- Compatibility Assessment。
- Metric Mapping。
- Measurement Compatibility。
- Scoring Compatibility。
- Calibration Compatibility。
- Context Compatibility。

完成标准：

系统能够判断直接可比、转换后可比、方向性可比和不可比较。

### Phase 3：差异分析

交付：

- Metric Delta。
- Dimension Delta。
- Overall Delta。
- Coverage Delta。
- Common Scope Comparison。
- Score Contribution Difference。

完成标准：

能够区分原始测量变化、评分变化和模型变化。

### Phase 4：回归检测与治理

交付：

- Regression Signal。
- Regression Detection。
- Regression Severity。
- Regression Threshold。
- Regression Finding Integration。
- Hard Gate Integration。

完成标准：

系统能够检测潜在回归，并通过证据审查确认问题。

### Phase 5：历史趋势和自动化回归

交付：

- Regression Report。
- Historical Trend。
- Verification Evaluation。
- Golden Regression Dataset。
- CI/CD Integration。
- Agent-assisted Regression Analysis。

完成标准：

UXQ 能够支持持续版本评价和可审计的长期体验质量治理。

---

## 28. 实施优先级建议

### P0：基本可信性

1. Evaluation Snapshot。
2. Evaluation Baseline。
3. Compatibility Assessment。
4. Metric-Level Comparison。
5. Historical Result Preservation。
6. 无效比较阻断。

### P1：回归治理能力

1. Dimension-Level Comparison。
2. Overall-Level Comparison。
3. Regression Detection。
4. Regression Severity。
5. Hard Gate Integration。
6. Finding Verification。

### P2：统计和长期分析

1. Sampling Compatibility。
2. Statistical Regression Analysis。
3. Calibration Compatibility Transformation。
4. Benchmark Comparison。
5. Historical Trend。
6. Regression Dashboard。

### P3：自动化能力

1. Golden Regression Dataset。
2. CI/CD Regression Gate。
3. Agent-assisted Comparison。
4. Automatic Regression Explanation。
5. Long-term Drift and Trend Analysis。

### 28.1 实施边界

不应先开发复杂的趋势图和 AI 回归解释，再补充历史数据结构。

优先完成：

- Snapshot。
- Baseline。
- Compatibility Assessment。
- Delta。
- Evidence Traceability。

这些能力是后续统计分析、报告和 AI 自动化的基础。

---

## 29. 参考标准与方法

建议结合以下理论和实践建立回归评价：

1. **ISO 9241-11**：用于理解用户、目标和使用情境之间的关系，避免将不同情境下的可用性结果直接比较。
2. **ISO/IEC 25010**：用于软件产品质量特征的结构化评价。
3. **ISO/IEC 25022**：用于使用质量测量活动和相关度量。
4. **Measurement Theory**：用于测量尺度、有效性、信度和测量误差的兼容性分析。
5. **Statistical Process Control**：用于分析长期过程变化和异常信号。
6. **Regression Testing**：用于验证产品变更是否破坏已有行为和质量要求。
7. **Experimental Design**：用于设计配对、分层和受控比较。

这些方法用于指导 UXQ 的回归评价。

具体比较方案必须根据测量对象、样本设计、产品变化和统计假设决定。

---

## 30. 最终验收标准

| 编号   | 验收项                    | 验收要求                   |
| ------ | ------------------------- | -------------------------- |
| REG-01 | Evaluation Snapshot       | 评价快照完整且不可变       |
| REG-02 | Baseline                  | 基线具有明确身份和选择依据 |
| REG-03 | Baseline Lifecycle        | 基线变更可以审计           |
| REG-04 | Compatibility Assessment  | 比较前执行兼容性审查       |
| REG-05 | Metric Mapping            | 指标语义变化能够识别       |
| REG-06 | Measurement Compatibility | 测量口径兼容性明确         |
| REG-07 | Scoring Compatibility     | 评分模型差异能够识别       |
| REG-08 | Calibration Compatibility | 校准版本差异能够识别       |
| REG-09 | Context Compatibility     | 使用情境差异得到处理       |
| REG-10 | Metric Delta              | 能够计算可比较指标的差异   |
| REG-11 | Dimension Delta           | 能够计算可比较维度的差异   |
| REG-12 | Overall Delta             | 总体差异满足可比性条件     |
| REG-13 | Statistical Analysis      | 统计方法适合数据类型       |
| REG-14 | Practical Significance    | 实际影响能够独立评价       |
| REG-15 | Regression Detection      | 潜在回归能够被识别         |
| REG-16 | Regression Severity       | 回归严重程度具有明确依据   |
| REG-17 | Regression Threshold      | 阈值按 Metric 和风险定义   |
| REG-18 | Hard Gate                 | 关键退化不能被平均分抵消   |
| REG-19 | Finding Verification      | 修复效果能够验证           |
| REG-20 | Historical Preservation   | 历史评价结果不会被覆盖     |
| REG-21 | Reproducibility           | 回归评价可复核或可重复执行 |
| REG-22 | Reporting                 | 比较范围和限制完整展示     |
| REG-23 | Evidence Traceability     | 所有正式差异均有证据血缘   |
| REG-24 | Golden Regression Tests   | 关键比较场景有自动化验证   |

所有验收项必须通过实际数据、兼容性测试、历史快照和比较报告证明，不能仅以接口和数据结构存在作为通过依据。

---

## 31. 最终规范要求

UXQ 回归评价必须遵守：

1. 回归判断之前必须完成可比性评估。
2. Evaluation Snapshot 必须不可变。
3. Baseline 必须具有明确的适用范围和选择依据。
4. 比较必须保留新旧产品版本和评价环境信息。
5. Metric 语义变化必须进行映射审查。
6. 测量协议变化必须进行兼容性审查。
7. 评分策略变化必须与产品变化分开解释。
8. 校准模型变化必须与产品质量变化分开解释。
9. 使用情境变化必须纳入兼容性评估。
10. 不兼容指标不得直接参与正式差异计算。
11. 局部可比不能自动推导为总体可比。
12. 必须支持 Metric、Dimension 和 Overall 多层级比较。
13. 原始 Measurement Delta 和 Score Delta 必须分别保留。
14. 覆盖率变化不得伪装为评分回归。
15. 统计显著性和实际重要性必须区分。
16. 样本不足时必须允许输出 INCONCLUSIVE。
17. 多指标比较需要考虑多重检验风险。
18. 回归严重度不能只根据总分变化判断。
19. Hard Gate 不得被总体平均分抵消。
20. Regression Signal 不得自动等同于 Regression Finding。
21. Finding 修复必须通过新的评价验证。
22. 历史结果不得因新版本或新模型而覆盖。
23. 重新评分必须生成新的结果记录。
24. 不同评分体系的历史趋势必须标记版本断点。
25. 回归评价必须能够追溯到原始测量和 Evidence。
26. 自动检测不能替代必要的证据审查。
27. AI 不得绕过兼容性门禁和 Finding 生命周期。
28. 无法建立合理可比性的结果必须明确标记不可比较。

### 最终目标

建立一套具有历史基线管理、不可变评价快照、兼容性审查、多层级回归识别、证据支持和版本化趋势分析能力的 UX Regression Framework。

使 UXQ 能够科学回答：

- 当前产品相对于哪个基线发生了变化？
- 两次评价是否测量了同一个 UX 对象？
- 测量方式是否一致？
- 评分模型是否一致？
- 分数变化来自产品还是评价口径？
- 哪些指标发生了真实退化？
- 哪些差异只是样本和环境变化？
- 回归是否具有统计意义？
- 回归是否具有实际用户影响？
- 是否触发严重质量门禁？
- 原有 Finding 是否已经真正修复？
- 新旧版本能否形成可信的长期质量趋势？

**最终目标：让 UXQ 不仅能够评价某个版本的用户体验质量，还能够可信地识别体验质量随时间和产品版本发生的变化，区分真实产品退化与测量模型变化，形成可验证、可追溯、可复现的持续 UX 质量治理闭环。**

---

**文档结束**
