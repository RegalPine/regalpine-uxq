# UXQ-IMP-03-04：UX Quality Dashboard 与治理流程规范

**文档编号**：UXQ-IMP-03-04  
**文档名称**：UX Quality Dashboard 与治理流程规范  
**英文名称**：UX Quality Dashboard and Governance Workflow Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：产品工作台规范 / 质量治理规范 / Dashboard 架构规范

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
- UXQ-IMP-02-06：UX 回归评价与结果可比性规范
- UXQ-IMP-03-01：UXQ 包架构与依赖治理规范
- UXQ-IMP-03-02：UXQ 评价能力扩展机制规范
- UXQ-IMP-03-03：AI 辅助诊断与改进建议规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 已经建立覆盖 UX 质量评价的完整领域能力：

- Evaluation Definition。
- Evaluation Execution。
- Measurement。
- Metric Catalog。
- Dimension Catalog。
- Scoring。
- Evidence。
- Diagnostic。
- Finding。
- Regression。
- Recommendation。
- Benchmark。
- AI-Assisted Diagnosis。
- Reporting。

但是，拥有这些领域能力，并不意味着产品已经具有完整的质量治理体验。

如果这些能力只通过独立命令、独立页面和分散报告提供，用户仍然需要自行完成：

1. 查找需要关注的评价结果。
2. 判断当前质量状态。
3. 找出影响最大的 UX 问题。
4. 确认问题是否具有足够证据。
5. 识别问题负责人。
6. 决定是否需要修复。
7. 跟踪改进建议。
8. 审查实施结果。
9. 验证问题是否解决。
10. 持续监测质量变化。

这会导致评价结果与实际质量治理之间产生断层。

Dashboard 需要解决的不是简单的数据可视化，而是将 UX 质量信息组织成可执行的管理活动。

### 1.2 建设目标

建立 UX Quality Dashboard，使其能够支持：

- 产品 UX 质量总览。
- 评价维度质量分析。
- Metric 健康状态分析。
- Finding 生命周期管理。
- Regression Monitoring。
- Recommendation Tracking。
- Evidence Exploration。
- Benchmark Comparison。
- Quality Trend。
- Quality Gate Management。
- Review and Approval。
- Governance Audit。
- 多角色工作队列。

### 1.3 核心目标

将 UXQ 的领域能力组织为完整的治理闭环：

```text
Quality Evaluation
       |
       v
Quality Dashboard
       |
       v
Issue Identification
       |
       v
Evidence Review
       |
       v
Governance Decision
       |
       v
Improvement Planning
       |
       v
Implementation
       |
       v
Verification Evaluation
       |
       v
Quality Regression Monitoring
       |
       v
Continuous Governance
```

### 1.4 Dashboard 定位

UX Quality Dashboard 是 UXQ 的产品级质量治理工作台。

它同时承担：

- 质量观察入口。
- 问题管理入口。
- 改进管理入口。
- 审查与审批入口。
- 历史评价入口。
- 治理审计入口。

Dashboard 不应被设计为单一的 Overall Score 展示页面。

### 1.5 适用范围

适用于：

- CLI 评价结果查看。
- Inspector。
- Web Dashboard。
- 企业质量管理工作台。
- 多产品质量治理。
- 多项目评价管理。
- CI/CD 质量治理。
- 用户体验改进跟踪。
- 历史质量趋势分析。

---

## 2. 产品定位与设计原则

### 2.1 治理工作台原则

Dashboard 的核心不是展示更多信息，而是帮助用户完成下一步治理动作。

例如：

用户查看某个产品的 UX 质量总览后，应当能够直接：

- 进入问题详情。
- 查看支撑证据。
- 发起审查。
- 创建改进建议。
- 分配责任人。
- 创建验证任务。
- 比较历史版本。

### 2.2 领域数据唯一来源原则

Dashboard 不能成为评分、Finding 和 Evidence 的第二套权威存储。

数据仍然归属于各自的领域模块：

| 数据                  | 权威领域                                |
| --------------------- | --------------------------------------- |
| Metric Definition     | Metrics                                 |
| Measurement Result    | Measurement                             |
| Metric Score          | Scoring                                 |
| Dimension Score       | Scoring                                 |
| Overall Score         | Scoring                                 |
| Evidence              | Evidence                                |
| Finding               | Diagnostic                              |
| Regression Comparison | Regression                              |
| Recommendation        | Improvement / Recommendation Management |
| Calibration Profile   | Scoring Calibration                     |
| Evaluation Snapshot   | Evaluation / Execution                  |

Dashboard 可以建立只读查询模型和索引，但不得通过修改其展示数据改变领域事实。

### 2.3 质量与治理状态分离原则

必须分离：

- Product Quality Status。
- Evaluation Status。
- Finding Status。
- Recommendation Status。
- Governance Status。
- Approval Status。

例如：

某个产品质量得分较低，不意味着治理任务已经启动。

某项建议已批准，也不意味着产品已经完成修复。

### 2.4 证据可追溯原则

关键展示结果应能够追溯到：

- 原始 Measurement。
- Evidence。
- Evaluation。
- Rule Result。
- Finding。
- Calibration Profile。
- Baseline。
- Regression Comparison。

### 2.5 视图与命令分离原则

Dashboard 的查询能力和修改能力必须分离。

查询使用明确的 Query Model。

修改使用受控 Command。

不能通过直接修改 Dashboard 的本地状态或投影数据改变正式领域对象。

### 2.6 上下文一致原则

同一个质量数字在不同页面出现时，应引用相同的权威结果和版本。

不能让 Overview 显示一种评分口径，而 Metric Detail 使用另一种未说明的口径。

### 2.7 最小信息原则

展示应围绕当前任务和角色进行。

不应在一个页面上堆积所有 Metric、Finding、Evidence 和系统状态。

### 2.8 可操作性原则

重要质量问题应具有明确下一步：

- 查看证据。
- 请求复核。
- 确认问题。
- 创建改进任务。
- 重新评价。
- 验证修复。
- 关闭治理事项。

---

## 3. Dashboard 总体架构

### 3.1 架构组成

建议分为五个逻辑层：

1. Dashboard Presentation。
2. Dashboard Application。
3. Dashboard Query Services。
4. Dashboard Read Models。
5. Domain Services。

### 3.2 总体架构

```text
┌───────────────────────────────────────┐
│         Dashboard Presentation        │
│ Overview / Metrics / Findings         │
│ Trends / Evidence / Recommendations   │
│ Governance / Administration           │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│        Dashboard Application          │
│ Navigation / Filtering / Commands     │
│ Review Workflow / User Preferences    │
└───────────────────┬───────────────────┘
                    |
          +---------+----------+
          |                    |
          v                    v
┌────────────────────┐  ┌────────────────────┐
│ Query Services     │  │ Command Services   │
│                    │  │                    │
│ Search / Aggregate │  │ Approve / Assign   │
│ History / Trend    │  │ Review / Close     │
│ Dashboard View     │  │ Request Evaluation │
└──────────┬─────────┘  └──────────┬─────────┘
           |                       |
           v                       v
┌────────────────────┐  ┌────────────────────┐
│ Dashboard Read     │  │ Domain Services    │
│ Models             │  │                    │
│ Projections        │  │ Finding / Scoring  │
│ Indexes            │  │ Evidence / Regression│
└──────────┬─────────┘  └────────────────────┘
           |
           v
┌───────────────────────────────────────┐
│              Domain Data              │
│ Evaluation / Measurement / Scoring    │
│ Evidence / Finding / Recommendation   │
│ Regression / Calibration / Benchmark  │
└───────────────────────────────────────┘
```

