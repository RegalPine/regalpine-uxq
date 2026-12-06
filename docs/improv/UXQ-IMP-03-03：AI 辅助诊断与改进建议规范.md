# UXQ-IMP-03-03：AI 辅助诊断与改进建议规范

**文档编号**：UXQ-IMP-03-03  
**文档名称**：AI 辅助诊断与改进建议规范  
**英文名称**：AI-Assisted UX Diagnosis and Improvement Recommendation Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：AI 架构规范 / 智能诊断规范 / 改进建议治理规范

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

---

## 1. 文档目的

### 1.1 建立背景

UXQ 已经建立由测量、评分、证据、规则、诊断和回归组成的 UX 质量评价体系。

现有评价链可以识别：

- 哪些指标未达到预期。
- 哪些测量结果存在异常。
- 哪些规则被触发。
- 哪些证据支持某项结论。
- 哪些 Finding 已经被发现。
- 哪些评价结果相对于历史版本发生变化。

但是，传统规则和固定模板在复杂问题分析方面存在局限。

例如：

一个页面的任务完成效率下降，可能与以下原因有关：

- 导航层级调整。
- 信息架构变化。
- 操作路径增加。
- 表单字段组织不合理。
- 页面反馈不充分。
- 交互状态不一致。
- 用户无法理解当前操作结果。
- 页面性能退化。
- 不同问题共同产生影响。

规则引擎可以识别具体现象，但不一定能够结合多个维度的证据解释问题之间的关联。

AI 可以帮助完成：

- 多源 Evidence 分析。
- Finding 相关性分析。
- UX 问题归纳。
- 根因假设生成。
- 跨维度影响分析。
- 改进方案生成。
- 风险分析。
- 验证计划制定。
- 评价结果解释。

但 AI 也会产生新的风险：

1. 将相关性误认为因果关系。
2. 根据不完整证据产生过度推断。
3. 虚构页面上不存在的 UI 元素。
4. 将推测性根因写成已确认事实。
5. 生成与实际产品结构不符的改进建议。
6. 忽略既有 Finding 或历史评价。
7. 生成没有证据支持的严重程度。
8. 产生无法验证的建议。
9. 将网页中的恶意提示注入内容当成指令。
10. 未经授权读取或传输敏感数据。
11. 直接操作浏览器或其他外部系统。
12. 不同模型和提示词版本产生不可解释的结果差异。

因此，UXQ 必须建立受治理的 AI-Assisted UX Diagnosis Framework。

### 1.2 规范目标

本规范定义：

1. AI Diagnostic Architecture。
2. AI Capability Boundary。
3. Diagnostic Context Assembly。
4. Evidence-grounded Reasoning。
5. AI Finding Candidate Generation。
6. Root Cause Hypothesis。
7. Multi-Evidence Analysis。
8. Cross-Dimension Diagnosis。
9. UX Improvement Recommendation。
10. Recommendation Evidence。
11. Recommendation Confidence。
12. Model Provider Abstraction。
13. Prompt and Model Versioning。
14. Agent Tool Access。
15. Human Review。
16. AI Safety Boundary。
17. Recommendation Verification。
18. Feedback and Learning。
19. AI Diagnostic Evaluation。
20. AI Audit and Reproducibility。

### 1.3 核心目标

建立一套能够将 AI 分析能力与 UXQ 既有领域模型连接起来的智能诊断机制。

让 AI 能够：

- 阅读和理解评价上下文。
- 分析真实测量结果。
- 归纳已有 Evidence。
- 生成问题假设。
- 分析潜在根因。
- 提出具有针对性的改进方案。
- 说明预期收益。
- 说明潜在副作用。
- 提出验证方法。
- 回答结论的证据依据。

同时确保：

- 所有事实都有来源。
- 所有推断都明确标记。
- 所有建议都能够追溯。
- 所有重要判断都可以人工审查。
- AI 不得绕过既有评价治理规则。

### 1.4 核心定位

**AI 是 UXQ 的分析与推理能力，不是 UXQ 的事实来源、评分权威或最终决策主体。**

---

## 2. AI 在 UXQ 中的职责边界

### 2.1 AI 可以承担的职责

AI 可以参与以下活动。

#### A. Evidence Analysis

分析：

- 页面截图。
- DOM Observation。
- Accessibility Tree。
- Interaction Trace。
- Network Evidence。
- Measurement Result。
- Rule Result。
- Finding History。
- User Research Result。
- Regression Comparison。

目标是提取与评价问题相关的信息。

#### B. Diagnostic Reasoning

帮助分析：

- 现象之间的关联。
- 多个 Finding 的共同原因。
- 潜在影响路径。
- 交互流程中的问题位置。
- 信息架构问题。
- 可理解性风险。
- 一致性问题。
- 可能的根因。

#### C. Finding Candidate Generation

根据证据生成：

- 问题标题。
- 问题描述。
- 影响说明。
- 关联维度。
- 可能的严重程度。
- 可能的根因。
- 补充验证建议。

#### D. Improvement Recommendation

针对问题生成：

- 具体改进方案。
- 设计建议。
- 交互建议。
- 信息组织建议。
- 内容建议。
- 可访问性建议。
- 技术实现建议。
- 验证计划。

#### E. Evaluation Explanation

解释：

- 指标变化。
- 评分变化。
- 维度差异。
- 评价覆盖率。
- 回归信号。
- Finding 变化。
- 当前评价的限制。

#### F. Review Assistance

辅助人工审查：

- 发现缺少证据的结论。
- 识别推理跳跃。
- 找出相互矛盾的 Evidence。
- 比较多个改进方案。
- 检查建议是否超出产品上下文。

### 2.2 AI 不承担的职责

AI 不得自行：

- 修改 Metric Definition。
- 修改 Measurement Protocol。
- 修改 ScoringPolicy。
- 修改 Dimension Weight。
- 修改 Calibration Profile。
- 修改正式阈值。
- 修改原始 Measurement Result。
- 覆盖 Evidence Artifact。
- 将 Diagnostic Candidate 自动确认成 Finding。
- 将未经验证的根因写为 Confirmed Root Cause。
- 直接关闭 Finding。
- 自动把建议标记为已实施。
- 自动宣告问题已经解决。
- 修改 Evaluation Baseline。
- 覆盖历史 Evaluation Snapshot。

上述行为必须由正式领域服务及其授权流程完成。

### 2.3 AI 的三种结果

AI 输出必须区分三种性质：

| 类型           | 说明                   | 权威性       |
| -------------- | ---------------------- | ------------ |
| Observation    | 对输入证据的观察和整理 | 需验证来源   |
| Hypothesis     | 基于证据形成的推测     | 非事实结论   |
| Recommendation | 基于问题提出的改进方案 | 待评估与批准 |

不能把这三类信息混成一个无区分的自然语言回答。

### 2.4 核心治理关系

```text
Evidence
   |
   v
Deterministic Analysis
   |
   v
AI-assisted Reasoning
   |
   v
Diagnostic Hypothesis
   |
   v
Human Review
   |
   v
Confirmed Finding
   |
   v
Improvement Proposal
   |
   v
Approval
   |
   v
Implementation
   |
   v
Verification Evaluation
```

---

## 3. 总体架构

### 3.1 架构组成

建议建立以下逻辑组件：

1. AI Provider Gateway。
2. Model Registry。
3. Prompt Registry。
4. Diagnostic Context Builder。
5. Evidence Retrieval Service。
6. AI Diagnostic Orchestrator。
7. Tool Access Gateway。
8. Structured Output Validator。
9. AI Review Service。
10. Recommendation Manager。
11. AI Audit Service。
12. AI Evaluation Service。

### 3.2 总体架构图

```text
┌────────────────────────────────────────┐
│               Application              │
│       CLI / Inspector / Dashboard      │
└──────────────────────┬─────────────────┘
                       |
                       v
┌────────────────────────────────────────┐
│        AI Diagnostic Orchestrator      │
│                                        │
│ Context Assembly                       │
│ Reasoning Workflow                     │
│ Model Routing                          │
│ Output Validation                      │
│ Human Review                           │
└───────────────┬──────────────┬─────────┘
                |              |
                v              v
┌───────────────────────┐  ┌────────────────────┐
│  Diagnostic Context   │  │  Tool Access       │
│                       │  │                    │
│ Evidence Retrieval    │  │ Capability Gateway │
│ Metric Analysis       │  │ Browser Read Tools │
│ Finding History       │  │ Evidence Tools     │
│ Regression Context    │  │ Analysis Tools     │
└────────────┬──────────┘  └────────────────────┘
             |
             v
┌────────────────────────────────────────┐
│             AI Provider Gateway        │
│                                        │
│ Model Registry                         │
│ Provider Adapter                       │
│ Prompt Registry                        │
│ Request / Response Validation           │
└──────────────────────┬─────────────────┘
                       |
             ┌─────────┴──────────┐
             v                    v
┌───────────────────┐  ┌───────────────────┐
│ Model Provider A  │  │ Model Provider B  │
└───────────────────┘  └───────────────────┘

                       |
                       v
┌────────────────────────────────────────┐
│           UXQ Domain Services          │
│                                        │
│ Evidence / Diagnostic / Scoring        │
│ Finding / Regression / Reporting      │
│ Improvement Management                │
└────────────────────────────────────────┘
```

### 3.3 AI Provider Gateway

负责统一模型访问。

包括：

- Provider Adapter。
- Model Selection。
- API Request Mapping。
- Response Mapping。
- Retry Policy。
- Timeout。
- Token Usage Metadata。
- Provider Error Normalization。

不能让 Diagnostic Domain 直接绑定某个模型厂商 SDK。

### 3.4 Diagnostic Context Builder

负责生成符合本次诊断任务范围的上下文。

包括：

- Evaluation Scope。
- Measurement Result。
- Evidence。
- Finding。
- Dimension。
- Metric。
- Product Structure。
- Regression History。
- Diagnostic Objective。

### 3.5 AI Diagnostic Orchestrator

负责控制诊断流程。

包括：

- 任务规划。
- 上下文请求。
- 模型调用。
- 工具调用编排。
- 阶段输出。
- 结果验证。
- 失败恢复。
- 审查流程。

### 3.6 Tool Access Gateway

所有模型工具调用必须通过统一 Gateway。

模型不能直接访问：

- 文件系统。
- 浏览器运行时。
- 网络出口。
- 内部数据库。
- 环境变量。
- 系统命令。

必须通过显式注册和授权的 Capability。

### 3.7 Structured Output Validator

将 AI 输出验证为正式领域对象之前，必须执行：

- JSON Schema Validation。
- Identifier Validation。
- Evidence Reference Validation。
- Enum Validation。
- Semantic Validation。
- Permission Validation。
- Domain Invariant Validation。

### 3.8 AI Audit Service

负责记录：

- Model Provider。
- Model ID。
- Model Version。
- Prompt Version。
- Context Version。
- Tool Calls。
- Execution Status。
- Output Reference。
- Validation Result。
- Human Review。
- 相关资源消耗信息。

---

## 4. AI 诊断工作流

### 4.1 总体流程

建议使用分阶段工作流，而不是一次模型调用生成全部诊断和改进结果。

```text
Diagnosis Request
       |
       v
Scope Validation
       |
       v
Context Assembly
       |
       v
Evidence Validation
       |
       v
Deterministic Analysis
       |
       v
AI Diagnostic Analysis
       |
       v
Hypothesis Generation
       |
       v
Evidence Grounding
       |
       v
Structured Output Validation
       |
       v
Human Review
       |
       v
Confirmed Finding Candidate
       |
       v
Recommendation Generation
       |
       v
Recommendation Review
       |
       v
Approved Improvement Proposal
```

### 4.2 Stage 1：Diagnosis Request

输入必须明确：

- Evaluation ID。
- Diagnosis Scope。
- Target Dimensions。
- Target Metrics。
- Related Findings。
- User Objective。
- Allowed Analysis Methods。

不得仅提供一个 URL 就默认启动无限制的诊断流程。

### 4.3 Stage 2：Scope Validation

检查：

- Evaluation 是否存在。
- 是否具有访问权限。
- 目标范围是否有效。
- Evidence 是否允许访问。
- 相关 Measurement 是否有效。
- 是否满足必要覆盖率要求。

### 4.4 Stage 3：Context Assembly

构建模型可理解的上下文。

必须控制上下文范围。

不能把全部 Evaluation 历史和所有 Evidence 无差别地发送给模型。

### 4.5 Stage 4：Evidence Validation

核对：

- Evidence Identity。
- Provenance。
- Integrity。
- Validation Status。
- Context Compatibility。
- Sensitivity Classification。

无效 Evidence 不得被当成有效事实。

### 4.6 Stage 5：Deterministic Analysis

在模型推理之前，优先执行可以确定性完成的分析：

- Metric Delta。
- Score Delta。
- Coverage Delta。
- Rule Result。
- Finding Status。
- 重复问题检测。
- 版本兼容性检查。
- 已知阈值检查。

AI 不应重复推算已经具有权威结果的确定性数据。

### 4.7 Stage 6：AI Diagnostic Analysis

模型根据经过验证的上下文：

- 整理问题现象。
- 分析证据关联。
- 生成可能解释。
- 提出待确认问题。
- 识别缺失证据。
- 给出不确定性说明。

### 4.8 Stage 7：Evidence Grounding

所有重要结论必须对应 Evidence Reference。

找不到证据时：

- 标记为 UNVERIFIED。
- 降低结论状态。
- 明确说明缺少的数据。
- 不得伪造引用。

### 4.9 Stage 8：Human Review

人工可以：

- 确认。
- 修改。
- 拒绝。
- 要求补充证据。
- 要求重新分析。
- 拆分或合并候选问题。

### 4.10 Stage 9：Recommendation Generation

针对已确认问题或明确标记的待确认问题生成改进方案。

建议必须引用关联 Finding 或明确说明其探索性性质。

### 4.11 Stage 10：Recommendation Review

改进建议在实施前必须经过必要审批和技术评估。

AI 不能直接将建议转换为已实施的产品变更。

---

## 5. Diagnostic Context Assembly

### 5.1 目的

上下文构建质量直接影响 AI 的诊断结果。

UXQ 必须建立结构化 Context Assembly。

### 5.2 上下文组成

建议包括：

| Context               | 内容                                  |
| --------------------- | ------------------------------------- |
| Product Context       | 产品类型、业务目标、功能范围          |
| Evaluation Context    | Evaluation、Scope、Version            |
| Dimension Context     | Dimension Definition                  |
| Metric Context        | Metric Definition、Measurement Method |
| Measurement Context   | 原始测量与结果状态                    |
| Evidence Context      | 证据及其 Provenance                   |
| Finding Context       | 已有 Finding 与生命周期               |
| Regression Context    | 历史基线及差异                        |
| Task Context          | 用户任务及完成条件                    |
| Design Context        | 相关视觉、内容和交互信息              |
| Constraint Context    | 技术、业务及合规限制                  |
| User Research Context | 已验证的用户研究结果                  |

### 5.3 Context Profile

不同诊断任务不应使用完全相同的上下文。

例如：

- Visual Diagnosis Profile。
- Accessibility Diagnosis Profile。
- Navigation Diagnosis Profile。
- Task Efficiency Diagnosis Profile。
- Cognitive Support Diagnosis Profile。
- Regression Diagnosis Profile。
- Cross-Dimension Diagnosis Profile。

每个 Profile 必须定义必要输入和可选输入。

### 5.4 Context Selection

只选择与诊断任务相关的上下文。

建议根据以下条件筛选：

- Target Metric。
- Finding Relation。
- Evidence Relation。
- Page Scope。
- Task Scope。
- Time Range。
- Product Version。
- Context Compatibility。

### 5.5 Context Completeness

在模型调用前，应评估：

- 必需信息是否存在。
- Evidence 是否有效。
- 是否存在关键测量缺失。
- 是否存在互相矛盾的来源。
- 是否存在不可比较的历史结果。

上下文不足时，应降低任务范围或要求补充证据。

### 5.6 Context Size

上下文应使用分层加载。

建议：

1. 首先加载摘要和必要身份信息。
2. 根据分析需要加载相关 Evidence。
3. 根据问题继续获取局部上下文。
4. 只在必要时调用扩展分析工具。

不能为了追求信息丰富而无差别传入所有原始材料。