### 3.3 Dashboard Presentation

负责：

- 展示。
- 信息组织。
- 筛选。
- 导航。
- 用户交互。
- 表格和图表。
- 审查操作入口。

不负责业务评分计算。

### 3.4 Dashboard Application

负责：

- 用户操作协调。
- 查询请求组织。
- Command 提交。
- 页面级状态。
- 任务工作流。
- 权限控制的界面反馈。

不应把领域生命周期逻辑写在 React 组件中。

### 3.5 Dashboard Query Services

负责：

- Evaluation 查询。
- Finding 查询。
- Recommendation 查询。
- Regression 查询。
- Benchmark 查询。
- Metric 查询。
- Evidence 查询。
- 汇总与趋势查询。

### 3.6 Dashboard Read Models

负责为 Dashboard 提供适合展示和查询的投影数据。

可以根据访问模式预先聚合：

- Quality Overview。
- Finding Summary。
- Recommendation Queue。
- Regression Summary。
- Quality Trend。
- Governance Work Queue。

这些数据是可重建的查询投影，不是新的领域事实。

### 3.7 Command Services

负责提交受治理的领域操作。

例如：

- Submit Finding Review。
- Assign Finding。
- Approve Recommendation。
- Reject Recommendation。
- Create Verification Request。
- Close Governance Task。

命令执行必须由对应领域服务验证。

### 3.8 架构边界

Dashboard 不应：

- 直接修改 Scoring 数据。
- 直接覆盖 Evidence。
- 直接改变 Finding 状态数据库字段。
- 直接将 Recommendation 标记为 Verified。
- 通过客户端计算生成正式 Overall Score。
- 绕过领域授权执行审批。

---

## 4. Dashboard 信息架构

### 4.1 总体导航结构

建议采用以下信息架构：

```text
UXQ Dashboard
│
├── Overview
│
├── Evaluations
│   ├── Evaluation List
│   ├── Evaluation Detail
│   ├── Metric Results
│   ├── Dimension Results
│   └── Evaluation History
│
├── Quality
│   ├── Quality Overview
│   ├── Dimension Health
│   ├── Metric Health
│   ├── Benchmark
│   └── Quality Trend
│
├── Findings
│   ├── Finding Inbox
│   ├── Finding Detail
│   ├── Review Queue
│   └── Recurrence
│
├── Recommendations
│   ├── Recommendation Board
│   ├── Priority Queue
│   ├── Implementation Tracking
│   └── Verification
│
├── Regression
│   ├── Regression Overview
│   ├── Comparison List
│   ├── Compatibility Review
│   └── Regression Detail
│
├── Evidence
│   ├── Evidence Explorer
│   ├── Evidence Detail
│   └── Provenance Graph
│
└── Governance
    ├── Work Queue
    ├── Approval Center
    ├── Quality Gates
    ├── Audit Log
    └── Policies
```

### 4.2 导航层级

导航必须反映用户任务，而非仅按照代码 Package 名称组织。

用户不需要知道 Finding、Diagnostic、Regression 在工程中分别属于哪个 npm Package。

### 4.3 全局上下文

Dashboard 应提供适当的全局上下文：

- Organization（支持时）。
- Workspace（支持时）。
- Product。
- Environment。
- Evaluation Profile。
- Product Version。
- Time Range。

全局过滤条件必须清晰可见。

### 4.4 上下文继承

从 Overview 进入子页面时，可以继承当前有效过滤条件。

但用户应能够识别继承条件，并能重置或修改。

### 4.5 深链接

重要业务对象应具有稳定导航地址。

例如：

- Evaluation ID。
- Finding ID。
- Recommendation ID。
- Regression Comparison ID。
- Evidence ID。

深链接访问时必须重新验证权限。

---

## 5. Overview 质量总览

### 5.1 目标

Overview 是用户进入 UXQ 后了解当前质量状况的首要页面。

它需要快速回答：

1. 当前产品整体质量如何？
2. 最近发生了什么变化？
3. 当前最重要的问题是什么？
4. 哪些问题尚未处理？
5. 是否存在严重回归？
6. 是否有待审批或待验证的改进？
7. 当前评价结果是否可信和完整？

### 5.2 核心区域

建议包含：

- Product Context。
- Overall Quality。
- Dimension Summary。
- Quality Trend。
- Critical Findings。
- Regression Alerts。
- Recommendation Status。
- Governance Work Queue。
- Recent Evaluations。

### 5.3 Overall Quality

显示：

- Overall Score。
- Evaluation Status。
- Coverage。
- Calibration Version。
- Evaluation Time。
- Comparison Baseline。
- Quality Grade（适用时）。

必须区分：

- 已完成评价。
- 不完整评价。
- 无有效总分的评价。
- 不可比较的评价。

### 5.4 总分展示限制

如果必要维度缺失或覆盖率未达标：

- 不得只显示一个看似正式的总分。
- 必须显示阻断原因。
- 可以展示局部结果。
- 必须明确说明结果不完整。

### 5.5 Dimension Summary

展示六个一级维度：

- D01：任务有效性。
- D02：操作效率。
- D03：可理解性与认知支持。
- D04：可访问性与包容性。
- D05：交互可靠性与错误恢复。
- D06：主观体验。

每个维度至少显示：

- Dimension Score。
- Coverage。
- Compared Delta（适用时）。
- Required Gate Status。
- Open Finding Count。

### 5.6 Critical Findings

优先展示：

- Critical。
- High。
- Reopened。
- Overdue Review（适用时）。
- Hard Gate Related。

不能仅按照创建时间排序。

### 5.7 Regression Alerts

展示：

- 新发现的回归信号。
- 已确认回归。
- 兼容性阻断。
- 需要复核的变化。
- 未解决的严重回归。

### 5.8 Recommendation Summary

展示：

- PROPOSED。
- UNDER_REVIEW。
- APPROVED。
- IMPLEMENTING。
- VERIFYING。
- VERIFIED。
- NOT_EFFECTIVE。

### 5.9 Overview 不替代详细分析

Overview 只显示摘要、状态和重要入口。

复杂判断和证据审查应进入对应详情页。

---

## 6. Evaluation Management 评价管理

### 6.1 目标

提供完整评价查询和结果浏览能力。

### 6.2 Evaluation List

支持：

- Evaluation ID。
- Product。
- Scope。
- Version。
- Evaluation Profile。
- Status。
- Created Time。
- Completed Time。
- Overall Score（有效时）。
- Coverage。
- Baseline Status。

### 6.3 Evaluation Detail

评价详情必须展示：

- Evaluation Definition。
- Execution Runs。
- Metric Results。
- Dimension Scores。
- Overall Score。
- Coverage。
- Evidence。
- Findings。
- Calibration。
- Environment。
- Snapshot。

### 6.4 Execution Timeline

对于多阶段评价，应能够查看：