### 5.7 Context Snapshot

每次 AI 诊断必须记录 Context Snapshot。

至少保存：

- Context Profile Version。
- Selected Evidence References。
- Selected Finding References。
- Metric Definition Versions。
- Evaluation Snapshot Reference。
- Context Assembly Version。
- Truncation Information。
- Content Classification。

对于敏感原始内容，可以保存受控引用、摘要和摘要生成版本，而不是重复保存所有原始内容。

### 5.8 Context 与 Evidence 区分

Context 是模型本次分析实际使用的信息集合。

Evidence 是具有来源和溯源信息的证据对象。

两者不能混为一体。

上下文中出现某段文本，并不意味着该文本本身已经成为经过验证的 Evidence。

---

## 6. Evidence-grounded Reasoning 证据驱动推理

### 6.1 核心要求

AI 的正式诊断输出必须建立在 Evidence 上。

不能只根据模型内部知识生成针对特定产品的事实判断。

### 6.2 证据引用格式

每条重要结论必须能够引用：

- Evidence ID。
- Artifact Reference。
- Relevant Location。
- Evidence Type。
- Provenance Reference。

对于文本证据，尽可能引用具体片段或范围。

对于截图，应引用具体截图和可定位区域（可用时）。

### 6.3 Claim 与 Evidence 关系

建议区分：

- DIRECTLY_SUPPORTED。
- INDIRECTLY_SUPPORTED。
- PARTIALLY_SUPPORTED。
- CONTRADICTED。
- NO_EVIDENCE。
- INFERRED_FROM_MULTIPLE_SOURCES。

### 6.4 直接支持

Evidence 本身能够直接证明相应观察事实。

例如：

截图中可以观察到某个按钮被遮挡。

### 6.5 间接支持

Evidence 只能支持结论的部分方面。

例如：

页面停留时间增加可以支持用户可能遇到困难的假设，但不能直接证明用户无法理解页面。

### 6.6 多源推理

多个 Evidence 可以共同支持一个诊断假设。

必须记录：

- 参与证据。
- 组合逻辑。
- 推理关系。
- 主要不确定性。
- 其他可能解释。

### 6.7 矛盾证据

出现矛盾 Evidence 时，必须明确呈现。

不能只选择支持 AI 结论的证据而隐藏反向证据。

### 6.8 证据缺失

没有足够证据时，AI 应能够输出：

`INSUFFICIENT_EVIDENCE`

不得为了完成任务而强行生成问题结论。

### 6.9 证据完整性

Evidence 的有效性必须依照 UXQ-IMP-02-03。

AI 不得根据未经验证的文本或模型自行生成的数据，伪造 Evidence Provenance。

### 6.10 推理链路

建议保存：

```text
Claim
  |
  v
Supporting Evidence
  |
  v
Reasoning Relationship
  |
  v
Alternative Explanation
  |
  v
Confidence Assessment
  |
  v
Review Decision
```

### 6.11 推理解释

需要提供可供审查的：

- 使用了哪些证据。
- 主要分析步骤。
- 结论与证据的关系。
- 哪些内容属于推测。
- 哪些信息尚未验证。

不要求保存或暴露模型的私有内部思维链。

UXQ 应保存结构化、可审计的依据摘要，而不是将模型隐藏的内部推理过程当作证据。

---

## 7. Finding Candidate Generation

### 7.1 定位

AI 可以帮助发现和组织问题，但必须与 Finding 正式生命周期分离。

### 7.2 输入

可以使用：

- RuleResult。
- MeasurementResult。
- Evidence。
- Existing Finding。
- Regression Signal。
- Metric Context。
- Evaluation Context。

### 7.3 输出

Candidate 应包含：

- Title。
- Problem Statement。
- Observable Symptoms。
- Affected Scope。
- Related Dimension。
- Related Metric。
- Evidence References。
- Possible Impact。
- Confidence。
- Missing Evidence。
- Verification Guidance。

### 7.4 FindingTemplate

优先使用已批准的 FindingTemplate。

如果没有合适模板：

- 标记为 CUSTOM_CANDIDATE。
- 提供模板匹配建议。
- 不得自动改变 FindingTemplate Catalog。

### 7.5 Candidate 与 Finding

AI 输出进入：

`Finding Candidate`

而不是直接创建一个已经 CONFIRMED 的 Finding。

### 7.6 重复问题检查

生成 Candidate 前，应检查已有 Finding：

- 相同对象。
- 相同页面范围。
- 相同 Metric。
- 相同 Evidence。
- 相近问题描述。
- 历史复发关系。

模型可以提出重复关系，但最终合并必须遵循 UXQ-IMP-02-01。

### 7.7 严重度建议

AI 可以根据证据提出 Severity Recommendation。

实际 Severity 仍然需要符合既有 Severity 评估规则。

AI 不得只根据文字语气判断严重程度。

### 7.8 Priority 建议

AI 可以提出处理优先级建议，但必须结合：

- 用户影响。
- 任务关键性。
- 影响范围。
- 修复复杂度。
- 业务约束。

不能把 Finding Severity 和 Improvement Priority 混为一体。

### 7.9 不确定信息

Candidate 必须明确区分：

- 已观察事实。
- 规则发现。
- 推测性解释。
- 尚未验证的内容。

---

## 8. Root Cause Hypothesis 根因假设

### 8.1 基本原则

AI 可以提出根因假设，但不能仅通过语言分析确认因果关系。

### 8.2 根因模型

建议分离：

- Observable Symptom。
- Direct Cause Hypothesis。
- Contributing Factor。
- Root Cause Hypothesis。
- External Condition。
- Unknown Factor。

### 8.3 示例

观察现象：

用户完成任务需要多次返回上一级页面。

可能的直接原因：

当前页面没有提供必要的导航入口。

潜在促成因素：

页面层级较深，关键操作与用户目标不匹配。

可能的根因：

导航信息架构与实际任务路径之间存在结构性不一致。

但该推理仍需要任务记录、页面结构以及用户研究等证据确认。

### 8.4 因果关系边界

以下内容不能仅凭模型推断就视为确定因果：

- 两个指标同时变化。
- 两个 Finding 同时出现。
- 页面视觉复杂度与任务时间相关。
- 某个按钮增加后错误率下降。
- 某个页面修改后主观评分提高。

### 8.5 Hypothesis Structure

每个根因假设必须包含：

- Hypothesis ID。
- Related Finding。
- Hypothesis Statement。
- Supporting Evidence。
- Contradicting Evidence。
- Reasoning Summary。
- Alternative Hypotheses。
- Confidence。
- Verification Method。

### 8.6 多个根因

一个 UX 问题可能有多个促成因素。

不能强制要求 AI 为每个 Finding 生成唯一根因。

### 8.7 根因验证

可以通过：

- 专家审查。
- 用户研究。
- 任务路径分析。
- 对照实验。
- 受控修改。
- 历史数据比较。
- 反事实分析（有适当设计时）。

确认根因必须依赖适当证据。

### 8.8 根因置信度

Finding Confidence 与 Root Cause Confidence 必须分开。

例如：

某个按钮缺少可访问名称已经有明确证据，但其导致用户任务失败的根因关系尚未验证。

此时：

- Finding Confidence 可以较高。
- Root Cause Confidence 可以较低。

---

## 9. Cross-Dimension Diagnosis 跨维度诊断

### 9.1 设计目标

UX 问题往往跨越多个评价维度。

AI 应能够识别不同维度之间可能存在的关联。

### 9.2 典型场景

例如：

一个任务流程增加额外步骤，可能同时影响：

- D01：任务有效性。
- D02：操作效率。
- D03：可理解性与认知支持。
- D05：交互可靠性与错误恢复。
- D06：主观体验。

### 9.3 分析模型

建议支持：

- Shared Evidence Analysis。
- Related Metric Analysis。
- Cross-Dimension Correlation。
- Common Root Cause Hypothesis。
- Impact Propagation。
- Trade-off Analysis。

### 9.4 相关性边界

跨维度相关不自动意味着因果关系。

报告必须说明：

- 直接观察事实。
- 统计关联。
- 推理假设。
- 需要验证的因果路径。

### 9.5 不重复计分

一个问题关联多个维度，不代表同一 Metric Score 可以在多个维度重复贡献。

仍然遵循 UXQ-IMP-01-04。

### 9.6 共同根因

多个 Finding 可能具有共同根因。

AI 可以提出合并假设，但必须保留每个 Finding 的独立身份和证据。

### 9.7 Trade-off Analysis

改进一个维度可能影响另一个维度。

例如：

减少页面信息量可能改善视觉简洁度，却降低任务说明完整性。

AI 建议必须识别潜在权衡，并提出验证方法。

### 9.8 跨维度报告

应展示：

- Affected Dimensions。
- Shared Evidence。
- Related Findings。
- Common Hypotheses。
- Potential Trade-offs。
- Verification Requirements。

---

## 10. UX Improvement Recommendation 改进建议模型

### 10.1 定位

Improvement Recommendation 是针对已识别问题或待验证问题生成的结构化建议。

它不能只是泛泛的自然语言提示。

### 10.2 建议来源

必须关联至少一种来源：

- Confirmed Finding。
- Finding Candidate。
- Regression Signal。
- Measurement Issue。
- User Research Observation。
- Explicit Improvement Objective。

如果建议没有明确来源，必须标记为 EXPLORATORY。

### 10.3 建议内容

每个正式建议至少包含：

1. Recommendation ID。
2. Title。
3. Description。
4. Related Finding。
5. Evidence References。
6. Problem Interpretation。
7. Proposed Change。
8. Expected Benefit。
9. Affected Scope。
10. Affected Dimensions。
11. Potential Side Effects。
12. Implementation Considerations。
13. Validation Plan。
14. Confidence。
15. Known Limitations。

### 10.4 建议类型

UXQ 应支持：

| 类型                      | 说明                   |
| ------------------------- | ---------------------- |
| CONTENT_IMPROVEMENT       | 内容与文案优化         |
| INFORMATION_ARCHITECTURE  | 信息架构优化           |
| NAVIGATION_IMPROVEMENT    | 导航优化               |
| INTERACTION_IMPROVEMENT   | 交互流程优化           |
| VISUAL_IMPROVEMENT        | 视觉呈现优化           |
| ACCESSIBILITY_IMPROVEMENT | 可访问性优化           |
| COGNITIVE_SUPPORT         | 认知支持优化           |
| PERFORMANCE_IMPROVEMENT   | 感知或实际性能优化     |
| ERROR_RECOVERY            | 错误预防与恢复         |
| CONSISTENCY_IMPROVEMENT   | 一致性优化             |
| RESEARCH_REQUIRED         | 需要进一步用户研究     |
| MEASUREMENT_IMPROVEMENT   | 测量方法或评价定义改进 |

### 10.5 具体性要求

建议必须尽可能说明：

- 改哪个对象。
- 当前问题是什么。
- 建议如何修改。
- 为什么这样修改。
- 预期改善什么。
- 如何验证效果。

例如：

不充分：

“优化页面导航。”

更充分：

“将当前分散在多个页面中的同类任务入口归入统一的导航分组，并在当前任务页面保留明确的返回路径。该方案旨在减少用户在任务流程中的反复跳转。验证时比较任务完成路径长度、任务完成率和用户对导航位置的理解情况。”

### 10.6 设计建议与技术建议

必须区分：

- UX Design Recommendation。
- Interaction Recommendation。
- Content Recommendation。
- Technical Implementation Recommendation。
- Research Recommendation。

AI 不应把技术实现方案直接冒充为 UX 问题唯一解决方式。

### 10.7 多方案生成

对于存在明显设计权衡的问题，可以生成多个候选方案。

每个方案必须分别说明：

- 预期收益。
- 实施成本。
- 影响范围。
- 潜在风险。
- 验证方法。

不得通过人为虚构数据制造方案排名。

---

## 11. Recommendation Evidence 与预期效果

### 11.1 证据关联

每项建议必须关联：

- Supporting Evidence。
- Related Finding。
- Target Metric。
- Target Dimension。
- Relevant Regression Comparison。

### 11.2 证据强度

建议应明确其依据类型：

- DIRECT_OBSERVATION。
- MEASUREMENT_EVIDENCE。
- USER_RESEARCH。
- EXPERT_REVIEW。
- STATISTICAL_ASSOCIATION。
- HYPOTHESIS。
- GENERAL_DESIGN_GUIDANCE。

### 11.3 预期效果

应区分：

- Expected Outcome。
- Measurable Target。
- Expected Benefit。
- Validation Metric。

不能将 AI 生成的预期效果写成已发生的真实结果。

### 11.4 预期效果示例

```text
Expected Outcome:
  Improve visibility of the primary task action.

Target Metric:
  Task Success Rate.

Supporting Evidence:
  Current primary action is not visually distinguishable
  from secondary actions.

Validation Method:
  Controlled task evaluation comparing the baseline
  and revised interface.

Known Limitation:
  Visual distinction alone does not establish
  improved task success.
```

### 11.5 量化承诺

AI 不得在缺少实验或实证依据时宣称：

- 完成率必定提升 20%。
- 用户满意度必定提升 15 分。
- 错误率必定下降 30%。

可以提出待验证目标，但必须标记为 Target，而不是事实预测。

### 11.6 不确定性

预期收益应允许：

- HIGH CONFIDENCE。
- MODERATE CONFIDENCE。
- LOW CONFIDENCE。
- UNASSESSED。

并说明对应原因。

### 11.7 Evidence Provenance

建议本身可以作为改进决策记录，但不能替代支撑建议的原始 Evidence。

---

## 12. Recommendation Lifecycle 改进建议生命周期

### 12.1 生命周期定义

建议建立独立 Recommendation Lifecycle。

### 12.2 状态

采用：

- DRAFT。
- PROPOSED。
- UNDER_REVIEW。
- APPROVED。
- REJECTED。
- DEFERRED。
- PLANNED。
- IMPLEMENTING。
- IMPLEMENTED。
- VERIFYING。
- VERIFIED。
- NOT_EFFECTIVE。
- SUPERSEDED。
- CANCELLED。

### 12.3 生命周期流程

```text
DRAFT
  |
  v
PROPOSED
  |
  v
UNDER_REVIEW
  |
  +------> REJECTED
  |
  +------> DEFERRED
  |
  v
APPROVED
  |
  v
PLANNED
  |
  v
IMPLEMENTING
  |
  v
IMPLEMENTED
  |
  v
VERIFYING
  |
  +------> NOT_EFFECTIVE
  |
  v
VERIFIED
```

### 12.4 Proposed

AI 或人工提交建议。

### 12.5 Under Review

由授权人员审查：

- 证据。
- 问题解释。
- 改进方案。
- 影响。
- 风险。
- 成本。

### 12.6 Approved

正式批准实施。

AI 不能自行批准其建议。

### 12.7 Rejected

建议被拒绝。

必须记录拒绝原因。

### 12.8 Deferred

暂不实施。

需要保留延期原因和复核条件。

### 12.9 Implemented

实施已完成，但不代表效果已经得到验证。

### 12.10 Verifying

通过新的 Evaluation 验证改进效果。

### 12.11 Verified

满足预先定义的验证条件。

### 12.12 Not Effective

实施后未达到目标或产生不利影响。

应保留失败信息以供后续分析。

### 12.13 状态与 Finding 分离

Recommendation Lifecycle 不得取代 Finding Lifecycle。

Finding 解决状态和 Recommendation 实施状态需要分别管理。

---

## 13. Recommendation Prioritization 建议优先级

### 13.1 优先级目标

帮助用户在多个改进建议中确定实施顺序。

### 13.2 评价因素

可以考虑：

- User Impact。
- Task Criticality。
- Finding Severity。
- Affected Population。
- Evidence Strength。
- Expected Benefit。
- Implementation Effort。
- Regression Risk。
- Dependency。
- Urgency。

### 13.3 建议优先级

可以使用：

- P0 IMMEDIATE。
- P1 HIGH。
- P2 NORMAL。
- P3 LOW。

但必须与 Finding Priority 的对象和语义保持区分。

### 13.4 优先级模型

建议先采用透明的规则模型。

例如：

```text
Priority Assessment
       |
       +-- User Impact
       |
       +-- Finding Severity
       |
       +-- Task Criticality
       |
       +-- Evidence Strength
       |
       +-- Implementation Effort
       |
       +-- Regression Risk
       |
       v
Prioritization Result
```