- 初始化。
- 浏览器准备。
- Task Execution。
- Measurement。
- Rule Evaluation。
- Scoring。
- Evidence Validation。
- Diagnostic。
- Snapshot Generation。

执行步骤是否完整取决于实际 Evaluation Pipeline。

### 6.5 执行失败

失败执行需要区分：

- Infrastructure Failure。
- Browser Failure。
- Measurement Failure。
- Validation Failure。
- Scoring Failure。
- Cancelled。
- Timeout。

不能将执行失败展示为“UX 质量差”。

### 6.6 重新评价

Dashboard 可以发起新 Evaluation。

但必须调用正式 Evaluation Command。

新评价应产生独立的 Evaluation Run 或 Evaluation Snapshot。

不能直接覆盖已有评价。

### 6.7 评价比较入口

支持选择：

- Baseline。
- Candidate。
- Comparison Scope。

提交后由 Regression Domain 执行兼容性评估和差异计算。

---

## 7. Quality Dimension Dashboard

### 7.1 目标

提供六个一级 UX 评价维度的质量分析视图。

### 7.2 维度主页

应显示：

- Dimension Score。
- Coverage。
- Metric Distribution。
- Finding Summary。
- Regression Trend。
- Related Recommendations。
- Evidence Availability。

### 7.3 Dimension Detail

维度详情应展示：

1. 维度定义。
2. 适用评价范围。
3. 所属子维度。
4. Metric 列表。
5. Metric Score。
6. Metric Coverage。
7. 权重。
8. Finding。
9. 证据。
10. 历史变化。

### 7.4 维度比较

支持：

- 当前版本与基线。
- 当前评价与历史评价。
- 同一产品不同时间。
- 不同环境下的结果（仅在可比性成立时）。

### 7.5 子维度和指标

应遵循 Dimension Catalog。

不能在 Dashboard 中自行增加没有正式定义的维度层级。

### 7.6 维度贡献

可以展示 Metric 对维度评分的贡献。

必须使用 Scoring Domain 提供的权威贡献数据。

不能在客户端使用另一套算法重新计算。

### 7.7 质量风险

当维度分数较高但覆盖率不足时，应明确显示评价限制。

不能将覆盖率不足的维度标记为完全健康。

---

## 8. Metric Health 指标健康管理

### 8.1 目标

不仅评价指标的数值，也评价指标本身的健康状态。

### 8.2 Metric Health 组成

建议分为：

- Measurement Health。
- Validity Health。
- Coverage Health。
- Score Health。
- Trend Health。
- Evidence Health。

### 8.3 Measurement Health

显示：

- 最近测量时间。
- 测量成功率。
- 测量失败率。
- 未测量数量。
- 测量异常。
- 测量工具版本。

### 8.4 Validity Health

显示：

- Validity Status。
- Reliability Evidence。
- Known Limitations。
- Validation Date。
- 需要重新校准的状态。

遵循 UXQ-IMP-02-04。

### 8.5 Coverage Health

显示：

- 适用指标数量。
- 有效测量数量。
- 缺失数量。
- UNDETERMINED 数量。
- 真实测量覆盖率。
- Imputed Coverage（适用时）。

### 8.6 Score Health

显示：

- Metric Score。
- Mapping Version。
- Calibration Profile。
- Anchor References。
- Scoring Eligibility。

### 8.7 Trend Health

显示：

- 历史变化。
- 变化幅度。
- 数据异常。
- 模型版本断点。
- 不可比区间。

### 8.8 Evidence Health

显示：

- 有效 Evidence 数。
- 无效 Evidence 数。
- 证据缺失。
- Provenance 状态。
- 证据过期或失效状态。

### 8.9 Metric 状态

Metric Health 应展示多维状态，不应将所有属性压缩成一个含义不明的绿色或红色标记。

---

## 9. Finding Management 问题治理

### 9.1 目标

提供从问题发现到确认、处理和关闭的统一工作界面。

### 9.2 Finding Inbox

支持：

- 状态筛选。
- 严重度筛选。
- Priority 筛选。
- Dimension 筛选。
- Metric 筛选。
- Product 筛选。
- Assignee 筛选。
- 创建时间筛选。
- Regression 来源筛选。

### 9.3 Finding List

至少展示：

- Finding ID。
- Title。
- Affected Scope。
- Dimension。
- Severity。
- Priority。
- Confidence。
- Status。
- Assignee。
- Created Time。
- Last Updated。

### 9.4 Finding Detail

详情应包含：

- Problem Statement。
- Observable Symptoms。
- Related Dimension。
- Related Metric。
- Supporting Evidence。
- Contradicting Evidence。
- Root Cause Hypothesis。
- Confidence。
- Verification Guidance。
- Related Findings。
- Related Recommendations。
- Lifecycle History。

### 9.5 AI Finding Candidate

AI 生成的候选问题应单独展示。

必须标识：

- AI Generated。
- Prompt Version。
- Model Version。
- Evidence References。
- Review Status。

不得与 Confirmed Finding 混在一起而不加区分。

### 9.6 Review Queue

待审查问题应进入专门队列。

支持：

- Accept。
- Edit。
- Reject。
- Request More Evidence。
- Merge Candidate（遵循 Finding 治理）。
- Defer。

操作必须提交正式领域 Command。

### 9.7 Finding Assignment

支持责任分配：

- Assignee。
- Reviewer。
- Team（适用时）。
- Due Date。
- Priority。
- Notes。

分配责任人不等于改变 Finding Severity。

### 9.8 Finding 生命周期

必须遵循 UXQ-IMP-02-01。

Dashboard 不得自定义另一套 Finding 状态机。

### 9.9 Reopened

Reopened Finding 应具有明显提示。

需要展示：

- 原始问题。
- 上次解决记录。
- 最新 Evidence。
- 最近回归版本。
- 复发关系。

---

## 10. Regression Monitoring 回归监控

### 10.1 目标

持续监测产品版本之间和历史评价之间的 UX 质量变化。

### 10.2 Regression Overview

显示：

- 回归事件总量。
- 未确认回归信号。
- 已确认回归。
- Critical / High Regression。
- 已关闭回归。
- 复发回归。
- 不可比较结果。

### 10.3 Regression Comparison Detail

展示：

- Baseline Snapshot。
- Candidate Snapshot。
- Compatibility Status。
- Comparison Scope。
- Metric Delta。
- Dimension Delta。
- Overall Delta。
- Coverage Delta。
- Hard Gate Changes。
- Evidence。
- Regression Signals。

### 10.4 可比性提示

必须显式展示：

- DIRECT_COMPARABLE。
- TRANSFORMABLE。
- DIRECTIONAL_ONLY。
- NOT_COMPARABLE。

不允许仅展示分数差，而隐藏可比性限制。

### 10.5 影响分析

回归详情需要展示：

- 影响页面。
- 影响任务。
- 影响用户群体（数据允许时）。
- 影响 Dimension。
- 相关 Metric。
- 关联 Finding。
- 可能根因。
- 验证状态。

### 10.6 回归工作队列

可以按以下方式组织：

- New Regression。
- Under Review。
- Confirmed。
- In Progress。
- Verifying。
- Resolved。
- Reopened。

Finding 和 Regression Signal 的实际状态仍然按照各自领域模型管理。

### 10.7 CI/CD 联动

CI/CD 检测到严重 UX 回归时，可以：