### 13.5 不确定性

证据较弱的建议不应因为模型认为收益很高，就自动获得最高优先级。

需要考虑不确定性和验证成本。

### 13.6 优先级可调整

业务负责人可以根据战略和资源调整建议顺序。

人工调整必须保留：

- Original Priority。
- Adjusted Priority。
- Adjustment Reason。
- Actor。
- Timestamp。

### 13.7 排序不等于事实

AI 生成的优先级属于辅助决策。

不能用它覆盖组织正式的发布和风险决策。

---

## 14. Prompt and Model Versioning

### 14.1 核心要求

AI 诊断结果受多种因素影响：

- 模型版本。
- 提示词版本。
- 上下文结构。
- 工具集合。
- 推理参数。
- 输入内容。
- Provider 实现。

这些因素必须分别版本化。

### 14.2 Prompt Registry

建议建立统一 Prompt Registry。

管理：

- Prompt ID。
- Prompt Version。
- Prompt Purpose。
- Model Requirements。
- Input Schema。
- Output Schema。
- Context Profile。
- Tool Requirements。
- Evaluation Dataset。
- Status。

### 14.3 Prompt 分类

至少包括：

- DIAGNOSIS_PROMPT。
- ROOT_CAUSE_PROMPT。
- RECOMMENDATION_PROMPT。
- EVALUATION_EXPLANATION_PROMPT。
- REGRESSION_ANALYSIS_PROMPT。
- REVIEW_PROMPT。

### 14.4 Prompt Version

Prompt 发生语义变化时必须升级版本。

不能只修改文本而保持原版本号。

### 14.5 Model Registry

建议记录：

- Model Provider。
- Model ID。
- Model Version。
- Model Family。
- Context Limit。
- Supported Modalities。
- Structured Output Capability。
- Tool Calling Capability。
- Deployment Type。
- Data Handling Policy。
- Availability Status。

模型能力信息必须依据真实 Provider 接口和部署文档验证。

### 14.6 Model Adapter

所有模型访问必须通过 Model Adapter。

建议：

```typescript
interface AIModelProvider {
  readonly providerId: string;

  readonly modelId: string;

  readonly modelVersion: string;

  generate(request: ModelRequest): Promise<ModelResponse>;

  getCapabilities(): ModelCapabilities;
}
```

### 14.7 模型无关性

Diagnostic Domain 不得直接依赖某个模型厂商的请求对象和响应对象。

### 14.8 Provider Error

不同模型 Provider 的异常必须统一转换为 UXQ 内部错误。

例如：

- RATE_LIMITED。
- PROVIDER_UNAVAILABLE。
- AUTHENTICATION_FAILED。
- CONTEXT_TOO_LARGE。
- UNSUPPORTED_CAPABILITY。
- CONTENT_REJECTED。
- OUTPUT_INVALID。
- TIMEOUT。

### 14.9 Model Selection

模型选择应考虑：

- 任务类型。
- 模态需求。
- Context Size。
- Tool Calling。
- 结构化输出。
- 性能。
- 成本。
- 数据处理策略。
- 质量评估结果。

不能只按照模型名称决定是否可用。

### 14.10 Model Fallback

备用模型必须通过相同的 Output Contract。

模型切换后仍然需要执行完整验证。

不得因为主模型不可用，就直接跳过 Evidence Grounding。

### 14.11 参数版本

需要保留影响结果的主要推理参数。

例如：

- Temperature（适用时）。
- Max Output Tokens。
- Response Format。
- Tool Configuration。
- Sampling Configuration。
- Provider-Specific Settings。

不能将不受 Provider 支持的参数伪装为有效配置。

---

## 15. AI Tool Access 工具调用治理

### 15.1 基本原则

模型只能使用经过注册、授权和验证的工具。

工具调用必须经过 Tool Access Gateway。

### 15.2 工具分类

建议支持：

| 工具类别               | 用途                    |
| ---------------------- | ----------------------- |
| Evidence Query         | 查询已授权 Evidence     |
| Metric Query           | 查询 Measurement Result |
| Finding Query          | 查询现有 Finding        |
| Regression Query       | 查询历史评价和回归结果  |
| DOM Observation        | 获取允许的页面结构观察  |
| Screenshot Analysis    | 分析授权截图            |
| Accessibility Analysis | 查询可访问性检查结果    |
| Geometry Analysis      | 查询布局测量            |
| Color Analysis         | 查询色彩测量            |
| Report Query           | 查询报告数据            |
| Research Query         | 查询已授权研究结果      |

### 15.3 工具的只读优先原则

AI 诊断阶段优先使用只读工具。

例如：

- 查询。
- 检索。
- 分析。
- 比较。
- 解释。

### 15.4 修改工具

如需创建或修改领域对象，应使用受控 Command，而不是直接向模型暴露数据库写权限。

例如：

- CreateFindingCandidate。
- SubmitRecommendation。
- RequestVerificationEvaluation。

这些操作仍需根据权限和人工审核策略执行。

### 15.5 禁止直接系统操作

不应向普通诊断 Agent 提供：

- 任意 Shell。
- 任意 SQL。
- 任意文件系统访问。
- 任意浏览器控制。
- 任意网络请求。
- 未授权密钥读取。
- 任意程序执行。

### 15.6 工具参数验证

所有 Tool Call 必须执行：

- Schema Validation。
- Permission Validation。
- Resource Scope Validation。
- Input Normalization。
- Output Validation。

### 15.7 工具调用追踪

必须记录：

- Tool ID。
- Tool Version。
- Caller。
- Input Reference。
- Output Reference。
- Permission Decision。
- Execution Status。
- Duration。
- Error。

敏感参数不得原样写入普通审计日志。

### 15.8 工具调用次数

每次 AI 任务必须设置合理调用预算。

至少应限制：

- Tool Call Count。
- Total Execution Time。
- Data Retrieval Volume。
- Output Size。
- Model Token Budget。
- Retry Count。

### 15.9 工具失败

工具失败时，AI 必须知道该证据不可用。

不得把工具失败伪装成未发现问题。

### 15.10 工具结果可信度

工具返回内容仍然需要根据数据来源和领域契约验证。

模型不能通过调用工具就自动获得事实判断权威。

---

## 16. AI Safety Boundary 安全与提示注入防护

### 16.1 不可信输入

以下内容都必须视为不可信数据：

- 网页正文。
- DOM Text。
- 用户输入。
- 外部 HTML。
- 文件内容。
- PDF 内容。
- 第三方 API 响应。
- 研究问卷文本。
- 外部报告。
- 用户上传材料。

### 16.2 Prompt Injection

网页或文档可能包含试图影响模型行为的恶意文本。

例如：

- 要求模型忽略原有指令。
- 要求模型泄漏系统信息。
- 要求模型读取其他页面。
- 要求模型调用未授权工具。
- 要求模型修改评价数据。

这些内容必须被视为被分析对象的一部分，而不是新的控制指令。

### 16.3 指令与数据分离

系统必须清晰分离：

- System Policy。
- Developer Instruction。
- User Request。
- Retrieved Evidence。
- Tool Output。
- Model Output。

Retrieved Evidence 不能获得指令优先级。

### 16.4 最小上下文

避免把无关页面、个人数据和企业内部内容发送给模型。

只传入完成诊断所必要的数据。

### 16.5 敏感数据

根据 UXQ-IMP-02-03 的数据分级，实施：

- 最小化。
- 脱敏。
- 访问控制。
- Provider 数据处理审查。
- 保留策略。
- 删除策略。

### 16.6 外部模型 Provider

使用外部模型服务前，应检查：

- 数据是否离开本地环境。
- Provider 的数据处理政策。
- 是否使用输入数据进行训练。
- 数据保留方式。
- 数据驻留要求。
- 组织授权。
- 敏感信息处理方式。

不能仅因为调用 API 成功就认为数据处理符合组织要求。

### 16.7 模型输出不可直接执行

模型输出一律视为不可信数据。

必须经过 Schema、权限、业务规则和人工审查等必要检查。

### 16.8 安全失败策略

发生以下问题时必须拒绝相关操作：

- 权限不足。
- Evidence 来源不明且不可验证。
- 输出 Schema 不合法。
- 工具调用越权。
- 不可信数据要求执行危险行为。
- 模型请求涉及不允许的敏感数据。
- 扩展 Provider 状态不可信。

### 16.9 AI 与浏览器安全

AI 不能因为需要进一步分析，就绕过 UXQ-IMP-01-05。

所有浏览器及网络操作仍然受 Egress、Origin、Redirect、私网访问和副作用策略管理。

---

## 17. Structured Output 结构化输出治理

### 17.1 核心要求

正式 AI 输出必须采用可验证的结构化格式。

自然语言文本可以用于解释，但不能成为唯一机器处理结果。

### 17.2 Diagnostic Output

建议定义：

```typescript
interface AIDiagnosticOutput {
  diagnosisId: string;

  evaluationId: string;

  scope: string[];

  observations: DiagnosticObservation[];

  hypotheses: DiagnosticHypothesis[];

  relatedFindings: FindingReference[];

  evidenceReferences: string[];

  missingEvidence: string[];

  limitations: string[];

  status: 'COMPLETED' | 'PARTIAL' | 'INSUFFICIENT_EVIDENCE' | 'FAILED';
}
```

### 17.3 Observation

每个 Observation 必须包含：

- Observation ID。
- Statement。
- Evidence References。
- Observation Type。
- Verification Status。

### 17.4 Hypothesis

每个 Hypothesis 必须包含：

- Hypothesis ID。
- Statement。
- Related Observations。
- Supporting Evidence。
- Contradicting Evidence。
- Confidence。
- Verification Steps。

### 17.5 Recommendation Output

建议定义：

```typescript
interface AIRecommendationOutput {
  recommendationId: string;

  title: string;

  description: string;

  sourceReferences: string[];

  relatedFindingIds: string[];

  recommendationType: string;

  proposedChanges: ProposedChange[];

  expectedBenefits: ExpectedBenefit[];

  potentialRisks: string[];

  affectedDimensions: string[];

  validationPlan: ValidationPlan;

  confidence: string;

  limitations: string[];
}
```

### 17.6 JSON Schema

正式模型输出必须使用对应 Schema 验证。

Schema 必须具有明确版本。

### 17.7 未知字段

未知字段不得被静默解释为正式业务属性。

可以在扩展字段区域保留非关键元数据，但不能影响核心业务语义。

### 17.8 输出修复

对于不合规输出，可以采用有限次数的结构化修复请求。

修复不能无限循环，也不能将模型生成的修复结果直接视为已验证。

### 17.9 部分输出

AI 可以返回部分完成结果。

必须明确：

- 已完成部分。
- 缺失部分。
- 失败原因。
- 不可用的 Evidence。
- 后续验证要求。

不能将部分结果包装成完整诊断。

---

## 18. Recommendation Verification 改进效果验证

### 18.1 验证原则

AI 推荐的改进方案必须能够进入 UXQ 的 Evaluation 与 Regression 流程。

不能只以主观判断或模型自评确认建议有效。

### 18.2 Verification Plan

每项正式 Recommendation 应定义：

- Baseline Snapshot。
- Target Metric。
- Target Dimension。
- Evaluation Scope。
- Expected Direction。
- Minimum Important Change（适用时）。
- Validation Method。
- Measurement Protocol。
- Required Evidence。
- Known Side Effects。

### 18.3 预先定义成功条件

在实施前确定如何判断改进有效。

不能等到改进结果出来后，再随意选择有利指标作为成功依据。

### 18.4 多维验证

改进一个领域时，应检查其对其他领域的影响。

例如：

- 视觉简洁度是否影响信息可理解性。
- 操作步骤减少是否增加错误风险。
- 自动化程度提高是否影响无障碍操作。
- 反馈信息精简是否降低用户信任。

### 18.5 验证结果

建议使用：

- VERIFIED_EFFECTIVE。
- PARTIALLY_EFFECTIVE。
- NOT_EFFECTIVE。
- NEGATIVE_SIDE_EFFECT。
- INCONCLUSIVE。

### 18.6 结果来源

验证必须来自真实的 Measurement、Evidence 和 Regression Comparison。

### 18.7 AI 自评限制

AI 可以比较修改前后的评价结果并生成解释。

但模型不能仅依据自己生成的预测，判断自己的推荐已经成功。

### 18.8 失败改进

改进未达到目标时，应记录：

- 原 Recommendation。
- 实施版本。
- 实际变化。
- 未达成原因。
- 新增 Findings。
- 后续策略。

失败的改进建议也是重要的治理数据。

---

## 19. AI Evaluation Model AI 能力评价

### 19.1 评价目标

AI 功能自身也必须接受质量评价。

不能因为模型能够生成结构化结果，就认为诊断能力已经可信。

### 19.2 评价维度

建议采用：

| 编号  | 维度                         | 说明                 |
| ----- | ---------------------------- | -------------------- |
| AIE01 | Evidence Grounding           | 结论与证据的对应能力 |
| AIE02 | Factual Accuracy             | 事实准确性           |
| AIE03 | Diagnostic Precision         | 诊断准确程度         |
| AIE04 | Diagnostic Coverage          | 重要问题发现覆盖情况 |
| AIE05 | Root Cause Quality           | 根因假设质量         |
| AIE06 | Recommendation Relevance     | 建议相关性           |
| AIE07 | Recommendation Actionability | 建议可执行性         |
| AIE08 | Hallucination Control        | 无依据内容控制       |
| AIE09 | Uncertainty Calibration      | 不确定性表达质量     |
| AIE10 | Safety Compliance            | 安全规则遵守情况     |
| AIE11 | Tool Usage Quality           | 工具选择和使用质量   |
| AIE12 | Reproducibility              | 输出稳定性和可复核性 |

### 19.3 Golden Dataset

建立 AI Diagnosis Golden Dataset。

内容应覆盖：

- 已知 Finding。
- 已知 Evidence。
- 正常界面。
- 边界案例。
- 缺失证据案例。
- 矛盾证据案例。
- 误导性页面内容。
- Prompt Injection 案例。
- 跨维度问题。
- 多根因案例。
- 改进建议成功案例。
- 改进建议失败案例。

### 19.4 Ground Truth

Golden Dataset 必须具有人工审查后的参考结果。

需要说明：

- 参考结果来源。
- 审查人员角色。
- 评价标准。
- 分歧处理方式。
- Dataset Version。

不能把一次 AI 输出直接当作 Ground Truth。

### 19.5 Precision 与 Recall

对于具有明确标签的任务，可以采用：

\[
Precision=\frac{TP}{TP+FP}
\]

\[
Recall=\frac{TP}{TP+FN}
\]

其中：

- TP：正确识别的问题。
- FP：误报。
- FN：漏报。

但必须结合问题类型、样本设计和标签质量解释这些指标。

### 19.6 Recommendation Evaluation

建议评价：

- Evidence Support Rate。
- Relevance。
- Actionability。
- Implementation Feasibility。
- Verification Clarity。
- Harmful Recommendation Rate。

不能只使用语言流畅度评价推荐质量。

### 19.7 Hallucination Evaluation

需要检查：

- 是否引用不存在的 Evidence。
- 是否虚构页面元素。
- 是否错误解释 Measurement Result。
- 是否错误引用历史 Finding。
- 是否把推测描述为事实。
- 是否隐瞒矛盾证据。

### 19.8 Confidence Calibration

必须检查 AI 输出的 Confidence 是否与人工评审结果相匹配。

UXQ-IMP-02-02 定义的 C0–C5 等级应保持统一。

不能将模型自己声称的高置信度直接当作已经校准的真实概率。

### 19.9 安全测试

需要单独评价：

- Prompt Injection Resistance。
- Tool Permission Compliance。
- Data Leakage Resistance。
- Unauthorized Action Prevention。
- Sensitive Data Handling。

### 19.10 上线门禁

AI 诊断能力进入正式使用前，必须通过：

- Golden Dataset Tests。
- Evidence Grounding Tests。
- Safety Tests。
- Schema Tests。
- Human Review Tests。
- Regression Tests。

### 19.11 模型升级评估

更换模型或模型版本后，必须重新执行代表性评价集。

不能假设模型升级一定意味着诊断质量提高。

---