- 生成 Regression Comparison。
- 生成 Regression Signal。
- 触发 Quality Gate。
- 创建 Review Task。
- 通知相关责任人。

是否阻断发布必须由已批准的 Quality Gate Policy 决定。

### 10.8 历史趋势

趋势展示必须区分评分模型版本。

不同 Calibration Profile 之间无法直接比较时，应显示 Model Break。

遵循 UXQ-IMP-02-06。

---

## 11. Recommendation Management 改进建议管理

### 11.1 目标

将诊断建议转换为可跟踪的实际改进事项。

### 11.2 Recommendation Board

建议提供列表视图和看板视图。

可以按照以下阶段组织：

- Proposed。
- Under Review。
- Approved。
- Planned。
- Implementing。
- Implemented。
- Verifying。
- Verified。
- Not Effective。

### 11.3 Recommendation Detail

必须展示：

- Recommendation ID。
- Related Finding。
- Source Evidence。
- Proposed Change。
- Expected Benefit。
- Affected Dimension。
- Implementation Considerations。
- Potential Risks。
- Priority。
- Assignee。
- Validation Plan。
- Lifecycle History。

### 11.4 AI Generated 标识

AI 建议必须显示生成来源。

人工编辑后的建议应保留：

- Original AI Draft。
- Human Revision。
- Approval Decision。
- Final Version。

### 11.5 实施跟踪

应支持：

- Responsible Person。
- Implementation Task。
- Planned Release。
- Target Date。
- Status。
- Change Reference。

### 11.6 验证入口

实施完成后，可以发起 Verification Evaluation。

验证结果必须来自 Measurement、Evidence 和 Regression。

### 11.7 建议效果分析

展示：

- 目标指标变化。
- 实际指标变化。
- 预期与实际差异。
- 相关维度影响。
- 新增 Finding。
- 负面副作用。

### 11.8 关闭条件

Recommendation 进入 VERIFIED，必须满足事先定义的验证条件。

不能仅凭 Assignee 将任务标记为完成，就认定 UX 改进有效。

---

## 12. Evidence Explorer 证据探索

### 12.1 目标

提供跨 Measurement、Finding、Regression 和 Recommendation 的统一证据查询入口。

### 12.2 Evidence List

支持：

- Evidence ID。
- Evidence Type。
- Source。
- Collection Time。
- Evaluation。
- Metric。
- Finding。
- Validation Status。
- Integrity Status。
- Sensitivity Classification。

### 12.3 Evidence Detail

必须展示：

- 原始 Evidence 身份。
- Evidence Source。
- Collector。
- Collection。
- Artifact Reference。
- Hash。
- Provenance。
- Validation。
- Related Evidence。
- Related Measurement。
- Related Finding。
- Related Evaluation。

### 12.4 Provenance Explorer

建议采用图结构展示：

```text
Source
  |
  v
Collection
  |
  v
Original Evidence
  |
  v
Transformation
  |
  v
Derived Evidence
  |
  +----> Measurement
  |
  +----> Rule Result
  |
  +----> Finding
  |
  +----> Regression
```

### 12.5 Evidence Relation

支持：

- DERIVED_FROM。
- SUPPORTS。
- CONTRADICTS。
- CONTEXTUALIZES。
- DUPLICATES。
- CORRELATES_WITH。
- SUPERSEDES。
- VERIFIES。
- AGGREGATES。

### 12.6 安全限制

Evidence Explorer 必须遵循：

- 数据分级。
- 访问权限。
- 脱敏策略。
- 敏感内容展示规则。
- Artifact 下载授权。
- 审计记录。

### 12.7 大型 Artifact

大型文件可以提供：

- 受控预览。
- 局部内容读取。
- 分页查看。
- 截图定位。
- 摘要信息。

不应为了显示一个摘要而默认将所有原始 Artifact 下载到浏览器。

---

## 13. Benchmark 与质量趋势

### 13.1 Benchmark Dashboard

支持：

- Benchmark Group。
- Reference Dataset。
- Absolute Score。
- Relative Rank。
- Percentile。
- Sample Size。
- Dataset Version。
- Comparison Scope。

### 13.2 绝对分数与相对排名分离

不得将 Percentile 误认为绝对 UX 质量等级。

### 13.3 Benchmark 兼容性

展示 Benchmark 时，必须说明：

- 产品类型。
- 使用情境。
- Metric 兼容性。
- Measurement Protocol。
- Dataset Version。

### 13.4 Quality Trend

支持：

- Overall Quality Trend。
- Dimension Trend。
- Metric Trend。
- Finding Trend。
- Regression Trend。
- Recommendation Effectiveness Trend。
- Coverage Trend。

### 13.5 时间范围

建议支持：

- 近 7 天。
- 近 30 天。
- 近 90 天。
- 近 12 个月。
- 自定义时间范围。

实际范围应根据评价频率和数据保存策略决定。

### 13.6 时间序列数据

趋势数据必须明确时间含义：

- Evaluation Created Time。
- Execution Completed Time。
- Snapshot Time。
- Release Time。

不能把不同时间语义混在同一时间轴中。

### 13.7 稀疏数据

当评价数据很少时，不应使用插值制造连续趋势。

应明确展示真实评价时间点。

### 13.8 模型断点

评分模型或校准模型变化时，趋势图必须显示版本断点。

### 13.9 对比基线

用户可以选择有效 Baseline。

Dashboard 必须显示当前比较使用的基线，而不是默认隐藏其来源。

---

## 14. Governance Work Queue 治理工作队列

### 14.1 目标

治理工作队列用于展示需要用户采取行动的事项。

它不是简单复制所有 Finding 和 Recommendation 的列表。

### 14.2 工作类型

至少支持：

- Finding Review。
- Finding Assignment。
- Regression Review。
- Recommendation Review。
- Recommendation Approval。
- Implementation Tracking。
- Verification Review。
- Quality Gate Exception Review。
- Evidence Review。

### 14.3 Work Item

每个 Work Item 必须有：

- Work Item ID。
- Work Type。
- Source Entity。
- Owner。
- Reviewer。
- Due Date。
- Priority。
- Status。
- Created At。
- Updated At。

### 14.4 工作状态

建议使用治理任务自己的状态：

- OPEN。
- ASSIGNED。
- IN_PROGRESS。
- WAITING_FOR_INFORMATION。
- BLOCKED。
- COMPLETED。
- CANCELLED。

不要用 Work Item Status 替代 Finding 或 Recommendation 的领域状态。

### 14.5 Owner 与 Reviewer

可以区分：

- Owner：主要处理责任人。
- Reviewer：审查责任人。
- Approver：授权审批人。

三者可以是同一人，但必须明确各自的责任。

### 14.6 SLA 与期限

可按治理政策设置：

- Review Due Date。
- Resolution Target。
- Verification Target。

不能在没有业务约定的情况下，默认所有 Finding 都具有相同 SLA。

### 14.7 过期事项

显示：

- Overdue。
- Due Soon。
- Blocked。
- Waiting for Review。

过期状态不能自动改变业务问题的严重度。

### 14.8 工作队列过滤

支持按：

- 我负责的。
- 我需要审查的。
- 我需要审批的。
- 已阻塞。
- 即将到期。
- 已过期。
- 严重问题。
- 指定产品。
- 指定项目。

### 14.9 任务完成

工作项完成必须有对应领域操作或验证依据。

仅关闭工作项不能自动关闭对应 Finding。

---

## 15. Review and Approval 审查审批

### 15.1 目标

为 Finding、Recommendation 和 Quality Gate 提供明确的审查与审批能力。

### 15.2 审查对象

至少包括：

- AI Finding Candidate。
- Finding Confirmation。
- Finding Resolution。
- Recommendation Approval。
- Recommendation Rejection。
- Quality Gate Exception。
- Baseline Change。
- Calibration Change（通过相应领域流程）。

### 15.3 审查操作

支持：

- APPROVE。
- REJECT。
- REQUEST_CHANGES。
- REQUEST_EVIDENCE。
- DEFER。

### 15.4 审查意见

每次正式审查必须记录：

- Reviewer。
- Decision。
- Reason。
- Related Entity。
- Timestamp。
- Evidence References（适用时）。

### 15.5 审批分离

重要事项应支持职责分离：

- 提交者。
- 审查者。
- 审批者。

在组织风险或合规要求较高的情况下，可以限制同一个人完成全部角色。

### 15.6 审批策略

审批要求可由治理政策定义。

例如：

- 低风险建议可以由指定负责人批准。
- 高风险建议需要额外审查。
- 关键 Finding 的关闭需要独立验证。
- Quality Gate 例外必须由有权限的审批者批准。

### 15.7 例外审批

所有例外必须记录：

- Scope。
- Risk。
- Reason。
- Approver。
- Expiration。
- Mitigation Plan。

### 15.8 直接编辑限制

修改正式领域对象时，Dashboard 必须调用对应领域 Command。

不应允许用户在 Dashboard 中直接覆盖领域历史记录。

---

## 16. Quality Gate Dashboard

### 16.1 目标

提供 UXQ 质量门禁的集中查看和治理入口。

### 16.2 Gate 分类

遵循 UXQ-IMP-01-06：

- Required Gates。
- Release Gates。
- Extended Gates。

### 16.3 门禁展示

至少包括：

- Gate ID。
- Gate Name。
- Gate Scope。
- Last Execution。
- Current Result。
- Failure Reason。
- Related Evaluation。
- Related Evidence。
- Blocking Status。

### 16.4 门禁状态

建议展示：

- PASS。
- FAIL。
- BLOCKED。
- SKIPPED。
- PENDING。
- EXEMPTED。
- NOT_APPLICABLE。

SKIPPED 不得等同于 PASS。

EXEMPTED 必须有明确审批依据。

### 16.5 质量门禁影响

应说明门禁失败的影响：

- 阻断 PR。
- 阻断构建。
- 阻断发布。
- 需要人工复核。
- 只产生通知。

### 16.6 门禁详情

展示：

- 执行规则。
- 评价快照。
- 检查结果。
- 证据。
- 阻断原因。
- 例外记录。
- 修复和重试记录。

### 16.7 例外治理

Dashboard 可以提交例外申请。

但必须由 Quality Gate Policy 执行最终授权。

不能通过前端按钮直接将 FAIL 改成 PASS。

### 16.8 质量门禁与质量总分

质量总分较高不能替代门禁通过。

关键失败必须独立展示。

---

## 17. 用户角色与权限模型

### 17.1 目标

不同角色关注不同质量任务。

Dashboard 应根据授权范围展示相应数据和操作。

### 17.2 建议角色

| 角色               | 主要职责                 |
| ------------------ | ------------------------ |
| UX Analyst         | 分析评价结果和证据       |
| UX Reviewer        | 审查 Finding 和诊断      |
| UX Designer        | 设计体验改进方案         |
| Product Owner      | 确认改进目标和优先级     |
| Developer          | 实施技术修复             |
| QA Engineer        | 组织测试和回归验证       |
| Governance Manager | 管理质量流程和审批       |
| Administrator      | 管理用户、权限和系统策略 |
| Auditor            | 审查历史结果和治理记录   |

角色为初始建议，组织可以建立自己的角色映射。

### 17.3 权限类型

建议至少区分：

- READ。
- CREATE。
- UPDATE。
- ASSIGN。
- REVIEW。
- APPROVE。
- EXECUTE。
- CLOSE。
- EXPORT。
- ADMINISTER。

### 17.4 数据范围

权限可以根据以下范围进行约束：

- Organization。
- Workspace。
- Product。
- Project。
- Evaluation。
- Evidence Classification。

### 17.5 RBAC 与 ABAC

UXQ 可以采用 RBAC 作为角色基础，并结合 ABAC 控制数据范围和特殊条件。

### 17.6 最小权限

用户只能看到和操作其授权范围内的对象。

不允许只在 UI 隐藏操作按钮，而不在服务端检查权限。

### 17.7 重要操作

以下操作必须在服务端重新授权：

- Finding 确认。
- Finding 关闭。
- Recommendation 审批。
- Quality Gate 例外。
- Baseline 变更。
- 受保护 Evidence 下载。
- 批量数据导出。
- 治理策略修改。

### 17.8 审计身份

每项重要操作必须记录实际操作者。

不能只记录 Browser Session 或系统账号而丢失用户身份。

---

## 18. Dashboard 数据模型

### 18.1 数据来源原则

Dashboard Read Model 应从领域数据和领域事件构建。

不能将前端状态作为历史业务事实的来源。

### 18.2 Projection 类型

建议建立：

- QualityOverviewProjection。
- EvaluationSummaryProjection。
- DimensionHealthProjection。
- MetricHealthProjection。
- FindingSummaryProjection。
- RecommendationSummaryProjection。
- RegressionSummaryProjection。
- GovernanceWorkQueueProjection。
- QualityTrendProjection。

### 18.3 QualityOverviewProjection

```typescript
interface QualityOverviewProjection {
  productId: string;

  evaluationId: string;

  snapshotId: string;

  overallScore?: number;

  overallScoreStatus: 'VALID' | 'INCOMPLETE' | 'BLOCKED' | 'UNAVAILABLE';

  globalCoverage: number;

  dimensionSummaries: DimensionSummary[];

  criticalFindingCount: number;

  openFindingCount: number;

  openRegressionCount: number;

  pendingRecommendationCount: number;

  qualityGateStatus: string;

  scoringPolicyVersion: string;

  calibrationVersion: string;

  evaluatedAt: string;

  projectionUpdatedAt: string;
}
```

### 18.4 DimensionSummary

```typescript
interface DimensionSummary {
  dimensionId: string;

  score?: number;

  coverage: number;

  status: string;

  findingCount: number;

  regressionStatus: string;

  baselineDelta?: number;
}
```

### 18.5 FindingSummary

```typescript
interface FindingSummary {
  findingId: string;

  title: string;

  severity: string;

  priority: string;

  confidence: string;

  status: string;

  productId: string;

  evaluationId: string;

  assignee?: string;

  updatedAt: string;
}
```

### 18.6 RecommendationSummary

```typescript
interface RecommendationSummary {
  recommendationId: string;

  title: string;

  status: string;

  priority: string;

  relatedFindingIds: string[];

  assignee?: string;

  dueDate?: string;

  updatedAt: string;
}
```

### 18.7 Projection 与领域对象