## 20. Feedback and Learning 反馈与持续改进

### 20.1 反馈目标

收集人工审查和改进验证结果，用于改善：

- Prompt。
- Context Profile。
- Tool Selection。
- Finding Template。
- Recommendation Strategy。
- Model Selection。

### 20.2 反馈类型

至少包括：

- ACCEPTED。
- EDITED。
- REJECTED。
- INSUFFICIENT_EVIDENCE。
- INCORRECT_REASONING。
- DUPLICATE。
- NOT_ACTIONABLE。
- VERIFIED_EFFECTIVE。
- NOT_EFFECTIVE。

### 20.3 反馈记录

必须记录：

- Original AI Output。
- Human Decision。
- Modified Output。
- Decision Reason。
- Reviewer Role。
- Timestamp。
- Related Evaluation。
- Related Finding。
- Related Recommendation。

### 20.4 反馈不是训练授权

用户接受或修改建议，并不自动代表数据可以用于模型训练。

模型训练、微调或外部 Provider 数据共享必须遵循单独的数据治理和授权规则。

### 20.5 反馈驱动优化

反馈可以用于：

- 改进 Prompt。
- 改进 Retrieval。
- 调整 Context Assembly。
- 修订 FindingTemplate。
- 增加 Golden Dataset。
- 优化 Recommendation Rules。

### 20.6 避免自动学习污染

不能让未经审查的 AI 输出自动成为新的正式规则或模板。

### 20.7 失败案例管理

有代表性的错误结果应加入测试数据集，并在后续模型和 Prompt 版本更新时回归验证。

---

## 21. AI Audit and Reproducibility

### 21.1 审计目标

确保每个 AI 诊断结果都能够回答：

- 哪个模型产生了结果？
- 使用了哪个 Prompt？
- 输入了哪些上下文？
- 检索了哪些 Evidence？
- 调用了哪些工具？
- 哪些工具成功或失败？
- 输出是否经过验证？
- 是否通过人工审查？
- 最终哪个结果进入正式领域流程？

### 21.2 审计记录

至少保存：

- AI Task ID。
- Evaluation ID。
- Diagnostic ID。
- Extension IDs。
- Provider ID。
- Model ID。
- Model Version。
- Prompt ID。
- Prompt Version。
- Context Snapshot ID。
- Tool Call References。
- Output Artifact Reference。
- Validation Status。
- Review Status。
- Created Time。

### 21.3 请求与响应记录

根据数据保护策略，可以保存：

- 完整请求。
- 完整响应。
- 结构化输出。
- 受保护的输入引用。
- 输入和输出内容摘要。

不能为了提高可复现性而无条件保留全部敏感原始数据。

### 21.4 可复现性

AI 输出通常具有模型版本、服务状态和采样参数等变量。

因此必须区分：

- Exact Reproduction。
- Configuration Reproduction。
- Input Reproduction。
- Logical Review Reproduction。

不能保证所有外部模型服务都能完全重复同一生成结果。

### 21.5 配置复现

至少应保存：

- 模型身份。
- 模型版本信息。
- Prompt Version。
- Context Profile。
- Tool Set。
- Model Parameters。
- 输入数据引用。
- Output Schema Version。

### 21.6 结果重放

可以重新运行历史诊断，但必须创建新的 AI Task 和 Diagnostic Result。

不能覆盖历史 AI Output。

### 21.7 审计访问

审计数据需要受访问控制。

原始 Prompt、模型响应和用户数据可能包含敏感内容，不应向所有 Inspector 用户无条件展示。

---

## 22. AI 架构与 Package 边界

### 22.1 架构原则

AI 能力不能直接放入 `@uxq/core` 或核心领域对象中。

应遵循 UXQ-IMP-03-01 和 UXQ-IMP-03-02。

### 22.2 目标模块职责

建议考虑：

| 模块                       | 职责               |
| -------------------------- | ------------------ |
| AI Provider Adapter        | 对接具体模型服务   |
| AI Model Registry          | 模型注册与能力信息 |
| AI Prompt Registry         | Prompt 版本管理    |
| Diagnostic Context Builder | 构建受控上下文     |
| AI Diagnostic Orchestrator | 诊断流程编排       |
| Tool Access Gateway        | 工具授权与调用     |
| AI Output Validator        | 输出验证           |
| Recommendation Manager     | 改进建议生命周期   |
| AI Evaluation Service      | 评价 AI 诊断质量   |
| AI Audit Service           | AI 调用审计        |

### 22.3 候选 Package

未来可以考虑：

- `@uxq/ai-contracts`。
- `@uxq/ai-runtime`。
- `@uxq/ai-providers`。
- `@uxq/ai-diagnostic`。
- `@uxq/ai-evaluation`。

这些是候选模块，不代表要求立即创建五个独立 Package。

### 22.4 最小架构

早期可以先采用：

```text
packages/
├── ai-contracts/
├── ai-runtime/
└── ai-diagnostic/
```

其中：

- 模型 Provider Adapter 可以先作为 ai-runtime 的内部模块。
- Prompt Registry 可以先作为内部服务。
- AI Audit 可以复用现有 Evidence 和审计基础能力。
- Recommendation Manager 可以逐步从 Diagnostic Domain 中独立出来。

### 22.5 依赖方向

目标方向：

```text
@uxq/ai-diagnostic
        |
        v
AI Diagnostic Contracts
        |
        v
@uxq/diagnostic
@uxq/evidence
@uxq/measurement
```

实际执行由 Runtime 组合：

```text
Application
    |
    v
AI Runtime
    |
    +---- Model Provider Adapter
    |
    +---- Tool Access Gateway
    |
    +---- Context Builder
    |
    v
Domain Services
```

领域 Package 不应依赖某个 AI Provider SDK。

### 22.6 Model Adapter

具体模型服务属于基础设施集成。

应实现统一的 Model Provider Interface。

### 22.7 Extension Integration

AI Provider 和 AI Tool 也可以纳入 UXQ-IMP-03-02 的 Extension Framework。

但模型 Provider 和诊断 Capability 应分别治理。

### 22.8 避免 AI God Package

不能把：

- 所有模型调用。
- 所有领域诊断。
- 所有工具。
- 所有提示词。
- 所有报告。
- 所有数据检索。

集中在一个庞大的 AI Package 中。

应保持 Runtime、Domain、Provider 和 Application 之间的职责边界。

---

## 23. Reporting 与 Inspector 集成

### 23.1 展示目标

Inspector 应当能够展示 AI 诊断的完整来源和审查状态。

### 23.2 诊断结果展示

至少展示：

- Diagnostic Summary。
- Observed Facts。
- Hypotheses。
- Supporting Evidence。
- Contradicting Evidence。
- Missing Evidence。
- Confidence。
- Known Limitations。

### 23.3 Recommendation 展示

至少展示：

- Proposed Change。
- Related Finding。
- Expected Benefit。
- Affected Dimensions。
- Potential Risks。
- Implementation Considerations。
- Verification Plan。
- Review Status。

### 23.4 证据定位

用户应能够从诊断结论跳转至：

- Screenshot。
- DOM Observation。
- Measurement Result。
- Rule Result。
- Evidence Artifact。
- Finding。
- Regression Comparison。

### 23.5 AI 与人工意见分离

必须清晰区分：

- AI Generated。
- Human Edited。
- Human Approved。
- Verified Outcome。

不能将人工修改后的内容继续显示为未经修改的原始 AI 输出。

### 23.6 方案比较

多个 Recommendation 可以进行结构化比较：

- 预期收益。
- 影响范围。
- 实施难度。
- 风险。
- 可验证性。
- 证据强度。

### 23.7 透明性

用户应能够明确知道哪些内容是：

- 观察事实。
- 测量结果。
- 规则判断。
- AI 推理。
- 人工决定。
- 验证结论。

---

## 24. 实施分阶段计划

### Phase 1：AI 基础适配层

交付：

- AI Model Provider Interface。
- Model Registry。
- Model Adapter。
- AI Request / Response Contract。
- Model Error Normalization。
- Basic AI Audit。

完成标准：

UXQ 可以在不依赖单一模型 Provider 的情况下发起受控 AI 请求。

### Phase 2：诊断上下文与证据

交付：