Projection 是查询模型。

它不应替代领域对象。

当用户对 Finding 执行 Approve、Reject 或 Resolve 时，必须调用 Finding Domain Service。

### 18.8 Projection 更新

可以采用：

- 事件驱动更新。
- 定期重建。
- 按需查询。
- 混合方式。

关键是能够保证投影来源清晰，且在必要时支持重建。

### 18.9 最终一致性

如果 Projection 与领域数据不是强一致，Dashboard 必须显示足够的更新时间信息。

对于审批和关键状态变更，必须从权威领域服务重新读取结果。

### 18.10 数据版本

Projection 应记录：

- Projection Version。
- Source Event Version（适用时）。
- Source Snapshot。
- Updated At。

### 18.11 删除与修正

领域数据发生合法删除、脱敏或修正后，应同步更新相关 Projection。

不能使 Dashboard 长期保留已无权访问的敏感内容。

---

## 19. Command 与治理操作模型

### 19.1 基本原则

所有有业务影响的 Dashboard 操作都必须通过正式 Command。

### 19.2 示例 Command

建议包括：

```typescript
interface SubmitFindingReviewCommand {
  findingId: string;

  decision: 'APPROVE' | 'REJECT' | 'REQUEST_EVIDENCE';

  reason: string;

  evidenceReferences: string[];
}
```

```typescript
interface AssignFindingCommand {
  findingId: string;

  assignee: string;

  dueDate?: string;

  reason?: string;
}
```

```typescript
interface ApproveRecommendationCommand {
  recommendationId: string;

  approver: string;

  decision: 'APPROVE' | 'REJECT';

  reason: string;
}
```

```typescript
interface RequestVerificationCommand {
  recommendationId: string;

  evaluationProfileId: string;

  baselineSnapshotId: string;

  verificationScope: string[];
}
```

具体 Command 结构由对应领域确定。

### 19.3 幂等性

对可能重复提交的 Command，应支持 Idempotency Key 或等价的防重复机制。

### 19.4 并发修改

用户可能同时编辑同一个 Finding 或 Recommendation。

必须支持版本检查或乐观并发控制。

### 19.5 失败反馈

Command 失败必须明确说明：

- 权限不足。
- 状态冲突。
- 版本冲突。
- 数据无效。
- Evidence 缺失。
- 操作不允许。
- 依赖服务不可用。

不能在前端先显示成功，再发现后端拒绝。

### 19.6 操作审计

所有成功或重要失败操作都应根据审计策略记录。

### 19.7 批量操作

批量处理必须明确：

- 批量范围。
- 每项结果。
- 成功数量。
- 失败数量。
- 失败原因。
- 是否允许部分成功。

不能让一次批量操作因为部分成功而产生模糊状态。

---

## 20. Dashboard UI 与交互质量规范

### 20.1 产品定位

UXQ Dashboard 本身也是一个用户界面，需要接受 UXQ 的 UX 质量评价。

它不能因为是内部治理工具就忽略可用性和可访问性。

### 20.2 信息层级

页面应根据用户任务组织信息：

1. 当前状态。
2. 重要变化。
3. 风险和待处理事项。
4. 证据与解释。
5. 具体操作。

### 20.3 渐进披露

复杂领域信息应逐层展示。

例如：

Overview 展示 Finding 摘要。

Finding Detail 展示问题和证据。

Evidence Detail 展示完整来源与 Provenance。

不应在 Overview 展开所有原始证据。

### 20.4 表格与卡片

适用于大量结构化业务对象时优先考虑表格。

适用于概览、状态摘要和有限对比时可以采用卡片。

不能为了视觉效果，把需要精确比较的数据全部做成独立卡片。

### 20.5 图表

图表必须：

- 标明单位。
- 标明时间范围。
- 显示数据来源。
- 说明评分版本。
- 处理缺失数据。
- 标记模型断点。
- 避免误导性坐标轴。

### 20.6 分数展示

不能只使用颜色表达质量状态。

必须同时使用文字、数值或其他可识别信息。

### 20.7 状态视觉表达

颜色只作为辅助语义。

状态展示应具有：

- 文本标签。
- 图标或其他可访问提示。
- 一致的状态含义。

### 20.8 可访问性

Dashboard 必须满足自身可访问性质量要求。

包括：

- 键盘导航。
- Focus Management。
- Semantic HTML。
- Accessible Name。
- Dialog Accessibility。
- Table Accessibility。
- Color Contrast。
- Screen Reader Support。
- Reduced Motion。

不能假设一个面向 UX 专业人员的工具可以免于无障碍要求。

### 20.9 空状态

空状态必须区分：

- 尚未执行评价。
- 没有历史数据。
- 当前范围无适用指标。
- 用户无权访问。
- 查询失败。
- Projection 尚未生成。

### 20.10 加载与错误状态

对长时间查询和复杂图表应有明确加载状态。

对于局部数据失败，应尽量展示仍然有效的其他内容，并说明缺失区域。

### 20.11 响应式布局

桌面端应优先支持完整的多栏治理工作流。

较小屏幕应保持基本查询和审查能力，不应强行缩小复杂表格造成不可用体验。

### 20.12 操作反馈

重要操作必须提供：

- 操作确认。
- 当前对象。
- 操作结果。
- 下一步状态。
- 失败原因。

危险操作应根据影响范围设置确认机制。

---

## 21. 通知与事件治理

### 21.1 目标

将重要质量变化和治理任务及时通知相关人员。

### 21.2 通知类型

至少支持：

- Critical Finding Created。
- High Severity Finding。
- Regression Detected。
- Hard Gate Failed。
- Finding Review Requested。
- Recommendation Approval Requested。
- Recommendation Overdue。
- Verification Completed。
- Evidence Invalidated。
- Calibration Review Required。

### 21.3 Notification Rule

每种通知必须明确：

- Trigger。
- Target Role。
- Recipient Scope。
- Channel。
- Severity。
- Deduplication Rule。
- Escalation Policy。

### 21.4 通知渠道

可以逐步支持：

- Dashboard Inbox。
- In-App Notification。
- Email。
- Webhook。
- CI/CD Status Notification。

具体渠道由 Integration 和部署配置决定。

### 21.5 防止通知噪声

必须考虑：

- 重复事件合并。
- 事件去重。
- 通知频率限制。
- 用户订阅设置。
- 严重度分级。
- 通知升级规则。

### 21.6 通知与领域状态分离

通知发送成功不能改变 Finding 或 Recommendation 的生命周期。

### 21.7 通知审计

对于关键治理通知，应记录：

- 事件来源。
- 发送时间。
- 发送渠道。
- 接收目标。
- 投递状态。

---

## 22. Dashboard 性能与数据一致性

### 22.1 查询模式

Dashboard 查询应根据典型访问模式优化。

例如：

- Overview Summary。
- Finding Search。
- Recommendation Queue。
- Regression History。
- Evidence Lookup。
- Trend Aggregation。

### 22.2 不执行重型计算

Dashboard 首屏不应直接触发大量原始浏览器测量和复杂诊断任务。

这些任务应通过 Evaluation 或异步处理流程完成。

### 22.3 预聚合

对高频趋势和 Overview 数据可以建立预聚合 Projection。

但是 Projection 必须可以从权威数据重建。

### 22.4 查询分页