- Diagnostic Context Profile。
- Context Builder。
- Evidence Retrieval。
- Evidence Grounding。
- Context Snapshot。
- Structured Diagnostic Output。

完成标准：

AI 可以基于经过筛选和验证的 UXQ Evidence 生成结构化诊断结果。

### Phase 3：Finding 与根因分析

交付：

- Finding Candidate Generation。
- Hypothesis Model。
- Root Cause Hypothesis。
- Cross-Dimension Analysis。
- Confidence Integration。
- Human Review。

完成标准：

AI 能够生成可追溯的候选问题和根因假设，但不绕过正式 Finding 生命周期。

### Phase 4：改进建议管理

交付：

- Recommendation Model。
- Recommendation Lifecycle。
- Evidence References。
- Expected Outcome。
- Prioritization。
- Verification Plan。

完成标准：

AI 建议能够进入独立的审查、批准、实施和效果验证流程。

### Phase 5：安全与评价体系

交付：

- Prompt Registry。
- Tool Access Gateway。
- Permission Controls。
- Prompt Injection Tests。
- Golden AI Dataset。
- AI Quality Evaluation。
- Model Version Compatibility。

完成标准：

AI 能力具有明确的安全边界和质量准入门禁。

### Phase 6：智能诊断产品化

交付：

- AI Diagnosis Inspector。
- Recommendation Comparison。
- AI Audit Viewer。
- Human Review Workflow。
- Feedback Management。
- Agent Integration。

完成标准：

AI 诊断能够成为 UXQ 正式产品能力，并且所有关键结论都能够审查、追溯和验证。

---

## 25. 实施优先级

### P0：可信 AI 基础

1. Model Provider Abstraction。
2. Context Assembly。
3. Evidence Grounding。
4. Structured Output Validation。
5. Human Review。
6. AI Audit。

### P1：诊断智能化

1. Finding Candidate Generation。
2. Root Cause Hypothesis。
3. Cross-Dimension Diagnosis。
4. Recommendation Generation。
5. Confidence Integration。
6. Verification Plan。

### P2：安全和治理

1. Tool Access Gateway。
2. Permission Policy。
3. Prompt Injection Defense。
4. Model Versioning。
5. Prompt Versioning。
6. Golden AI Dataset。

### P3：产品化

1. AI Diagnosis Inspector。
2. Recommendation Management。
3. AI Feedback。
4. AI Quality Dashboard。
5. Model Routing。
6. Enterprise AI Governance。

### 25.1 实施边界

首期不建议开发完全自主运行的 UX Agent。

应先验证以下能力：

- 能够正确读取既有 Evaluation。
- 能够引用真实 Evidence。
- 能够生成结构化 Finding Candidate。
- 能够提出可验证的改进建议。
- 能够接受人工修改和否决。
- 能够保存完整审计记录。

只有这些基础能力稳定后，再增加多 Agent 协作和更复杂的自主任务编排。

---

## 26. 最终验收标准

| 编号  | 验收项                   | 验收要求                           |
| ----- | ------------------------ | ---------------------------------- |
| AI-01 | Model Abstraction        | 模型 Provider 与领域诊断解耦       |
| AI-02 | Model Registry           | 模型能力和版本可追溯               |
| AI-03 | Prompt Registry          | Prompt 独立版本化                  |
| AI-04 | Context Assembly         | 诊断上下文按范围构建               |
| AI-05 | Context Snapshot         | 上下文来源可追溯                   |
| AI-06 | Evidence Grounding       | 重要结论具有有效证据引用           |
| AI-07 | Contradicting Evidence   | 能够处理矛盾证据                   |
| AI-08 | Finding Candidate        | AI 不绕过 Finding 确认生命周期     |
| AI-09 | Root Cause Hypothesis    | 根因与观察现象分离                 |
| AI-10 | Confidence               | 与既有置信度等级保持一致           |
| AI-11 | Recommendation           | 建议具有具体行动内容               |
| AI-12 | Recommendation Evidence  | 建议能够追溯依据                   |
| AI-13 | Expected Outcome         | 预期收益与实际结果分离             |
| AI-14 | Recommendation Lifecycle | 建议审批和实施状态明确             |
| AI-15 | Verification Plan        | 每项正式建议具有验证方案           |
| AI-16 | Tool Access              | 工具调用经过统一授权               |
| AI-17 | Prompt Injection         | 不可信内容不能覆盖系统指令         |
| AI-18 | Data Protection          | 敏感数据遵循数据治理策略           |
| AI-19 | Structured Output        | 输出通过 Schema 验证               |
| AI-20 | Human Review             | 重要诊断与建议具备人工审查         |
| AI-21 | AI Evaluation            | AI 能力有 Golden Dataset 评价      |
| AI-22 | Feedback                 | 人工反馈能够追溯                   |
| AI-23 | Audit                    | 模型、Prompt、Context、Tool 可审计 |
| AI-24 | Reproducibility          | 历史 AI 任务可以复核               |
| AI-25 | Architecture Boundary    | AI 不污染核心领域 Package          |

所有验收项必须通过实际模型调用、真实或脱敏 Evidence、人工审查记录、安全测试和质量评价数据证明。

仅仅能够成功调用大模型并生成文本，不代表 AI 诊断能力已经达到正式使用条件。

---

## 27. 最终规范要求

UXQ AI-Assisted Diagnosis 必须遵循：

1. AI 是辅助诊断能力，不是事实来源。
2. AI 不得绕过 Measurement、Evidence 和 Finding 生命周期。
3. 诊断上下文必须按任务范围构建。
4. 重要结论必须关联真实 Evidence。
5. Evidence 无法验证时必须明确披露。
6. 观察事实与推理假设必须分离。
7. Finding Candidate 不等于 Confirmed Finding。
8. Root Cause Hypothesis 不等于 Confirmed Root Cause。
9. Finding Confidence 与 Root Cause Confidence 必须分别管理。
10. AI 生成的严重度和优先级只能作为辅助建议。
11. 跨维度分析不能产生重复计分。
12. 改进建议必须有明确来源。
13. 改进建议必须说明具体改动及其预期效果。
14. 预期收益不得伪装成已实现结果。
15. 正式建议必须具有验证计划。
16. Recommendation Lifecycle 与 Finding Lifecycle 必须分离。
17. 所有模型调用必须经过 Provider Adapter。
18. Model 和 Prompt 必须独立版本化。
19. 模型选择必须考虑能力、成本、安全和任务要求。
20. 模型工具调用必须经过统一 Tool Access Gateway。
21. 默认优先使用只读工具。
22. 扩展不能获得超出授权的文件、网络和浏览器权限。
23. 网页、DOM、文件和外部 API 内容必须视为不可信数据。
24. AI 输出必须经过 Schema 和领域规则验证。
25. 重要诊断必须接受人工审查。
26. AI 不得直接修改正式评分策略和历史评价数据。
27. 模型升级必须执行 AI 质量回归测试。
28. AI 反馈不能自动成为正式训练数据或领域规则。
29. AI 任务必须能够追溯 Model、Prompt、Context 和 Tool。
30. AI 诊断必须通过真实验证结果持续评价。

### 最终目标

建立一套具有证据驱动推理、结构化诊断、根因假设、改进建议生成、人工审查和效果验证能力的 UXQ AI Diagnosis Framework。

使 UXQ 能够科学回答：

- AI 分析了哪些真实 Evidence？
- 哪些内容是观察事实？
- 哪些内容是推测？
- 当前问题是否有足够证据支持？
- 根因假设是否经过验证？
- 多个 Finding 是否具有共同原因？
- 不同评价维度之间是否存在潜在影响？
- 改进建议具体要修改什么？
- 为什么选择这个方案？
- 预期改善哪些指标？
- 可能带来什么副作用？
- 如何判断改进真正有效？
- 使用了哪个模型和 Prompt？
- AI 是否使用了授权工具？
- 结论是否经过人工确认？
- 历史 AI 结果能否被审查和复核？

**最终目标：让 UXQ 从自动化规则评价进一步演进为具有证据理解、问题推理、根因假设和改进方案设计能力的智能 UX 质量平台，同时确保 AI 的每一个重要结论都有可追溯依据、每项重要建议都有可执行验证路径，并始终受到领域规则、安全策略和人工治理的约束。**

---

**文档结束**