大型 Finding、Evidence 和历史评价列表应支持服务端分页。

不应将所有数据加载到浏览器再本地筛选。

### 22.5 查询缓存

缓存策略必须考虑：

- 用户权限。
- 数据版本。
- 时间范围。
- 过滤条件。
- 缓存失效。

不得将一个用户有权查看的敏感数据缓存给其他无权限用户。

### 22.6 新鲜度

Dashboard 应能够展示重要投影的更新时间。

### 22.7 强一致性操作

审批、关闭、授权和安全相关操作必须调用领域权威服务。

不能依赖可能过期的 Read Model 判定操作成功。

### 22.8 数据差异

如果 Projection 与领域对象状态不一致，应能够触发重新查询或重建。

### 22.9 长时间任务

长时间评价、报告生成和回归分析应通过任务管理机制执行。

Dashboard 可以展示：

- Queued。
- Running。
- Completed。
- Failed。
- Cancelled。

不要通过持续占用 HTTP 请求等待长时间任务完成。

---

## 23. 安全、隐私与审计

### 23.1 权限检查

Dashboard 的所有查询和命令都必须执行服务端权限验证。

### 23.2 Evidence 访问

Evidence Explorer 必须遵循 UXQ-IMP-02-03 的数据分级和保留规则。

### 23.3 数据导出

导出功能需要：

- 权限检查。
- 导出范围限制。
- 敏感数据处理。
- 操作审计。
- 必要的导出确认。

### 23.4 用户数据

展示用户研究数据时，应遵循数据最小化、去标识化和组织授权要求。

### 23.5 AI 诊断数据

AI 原始请求和响应可能包含敏感信息。

Inspector 不得默认向所有角色展示完整模型请求、系统提示词或敏感原始数据。

### 23.6 审计日志

应记录：

- 用户登录与访问（适用时）。
- 关键对象查看。
- 重要 Command。
- Approval。
- Rejection。
- Exception。
- Export。
- Policy Change。
- Permission Change。

### 23.7 审计数据保护

审计记录应具有适当的访问控制和防篡改能力。

### 23.8 不可抵赖性边界

审计日志应支持追溯实际操作主体和操作结果。

但不能仅凭日志记录就认定操作背后的业务事实一定正确。

---

## 24. Dashboard 数据治理与指标口径

### 24.1 单一指标定义

同一指标在 Dashboard 的不同视图中必须使用一致的定义。

### 24.2 指标元数据

每个 Dashboard 统计项应有：

- Metric Key。
- Display Name。
- Definition。
- Source。
- Unit。
- Aggregation Method。
- Time Semantics。
- Refresh Policy。

### 24.3 统计口径

必须区分：

- Count of Findings。
- Count of Unique Findings。
- Count of Finding Candidates。
- Count of Regression Signals。
- Count of Confirmed Regressions。
- Count of Open Recommendations。
- Count of Verified Improvements。

不能将不同对象数量直接混用。

### 24.4 去重口径

跨 Evaluation 统计问题数量时，应说明是否：

- 按 Finding ID 去重。
- 按产品范围去重。
- 按复发事件统计。
- 按 Metric 统计。
- 按时间窗口统计。

### 24.5 时间口径

统计必须说明使用：

- Created At。
- Detected At。
- Resolved At。
- Verified At。
- Snapshot Time。

### 24.6 权威统计

Overall Score 和 Dimension Score 必须来自 Scoring Domain。

Finding 状态统计来自 Diagnostic Domain。

Recommendation 状态统计来自 Improvement Management。

### 24.7 指标版本

Dashboard 统计口径变化时，应对历史统计作出明确说明。

### 24.8 数据质量

Dashboard 需要展示必要数据质量限制，不能让缺失、延迟或无效数据生成看似完整的统计结果。

---

## 25. 测试规范

### 25.1 Dashboard Query Tests

必须验证：

- 查询范围正确。
- 过滤条件正确。
- 分页正确。
- 权限正确。
- 查询结果与来源一致。
- 投影版本正确。

### 25.2 Projection Tests

必须验证：

- 投影生成。
- 增量更新。
- 重建。
- 幂等性。
- 数据删除和修正。
- 时间语义。

### 25.3 Command Tests

必须验证：

- Finding Review Command。
- Assignment Command。
- Recommendation Approval。
- Verification Request。
- Quality Gate Exception。
- 并发修改。
- 重复提交。
- 权限拒绝。

### 25.4 Workflow Tests

必须覆盖：

- Finding 从候选到确认。
- Finding 从 OPEN 到 RESOLVED。
- Finding Reopened。
- Recommendation 从 PROPOSED 到 VERIFIED。
- Regression 从 DETECTED 到 CLOSED。
- Quality Gate 例外申请和审批。

### 25.5 Data Consistency Tests

必须验证：

- Dashboard 不修改权威领域事实。
- 投影与领域数据一致。
- Projection 能够重建。
- 最终一致性延迟可以识别。
- 重要操作执行后能够查询到权威结果。

### 25.6 Visualization Tests

必须验证：

- 评分单位。
- 时间范围。
- 图表数据源。
- 分数版本。
- 缺失数据表示。
- 模型断点。
- 排名和百分位数解释。

### 25.7 Accessibility Tests

必须覆盖：

- Keyboard Navigation。
- Focus Management。
- Accessible Name。
- Dialog。
- Table。
- Data Visualization。
- Screen Reader。
- Contrast。

自动化检查不能替代必要的人工可访问性审查。

### 25.8 Security Tests

必须验证：

- 越权访问。
- Evidence 泄漏。
- 跨 Workspace 数据泄漏。
- 未授权导出。
- 命令越权。
- 审计完整性。
- 敏感数据展示。

### 25.9 Performance Tests

必须覆盖：

- Overview 首屏。
- 大型 Finding List。
- 历史趋势查询。
- Evidence Explorer。
- Regression Comparison。
- Dashboard Projection 重建。

### 25.10 End-to-End Tests

至少构建以下端到端场景：

1. 用户打开产品 Overview。
2. 用户进入 Dimension Detail。
3. 用户打开 Finding。
4. 用户查看 Evidence。
5. 用户提交 Finding Review。
6. 用户创建 Recommendation。
7. 负责人实施改进。
8. 用户发起 Verification Evaluation。
9. 系统生成 Regression Comparison。
10. Dashboard 展示改进验证结果。

---

## 26. 实施分阶段计划

### Phase 1：基础信息工作台

交付：

- Dashboard Navigation。
- Product Overview。
- Evaluation List。
- Evaluation Detail。
- Dimension Summary。
- Finding List。
- Basic Query Services。

完成标准：

用户可以从统一入口查看评价和关键问题。

### Phase 2：问题和建议治理

交付：

- Finding Detail。
- Review Queue。
- Assignment。
- Recommendation Board。
- Recommendation Detail。
- Approval Commands。
- Governance Work Queue。

完成标准：

Finding 和 Recommendation 能够通过 Dashboard 完成基本生命周期治理。

### Phase 3：质量分析与历史趋势

交付：

- Metric Health。
- Dimension Health。
- Regression Dashboard。
- Benchmark Comparison。
- Quality Trend。
- Coverage Analysis。
- Model Version Breaks。

完成标准：

用户能够分析质量变化及其测量和评分依据。

### Phase 4：证据与治理中心

交付：

- Evidence Explorer。
- Provenance Viewer。
- Quality Gate Dashboard。
- Approval Center。
- Audit Log。
- Notification Center。

完成标准：

关键质量和治理操作具有证据、审批及审计支持。

### Phase 5：组织级治理

交付：

- Role and Permission Management。
- Multi-Product Overview。
- Workspace Governance。
- Policy Management。
- SLA and Work Queue。
- Bulk Governance Operations。

完成标准：

Dashboard 支持更大规模的组织和产品质量治理。

### Phase 6：智能治理

交付：

- AI Diagnosis View。
- Recommendation Comparison。
- AI Review Workflow。
- Improvement Effectiveness Analysis。
- Automated Governance Summary。
- Intelligent Quality Monitoring。

完成标准：

AI 诊断、建议、审查和验证结果能够进入统一治理工作流。

---

## 27. 实施优先级

### P0：统一入口和权威数据

1. Product Overview。
2. Evaluation Detail。
3. Finding List。
4. Finding Detail。
5. Dashboard Query Model。
6. 权威领域 Command 集成。

### P1：治理工作流

1. Finding Review Queue。
2. Assignment。
3. Recommendation Management。
4. Approval Center。
5. Governance Work Queue。
6. Verification Tracking。

### P2：质量分析

1. Metric Health。
2. Dimension Dashboard。
3. Regression Monitoring。
4. Benchmark。
5. Quality Trend。
6. Coverage Visualization。

### P3：治理与智能化

1. Evidence Explorer。
2. Quality Gate Dashboard。
3. Audit Center。
4. Role and Permission。
5. AI Review。
6. Organization-wide Governance。

### 27.1 实施边界

不建议首期就开发大型企业级 Dashboard。

首先应完成：

- Overview。
- Evaluation Detail。
- Finding Management。
- Recommendation Tracking。

先证明“发现问题—审查证据—决定改进—验证效果”这一闭环可以在工作台中真正完成，再扩展复杂趋势分析、组织治理和智能化能力。

---

## 28. 最终验收标准

| 编号  | 验收项                    | 验收要求                         |
| ----- | ------------------------- | -------------------------------- |
| DB-01 | Dashboard Architecture    | 展示、查询、命令和领域职责清晰   |
| DB-02 | Overview                  | 能够展示可信质量总览             |
| DB-03 | Evaluation Management     | 评价及历史结果可查询             |
| DB-04 | Dimension Dashboard       | 六个一级维度可独立分析           |
| DB-05 | Metric Health             | 测量、有效性和覆盖率状态明确     |
| DB-06 | Finding Management        | Finding 生命周期得到支持         |
| DB-07 | Review Queue              | 待审查事项可集中处理             |
| DB-08 | Regression Monitoring     | 回归结果具有兼容性提示           |
| DB-09 | Recommendation Management | 改进建议可跟踪至验证             |
| DB-10 | Evidence Explorer         | 证据能够追溯原始来源             |
| DB-11 | Benchmark                 | 基准范围和版本明确               |
| DB-12 | Quality Trend             | 历史趋势不混淆不同模型版本       |
| DB-13 | Governance Work Queue     | 治理任务具有责任人和状态         |
| DB-14 | Review and Approval       | 审查审批通过领域 Command 执行    |
| DB-15 | Quality Gate              | 门禁结果和例外审批清楚           |
| DB-16 | RBAC / ABAC               | 服务端权限有效                   |
| DB-17 | Data Projection           | Dashboard 投影可重建             |
| DB-18 | Data Freshness            | 数据更新时间可见                 |
| DB-19 | Command Integrity         | 重要操作可追溯且具备幂等处理     |
| DB-20 | Notification              | 重要治理事件能够触达相关人员     |
| DB-21 | UI Accessibility          | Dashboard 本身符合可访问性要求   |
| DB-22 | Security                  | 敏感数据和证据受到保护           |
| DB-23 | Performance               | 高频查询满足设定性能目标         |
| DB-24 | Audit                     | 关键操作可以审计                 |
| DB-25 | End-to-End Governance     | 能够完成问题到改进验证的治理闭环 |

所有验收项必须基于实际工作流、数据一致性、权限、安全和用户交互测试完成。

仅完成 Dashboard 页面布局和图表展示，不代表 UX Quality Governance 已经实现。

---

## 29. 最终规范要求

UX Quality Dashboard 必须遵循：

1. Dashboard 是质量治理工作台，不是单纯报表页面。
2. 领域数据必须保持单一权威来源。
3. Dashboard Query Model 不得成为第二套领域数据模型。
4. 所有修改操作必须经过正式领域 Command。
5. Overall Score 必须来自 Scoring Domain。
6. Finding 状态必须遵循既有生命周期。
7. Recommendation 状态必须遵循既有改进建议生命周期。
8. Regression 结果必须展示可比性状态。
9. 不同评分模型的趋势必须标记版本断点。
10. Metric Health 必须区分测量、有效性、覆盖率和评分状态。
11. Evidence Explorer 必须遵循 Evidence Provenance 和数据分级规则。
12. AI Finding Candidate 必须与 Confirmed Finding 分离。
13. AI Recommendation 必须显示来源、证据和审查状态。
14. 审批操作必须进行服务端授权。
15. Quality Gate 不能通过前端操作直接覆盖。
16. EXEMPTED 必须有明确批准和有效期。
17. Governance Work Item 不得替代领域状态。
18. Dashboard 投影必须具有明确版本和重建能力。
19. 查询新鲜度和数据限制必须透明。
20. 大型查询必须采用适当的分页、聚合和缓存。
21. 关键通知不能改变领域业务状态。
22. 质量趋势必须使用明确时间语义。
23. 统计口径必须能够说明和追溯。
24. 用户角色必须按照职责和数据范围进行授权。
25. Dashboard 本身必须接受 UX 质量评价。
26. 重要治理活动必须记录操作者、时间和决策依据。
27. AI 可以辅助分析和治理，但不能绕过必要的人工审批。
28. 历史 Evaluation、Finding、Evidence 和 Recommendation 必须可追溯。

### 最终目标

建立一套将 UX 评价、质量分析、问题处理、改进管理、回归验证和组织治理整合起来的 UX Quality Dashboard。

使 UXQ 能够科学回答：

- 产品当前 UX 质量处于什么状态？
- 哪些维度需要重点关注？
- 哪些指标测量质量不足？
- 当前有哪些已确认问题？
- 哪些问题需要优先处理？
- 诊断结论具有哪些证据？
- 是否发生了真实质量回归？
- 哪些改进建议等待审批？
- 哪些改进正在实施？
- 哪些改进已经得到验证？
- 哪些质量门禁阻断了发布？
- 谁负责审查和处理？
- 当前治理任务是否存在延迟？
- 历史质量趋势是否具有可比性？
- AI 的诊断和建议是否经过审查？
- 所有重要质量决策能否被追溯？

**最终目标：让 UXQ 不仅能够评价产品体验质量，还能够以统一、透明、可审计的工作流持续管理质量问题和改进事项，使 UX 评价结果真正进入产品决策、设计优化、开发实施和质量验证过程，形成持续运行的 UX Quality Governance System。**

---

**文档结束**
