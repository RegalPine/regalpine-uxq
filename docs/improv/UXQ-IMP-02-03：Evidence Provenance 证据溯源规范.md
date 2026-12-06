# UXQ-IMP-02-03：Evidence Provenance 证据溯源规范

**文档编号**：UXQ-IMP-02-03  
**文档名称**：Evidence Provenance 证据溯源规范  
**英文名称**：Evidence Provenance and Traceability Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：证据领域模型规范 / 数据溯源规范 / 数据完整性规范 / 安全治理规范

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

---

## 1. 文档目的

### 1.1 建立背景

UXQ 是一个基于测量、规则、评分和证据形成 UX 评价结论的工程化平台。

完整评价过程会产生多种数据：

- 页面截图。
- DOM Snapshot。
- Accessibility Snapshot。
- 浏览器交互轨迹。
- 网络请求记录。
- Metric Measurement。
- Rule Execution Result。
- 用户测试记录。
- 问卷调查数据。
- 专家审查记录。
- AI 分析结果。
- 评分结果。
- Finding 和改进验证结果。

这些数据具有不同的产生方式、可信程度和生命周期。

如果仅仅将它们保存为普通文件或 JSON 对象，就无法充分回答：

1. 证据来自哪里？
2. 是谁或什么系统产生的？
3. 通过什么方式采集？
4. 采集时使用了什么环境？
5. 原始数据是否被修改？
6. 数据是否经过转换？
7. 转换过程中是否丢失信息？
8. 派生结果是否能够追溯到原始证据？
9. 当前证据是否仍然有效？
10. 哪些指标和 Finding 使用了这份证据？
11. 证据是否涉及敏感数据？
12. 历史证据能否重新验证？

这些问题直接影响 UXQ 的测量可信度、诊断置信度和评价结果的可审计性。

因此，需要建立统一的 Evidence Provenance 体系。

### 1.2 文档目标

本规范建立 UXQ 的完整证据溯源机制，定义：

1. Evidence 领域对象。
2. Evidence Source 来源模型。
3. Evidence Collection 采集模型。
4. Evidence Artifact 证据载体模型。
5. Evidence Provenance 来源追溯模型。
6. Evidence Transformation 证据转换模型。
7. Evidence Integrity 完整性模型。
8. Evidence Validation 有效性验证模型。
9. Evidence Relationship 关系模型。
10. Evidence Versioning 版本模型。
11. Evidence Chain 证据链。
12. Evidence Bundle 证据集合。
13. Evidence Storage 存储机制。
14. Evidence Security 安全与隐私治理。
15. Evidence Retention 保留与处置策略。

### 1.3 核心目标

建立一套完整的证据链：

```text
Original Source
      |
      v
Evidence Collection
      |
      v
Raw Evidence Artifact
      |
      v
Evidence Validation
      |
      v
Evidence Transformation
      |
      v
Derived Evidence
      |
      +-----------------------+
      |                       |
      v                       v
Measurement Result       Rule Result
      |                       |
      v                       v
Metric Score             Diagnostic Signal
      |                       |
      v                       v
Dimension Score          Finding
      |                       |
      +-----------+-----------+
                  |
                  v
           Evaluation Result
                  |
                  v
          Improvement Verification
```

### 1.4 适用范围

本规范适用于：

- Evidence。
- Measurement。
- Metrics。
- Rules。
- Scoring。
- Diagnostic。
- Regression。
- Browser。
- Execution。
- Reporting。
- Inspector。
- CLI。
- Agent Skill。
- AI Diagnostic Engine。
- Artifact Storage。

---

## 2. Evidence 基本设计原则

### 2.1 一等领域对象原则

Evidence 必须拥有独立的领域标识、元数据、生命周期和关联关系。

不能将 Evidence 仅仅视为：

- 一个文件路径。
- 一个截图 URL。
- 一个 JSON 字段。
- 一个附件列表。
- 一个报告中的图片。

证据文件与证据领域对象必须分离。

### 2.2 原始证据优先原则

原始证据必须与处理后的结果分别保存。

例如：

- 原始截图与经过裁剪的截图。
- 原始 DOM Snapshot 与提取后的结构数据。
- 原始交互轨迹与统计汇总。
- 原始问卷数据与统计结果。
- 原始网络事件与整理后的诊断记录。

不得直接覆盖原始证据。

### 2.3 来源完整性原则

每份正式 Evidence 必须记录来源。

来源信息不足时必须明确标识，不能通过推测补全。

### 2.4 转换可追溯原则

任何转换后的证据都必须能够追溯到其输入。

不得产生没有来源关系的派生 Evidence。

### 2.5 完整性与真实性分离原则

数据完整性校验通过，不代表证据一定真实。

例如：

一张经过哈希校验的截图，只能证明当前文件与已记录的文件摘要一致，不能单独证明截图一定来自声明的网站或真实采集环境。

必须分别判断：

- Integrity：文件是否发生变化。
- Authenticity：来源身份是否可信。
- Validity：是否符合当前评价用途。
- Reliability：证据是否具有足够的可信程度。

### 2.6 不可变性原则

已经正式保存的原始 Evidence 不允许原地覆盖。

需要修改或转换时必须生成新的版本或派生证据。

### 2.7 最小采集原则

只采集完成评价任务所需的数据。

不应因为技术上能够获取所有浏览器数据，就默认全部采集和长期保存。

### 2.8 隐私优先原则

截图、DOM、网络事件和用户研究记录可能包含敏感信息。

Evidence 必须受到数据访问控制和保留策略约束。

### 2.9 证据使用透明原则

每一个评价结论都必须能够说明：

- 使用了哪些证据。
- 哪些证据直接支持结论。
- 哪些证据只是提供背景。
- 是否存在反向证据。
- 是否存在证据不足或不适用情况。

---

## 3. Evidence 领域架构

### 3.1 核心领域对象

| 对象                   | 职责               |
| ---------------------- | ------------------ |
| Evidence               | 证据领域对象       |
| EvidenceSource         | 证据原始来源       |
| EvidenceCollection     | 证据采集活动       |
| EvidenceArtifact       | 证据实际载体       |
| EvidenceProvenance     | 来源和处理追溯信息 |
| EvidenceTransformation | 证据转换过程       |
| EvidenceValidation     | 证据有效性验证     |
| EvidenceIntegrity      | 数据完整性状态     |
| EvidenceRelationship   | 证据之间的关系     |
| EvidenceBundle         | 一组关联证据       |
| EvidencePolicy         | 证据采集和治理策略 |

### 3.2 对象关系

```mermaid
classDiagram
    class Evidence {
        +evidenceId
        +evidenceType
        +evidenceVersion
        +status
        +createdAt
    }

    class EvidenceSource {
        +sourceId
        +sourceType
        +sourceReference
    }

    class EvidenceCollection {
        +collectionId
        +collector
        +collectedAt
        +environment
    }

    class EvidenceArtifact {
        +artifactId
        +mediaType
        +size
        +hash
        +storageReference
    }

    class EvidenceProvenance {
        +provenanceId
        +operation
        +parentEvidenceIds
    }

    class EvidenceTransformation {
        +transformationId
        +method
        +methodVersion
    }

    Evidence --> EvidenceSource
    Evidence --> EvidenceCollection
    Evidence --> EvidenceArtifact
    Evidence --> EvidenceProvenance
    EvidenceProvenance --> EvidenceTransformation
    EvidenceProvenance --> Evidence : derives
```

### 3.3 Evidence 与 Artifact 分离

Evidence 表示具有明确意义的证据记录。

Artifact 表示承载证据内容的实际数据载体。

例如：

一个 Evidence 可以引用：

- 一张截图文件。
- 一个 DOM Snapshot。
- 一份 JSON 结构化数据。
- 一段浏览器交互轨迹。
- 一个视频文件。
- 一份用户研究记录。

Evidence 和 Artifact 不能使用同一个对象模型混为一谈。

### 3.4 Evidence 与 EvidenceBundle

EvidenceBundle 用于组织一次评价所需的一组相关证据。

例如：

```text
Accessibility Evaluation Bundle
   |
   +-- Page Screenshot
   |
   +-- DOM Snapshot
   |
   +-- Accessibility Snapshot
   |
   +-- Rule Results
   |
   +-- Color Contrast Measurements
   |
   +-- Expert Review
```

Bundle 是组织和查询单位，不是新的独立证据来源。

---

## 4. Evidence 分类体系

### 4.1 分类原则

UXQ 必须建立统一的 Evidence Type Catalog。

每个 Evidence Type 必须定义：

- 类型标识。
- 名称。
- 数据格式。
- 采集方式。
- 必要元数据。
- 敏感级别。
- 验证方法。
- 保留要求。

### 4.2 一级证据分类

建议建立以下分类：

| ID   | 分类           | 英文名称               |
| ---- | -------------- | ---------------------- |
| EV01 | 视觉证据       | Visual Evidence        |
| EV02 | 结构证据       | Structural Evidence    |
| EV03 | 交互证据       | Interaction Evidence   |
| EV04 | 网络证据       | Network Evidence       |
| EV05 | 测量证据       | Measurement Evidence   |
| EV06 | 规则证据       | Rule Evidence          |
| EV07 | 用户研究证据   | User Research Evidence |
| EV08 | 专家评价证据   | Expert Review Evidence |
| EV09 | 系统执行证据   | Execution Evidence     |
| EV10 | 统计分析证据   | Statistical Evidence   |
| EV11 | 诊断与推理证据 | Diagnostic Evidence    |

### 4.3 证据子类型

#### EV01：视觉证据

包括：

- SCREENSHOT。
- ELEMENT_SCREENSHOT。
- FULL_PAGE_SCREENSHOT。
- VIDEO_FRAME。
- VISUAL_DIFF。

#### EV02：结构证据

包括：

- DOM_SNAPSHOT。
- ACCESSIBILITY_SNAPSHOT。
- SEMANTIC_TREE。
- COMPONENT_TREE。
- PAGE_STRUCTURE。

#### EV03：交互证据

包括：

- INTERACTION_TRACE。
- USER_ACTION_SEQUENCE。
- FOCUS_SEQUENCE。
- KEYBOARD_TRACE。
- FORM_INTERACTION。
- STATE_TRANSITION。

#### EV04：网络证据

包括：

- NETWORK_REQUEST。
- NETWORK_RESPONSE_METADATA。
- REDIRECT_TRACE。
- WEBSOCKET_EVENT。
- NETWORK_ERROR。

网络响应原始内容只有在明确需要且经过安全审查后才允许采集。

#### EV05：测量证据

包括：

- METRIC_OBSERVATION。
- PERFORMANCE_MEASUREMENT。
- CONTRAST_MEASUREMENT。
- TASK_TIMING。
- CONTENT_ANALYSIS。

#### EV06：规则证据

包括：

- RULE_EXECUTION_RESULT。
- RULE_VIOLATION。
- RULE_VALIDATION_REPORT。

#### EV07：用户研究证据

包括：

- USER_TEST_SESSION。
- USER_INTERVIEW。
- SURVEY_RESPONSE。
- TASK_OBSERVATION。
- USER_FEEDBACK。

该类证据应具有更加严格的隐私、授权和访问控制。

#### EV08：专家评价证据

包括：

- EXPERT_REVIEW。
- HEURISTIC_EVALUATION。
- DESIGN_REVIEW。
- ACCESSIBILITY_REVIEW。

#### EV09：执行证据

包括：

- BROWSER_EXECUTION_LOG。
- EXECUTION_TRACE。
- ENVIRONMENT_SNAPSHOT。
- ERROR_EVENT。
- TIMEOUT_EVENT。

#### EV10：统计分析证据

包括：

- AGGREGATED_DATASET。
- STATISTICAL_REPORT。
- DISTRIBUTION_ANALYSIS。
- CONFIDENCE_INTERVAL。
- SAMPLE_SUMMARY。

统计结果必须能够追溯原始数据集及分析方法。

#### EV11：诊断证据

包括：

- DIAGNOSTIC_ANALYSIS。
- ROOT_CAUSE_HYPOTHESIS。
- EVIDENCE_CORRELATION。
- AI_ANALYSIS_RESULT。

AI 生成的内容必须明确标识为机器生成的分析结果，不能冒充原始事实证据。

### 4.4 类型分类与实际格式分离

Evidence Type 和 MIME Type 必须独立。

例如：

- SCREENSHOT 属于 Evidence Type。
- image/png 属于 MIME Type。

同一种媒体格式可以承载不同语义的 Evidence。

---

## 5. EvidenceSource 来源模型

### 5.1 定义

EvidenceSource 表示一份证据最初来自何种信息源。

来源必须与负责采集的执行器分离。

例如：

浏览器是采集主体，但网页及其具体页面状态才是截图的来源。

### 5.2 来源类型

建议支持：

| Source Type        | 说明              |
| ------------------ | ----------------- |
| TARGET_APPLICATION | 被评价目标应用    |
| BROWSER_RUNTIME    | 浏览器运行环境    |
| USER_RESEARCH      | 用户研究活动      |
| HUMAN_REVIEW       | 专家审查          |
| TEST_EXECUTION     | 自动化测试执行    |
| EXTERNAL_DATASET   | 外部数据集        |
| SYSTEM_GENERATED   | 系统生成的数据    |
| AI_GENERATED       | AI 产生的分析结果 |
| IMPORTED_SOURCE    | 外部导入的证据    |

### 5.3 来源元数据

每个 EvidenceSource 应记录：

- Source ID。
- Source Type。
- Source Name。
- Source Reference。
- Source Version。
- Origin。
- Owner。
- Acquisition Context。
- Authorization Reference。

### 5.4 网页来源

对于浏览器采集证据，至少记录：

- 页面 URL。
- Origin。
- 页面标题。
- 页面路径。
- 页面状态。
- 目标组件引用。
- 页面采集时间。

如果 URL 包含敏感查询参数，需要进行脱敏。

### 5.5 用户研究来源

用户研究证据应记录：

- Research Session ID。
- 研究方式。
- 参与者匿名标识。
- 研究方案版本。
- 样本所属群体。
- 研究时间。
- 授权或同意记录引用。
- 采集人员。

不允许将参与者真实身份直接暴露在普通 Evidence 元数据中。

### 5.6 来源未知

无法确定来源时必须设置：

`SOURCE_UNVERIFIED`

不得根据文件名、上传时间或目录结构推测原始来源。

---

## 6. EvidenceCollection 采集模型

### 6.1 定义

EvidenceCollection 表示在特定评价任务和环境中进行的一次证据采集活动。

它描述证据如何产生，而不只是保存证据内容。

### 6.2 采集活动模型

```typescript
interface EvidenceCollection {
  collectionId: string;

  evaluationId: string;

  executionId?: string;

  collectionType: string;

  collector: EvidenceCollector;

  sourceReferences: string[];

  environment: EvidenceEnvironment;

  collectionMethod: string;

  methodVersion: string;

  startedAt: string;

  completedAt?: string;

  status: 'PLANNED' | 'RUNNING' | 'COMPLETED' | 'PARTIAL' | 'FAILED' | 'CANCELLED';
}
```

### 6.3 EvidenceCollector

Collector 表示实际负责采集证据的主体。

类型：

- BROWSER_AGENT。
- AUTOMATION_ENGINE。
- MEASUREMENT_ENGINE。
- HUMAN_REVIEWER。
- USER_RESEARCHER。
- IMPORT_PROCESSOR。
- AI_ENGINE。

每个 Collector 必须具有可识别的身份和版本信息。

### 6.4 采集环境

EvidenceEnvironment 应包含适用的环境元数据：

- Operating System。
- Browser Name。
- Browser Version。
- Viewport。
- Device Scale Factor。
- Locale。
- Timezone。
- Network Profile。
- Execution Profile。
- Evaluation Application Version。

并非每一类证据都需要全部字段。

必须根据 Evidence Type 定义必要环境字段。

### 6.5 时间信息

必须区分：

- Source Timestamp：来源产生证据的时间。
- Collected At：采集时间。
- Ingested At：系统接收时间。
- Processed At：处理完成时间。

不能将上传时间直接视为证据产生时间。

### 6.6 时间可靠性

对于时间敏感证据，还应记录：

- 时间来源。
- 时钟同步状态。
- 时区。
- 时间精度。
- 时间不确定性。

涉及多个设备时，应分析时钟偏差，避免错误地推断事件顺序。

---

## 7. EvidenceArtifact 证据载体

### 7.1 定义

EvidenceArtifact 是存储实际证据内容的数据载体。

可以是：

- 文件。
- JSON 数据。
- 二进制内容。
- 结构化事件序列。
- 数据集。
- 外部安全引用。

### 7.2 基础模型

```typescript
interface EvidenceArtifact {
  artifactId: string;

  evidenceId: string;

  mediaType: string;

  format: string;

  sizeBytes: number;

  storageProvider: string;

  storageReference: string;

  contentHash: string;

  hashAlgorithm: string;

  encryptionStatus: 'ENCRYPTED' | 'NOT_ENCRYPTED' | 'NOT_APPLICABLE';

  createdAt: string;
}
```

### 7.3 存储引用

Evidence 不应直接依赖永久公网 URL。

建议使用受控 Storage Reference。

例如：

```text
evidence://<evidence-id>/<artifact-id>
```

具体解析方式由 Evidence Storage Adapter 实现。

### 7.4 内容存储

根据内容特点选择：

- 文件系统。
- 对象存储。
- 数据库。
- 内容寻址存储。
- 外部授权数据源。

数据库中应保存元数据和受控引用。

大型截图、视频和数据集不宜全部直接存入普通业务表。

### 7.5 文件大小限制

必须设置：

- 单个 Artifact 最大大小。
- 单次 Evidence Bundle 最大大小。
- 单次 Evaluation 最大总大小。
- 临时文件最大数量。
- 采集和存储超时。

应与 UXQ-IMP-01-05 定义的浏览器资源限制统一。

### 7.6 文件类型验证

不能仅凭文件扩展名判断文件类型。

应同时考虑：

- MIME Type。
- 文件签名。
- 内容结构。
- 文件大小。
- 数据解析结果。

### 7.7 存储失败

存储失败时：

- 不得产生指向不存在文件的有效 Evidence。
- 必须记录失败状态。
- 保留必要执行错误信息。
- 支持在允许范围内重新存储。
- 不得静默丢失已产生的原始证据。

---

## 8. Evidence Provenance 来源追溯

### 8.1 定义

Evidence Provenance 表示一份证据的来源、产生方式、处理过程和后续使用关系。

Provenance 不只是记录文件是谁上传的，而是完整描述证据从产生到形成评价结论的过程。

### 8.2 追溯内容

至少包含：

1. 来源实体。
2. 采集主体。
3. 采集活动。
4. 采集环境。
5. 采集时间。
6. 原始 Artifact。
7. 转换操作。
8. 派生 Artifact。
9. 验证操作。
10. 后续使用记录。

### 8.3 Provenance 模型

```typescript
interface EvidenceProvenance {
  provenanceId: string;

  evidenceId: string;

  sourceReferences: string[];

  collectionId?: string;

  parentEvidenceIds: string[];

  operation: 'CAPTURE' | 'IMPORT' | 'TRANSFORM' | 'REDACT' | 'EXTRACT' | 'AGGREGATE' | 'VALIDATE';

  agent: {
    agentId: string;

    agentType: string;

    agentVersion: string;
  };

  occurredAt: string;

  parametersReference?: string;

  inputArtifactIds: string[];

  outputArtifactIds: string[];

  provenanceVersion: string;
}
```

### 8.4 来源链唯一性

一份 Evidence 可以具有多个来源引用。

例如：

用户任务录像可以同时关联：

- Research Session。
- Browser Session。
- Participant Session。

但来源引用必须真实存在并可访问，不能只有自由文本描述。

### 8.5 原始来源和直接来源

必须区分：

- Original Source：最初的信息来源。
- Direct Source：直接产生当前证据的对象。
- Parent Evidence：当前证据由哪些证据派生。
- Collector：实际采集主体。

例如：

```text
Target Web Page
      |
      v
Browser Capture
      |
      v
Raw Screenshot
      |
      v
Redaction
      |
      v
Redacted Screenshot
      |
      v
Finding
```

Redacted Screenshot 的 Direct Source 是 Raw Screenshot，而 Original Source 是 Target Web Page。

### 8.6 Provenance Chain

证据链必须保留：

- 原始来源。
- 每次转换。
- 转换参数。
- 使用的工具版本。
- 输入输出关系。
- 最终证据引用。

### 8.7 Provenance Graph

多来源证据可能形成复杂关系。

因此，Provenance 必须能够表示为有向无环图。

要求：

- 节点具有唯一标识。
- 边具有明确关系类型。
- 来源节点能够追溯。
- 转换操作具有输入输出。
- 不允许形成循环来源依赖。
- 不允许出现无法解释的孤立派生证据。

---

## 9. EvidenceTransformation 证据转换

### 9.1 定义

EvidenceTransformation 表示对证据内容执行的转换操作。

例如：

- 截图裁剪。
- 图片压缩。
- 图片格式转换。
- DOM 提取。
- 文本提取。
- 敏感数据脱敏。
- 事件序列统计。
- 多次测量聚合。
- 用户研究数据匿名化。

### 9.2 转换模型

```typescript
interface EvidenceTransformation {
  transformationId: string;

  transformationType: string;

  methodId: string;

  methodVersion: string;

  inputEvidenceIds: string[];

  inputArtifactIds: string[];

  outputEvidenceIds: string[];

  outputArtifactIds: string[];

  parameters: Record<string, unknown>;

  executionId: string;

  executedBy: string;

  startedAt: string;

  completedAt?: string;

  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REJECTED';
}
```

### 9.3 转换类型

建议支持：

| 类型              | 说明         |
| ----------------- | ------------ |
| FORMAT_CONVERSION | 格式转换     |
| EXTRACTION        | 内容提取     |
| NORMALIZATION     | 数据规范化   |
| AGGREGATION       | 数据聚合     |
| REDACTION         | 敏感信息脱敏 |
| ANONYMIZATION     | 匿名化处理   |
| FILTERING         | 内容过滤     |
| ANNOTATION        | 证据标注     |
| DERIVATION        | 派生数据生成 |

### 9.4 转换记录

每次转换必须记录：

- 操作类型。
- 工具名称。
- 工具版本。
- 输入证据。
- 输出证据。
- 参数。
- 执行主体。
- 执行时间。
- 执行状态。
- 错误信息。

### 9.5 转换结果

转换不能覆盖输入 Evidence。

必须产生新的 Artifact，必要时产生新的 Evidence。

例如：

原始截图：

`EV-001`

脱敏截图：

`EV-002`

其中 EV-002 必须关联 EV-001 的来源关系。

### 9.6 转换失败

转换失败时：

- 保留原始证据。
- 保留失败记录。
- 不生成虚假的输出引用。
- 不将失败的派生数据标记为 VALID。

### 9.7 转换可复现性

对于确定性转换，应当保存完整工具版本与必要参数，以便在相同输入下重新执行。

对于非确定性处理，应当保留实际输出和执行环境。

不得仅依赖重新运行 AI 模型来重建一份历史证据。

---

## 10. Evidence Integrity 完整性治理

### 10.1 完整性定义

Evidence Integrity 用于判断当前证据载体和关联数据是否保持记录时的内容状态。

它主要回答：

证据是否发生了未经记录或授权的变化？

### 10.2 完整性与真实性的区别

必须区分：

**Integrity**

当前数据是否与已记录数据一致。

**Authenticity**

数据来源是否能够得到可信验证。

**Validity**

数据是否满足当前评价的使用条件。

**Reliability**

该证据是否适合支持当前评价结论。

这四种概念必须分别处理。

### 10.3 内容摘要

每个正式 Artifact 必须记录内容摘要。

建议优先使用：

`SHA-256`

摘要必须基于实际保存的字节内容计算。

### 10.4 哈希记录

至少记录：

- Hash Algorithm。
- Content Hash。
- Hash Creation Time。
- Artifact ID。
- Artifact Version。

### 10.5 摘要校验

读取 Artifact 时，应根据安全策略重新计算内容摘要并验证。

摘要不匹配时：

- 标记 INTEGRITY_FAILED。
- 禁止将该 Artifact 作为有效证据使用。
- 触发数据完整性事件。
- 保留调查信息。

### 10.6 完整性保护

对于重要证据，可以进一步采用：

- 加密存储。
- 独立访问控制。
- 追加式审计记录。
- 受保护的清单文件。
- 签名或可信时间记录。
- 内容寻址存储。

### 10.7 哈希的能力边界

SHA-256 只能证明内容是否与某个已记录摘要一致。

如果攻击者能够同时替换 Artifact 和对应摘要，则单独使用 Hash 无法证明原始真实性。

对高价值证据，应将摘要与受保护的审计记录、可信签名或独立存储清单结合。

### 10.8 完整性状态

采用：

| 状态           | 含义                     |
| -------------- | ------------------------ |
| UNKNOWN        | 尚未检查                 |
| VERIFIED       | 校验通过                 |
| FAILED         | 校验失败                 |
| UNAVAILABLE    | 当前无法访问             |
| NOT_APPLICABLE | 不需要执行该类完整性检查 |

UNKNOWN 不得自动视为 VERIFIED。

---

## 11. Evidence Authenticity 真实性验证

### 11.1 定义

Authenticity 用于判断证据声明的来源和产生身份是否可信。

### 11.2 验证方式

可以结合：

- Collector Identity。
- Execution Identity。
- Source Identity。
- 授权记录。
- 可信签名。
- 采集时间。
- 来源系统记录。
- 审计事件。

### 11.3 浏览器证据

浏览器截图和 DOM 数据需要能够关联：

- Evaluation ID。
- Browser Session ID。
- Execution ID。
- 页面 Origin。
- 页面 URL。
- Browser Version。
- Collection Method。
- Collected At。

### 11.4 人工研究证据

对于用户研究和专家审查：

- 记录采集人员或审查人员身份。
- 使用匿名化参与者标识。
- 记录授权信息引用。
- 保留必要的研究方案版本。
- 不公开不必要的真实身份信息。

### 11.5 来源未验证

当来源真实性不足时，应标记为：

`AUTHENTICITY_UNVERIFIED`

此类数据可以作为线索或背景，但不得在未满足模板要求时作为唯一确认依据。

---

## 12. Evidence Validation 有效性验证

### 12.1 定义

Evidence Validation 用于判断证据是否适用于当前评价任务。

一份完整且真实的文件，不一定是有效的 UX 评价证据。

例如：

- 截图来自错误页面。
- DOM Snapshot 与评分使用的页面状态不同。
- 测量发生在不正确的视口尺寸。
- 用户测试录像属于另一个任务。
- 旧版本页面证据被用于评价新版本。

### 12.2 验证维度

至少包括：

1. 来源验证。
2. 数据格式验证。
3. 内容完整性验证。
4. 环境适用性验证。
5. 时间有效性验证。
6. 评价范围验证。
7. 指标相关性验证。
8. 证据版本验证。

### 12.3 Validation Result

```typescript
interface EvidenceValidation {
  validationId: string;

  evidenceId: string;

  validationType: string;

  validatorId: string;

  validatorVersion?: string;

  status: 'PENDING' | 'VALID' | 'INVALID' | 'PARTIAL' | 'INCONCLUSIVE';

  validationCriteria: string[];

  findings: string[];

  occurredAt: string;

  relatedEvidenceIds: string[];
}
```

### 12.4 VALID

当证据满足指定用途的所有必要条件时，可以标记为 VALID。

### 12.5 INVALID

当证据不满足必要条件时，应标记 INVALID。

例如：

- 内容损坏。
- 来源不可信。
- 页面状态不匹配。
- 证据与指标无关。
- 采集数据与评价范围不一致。

### 12.6 PARTIAL

表示只有部分内容或部分用途得到验证。

不能将 PARTIAL 自动理解为全部有效。

### 12.7 INCONCLUSIVE

表示现有信息不足以判断证据有效性。

不得将其作为正式确认所必需证据的有效替代。

### 12.8 用途限定

Evidence 的有效性应当与使用场景关联。

某份截图可能适合说明页面视觉布局，但不一定适合证明键盘交互行为。

因此，Evidence 可以对不同使用目的具有不同的有效性结论。

---

## 13. Evidence Relationship 关系模型

### 13.1 基本关系

Evidence 可以与其他 Evidence 建立明确关系。

建议支持：

| 关系            | 含义         |
| --------------- | ------------ |
| DERIVED_FROM    | 派生自       |
| SUPPORTS        | 支持         |
| CONTRADICTS     | 反驳         |
| CONTEXTUALIZES  | 提供背景     |
| DUPLICATES      | 重复内容     |
| CORRELATES_WITH | 相关联       |
| SUPERSEDES      | 替代旧版本   |
| VERIFIES        | 验证         |
| AGGREGATES      | 聚合多个证据 |

### 13.2 关系方向

所有关系必须明确：

- Source Evidence。
- Target Evidence。
- Relationship Type。
- Created At。
- Created By。
- Reason。

### 13.3 关系校验

必须避免：

- 自身派生自自身。
- 自身替代自身。
- 循环 DERIVED_FROM。
- 已废弃证据被错误用作当前有效原始来源。

### 13.4 证据重复

内容完全相同的两个 Artifact 可以共享内容存储，但必须保留各自的业务引用和来源信息。

不能因为文件内容相同，就自动将不同采集活动合并为同一 Evidence。

例如：

同一页面在两个不同时间采集的截图，即使文件字节完全相同，也可能属于两个不同的评价事件。

### 13.5 关系与来源的区别

DERIVED_FROM 表示数据来源关系。

SUPPORTS 表示证据对某个主张的支持关系。

两种关系不能混用。

---

## 14. Evidence 与 Measurement 的集成

### 14.1 基本原则

Measurement Result 必须能够关联支持其产生的 Evidence。

证据关联应当发生在测量执行阶段，而不是最后生成报告时临时补充。

### 14.2 Measurement Evidence Binding

```typescript
interface MeasurementEvidenceBinding {
  measurementResultId: string;

  evidenceIds: string[];

  bindingType: 'DIRECT_INPUT' | 'SUPPORTING' | 'CONTEXTUAL';

  requiredEvidenceSatisfied: boolean;
}
```

### 14.3 原始测量值与证据

例如：

```text
Metric:
  Task Completion Time

Raw Value:
  12.5 seconds

Evidence:
  Interaction Trace
  Task Start Event
  Task Completion Event
  Execution Environment
```

Measurement Result 必须保留它对应的原始测量范围。

### 14.4 测量有效性

如果 Metric Definition 要求必须存在特定 Evidence：

- 缺失时不能将 MeasurementResult 标记为完整有效。
- 必要 Evidence 失效时必须重新验证测量结果。
- 无法证明测量过程可靠时，应降低结果有效性状态。

### 14.5 证据变化

如果原始 Evidence 被撤销、损坏或判定无效：

所有直接依赖它的 MeasurementResult 都必须进入重新审查范围。

不能只更新 Evidence 状态，而不检查相关测量结果。

---

## 15. Evidence 与 Rule、Score、Finding 的集成

### 15.1 与 RuleResult

RuleResult 应关联：

- 直接检测证据。
- 必要输入证据。
- 检测环境。
- 规则版本。
- 执行时间。

### 15.2 与 MetricScore

MetricScore 不应仅关联一个没有解释的 Evidence ID 列表。

它必须能够追溯：

```text
MetricScore
    |
    v
MeasurementResult
    |
    v
Evidence
    |
    v
EvidenceArtifact
    |
    v
EvidenceProvenance
```

### 15.3 与 DimensionScore

DimensionScore 可以继承其下游指标所关联的证据链。

不建议将所有底层 Artifact 的二进制内容重复复制到 DimensionScore。

应当通过 Provenance 和 Evidence Reference 建立追溯关系。

### 15.4 与 Finding

Finding 的证据关系遵循 UXQ-IMP-02-01：

- SUPPORTS。
- CONTRADICTS。
- CONTEXTUALIZES。
- VERIFIES_RESOLUTION。

并结合本篇定义的来源和完整性模型。

### 15.5 与 Improvement Verification

改进验证必须产生新的 Evidence。

不得仅使用原始发现证据证明改进已经成功。

例如：

原始问题截图与修复后截图必须分别保存，并通过明确关系进行比较。

### 15.6 证据与置信度

Evidence 的完整性、真实性和有效性是诊断置信度的重要输入。

但不能把单一 Evidence Validation Status 直接转换为 Finding Confidence。

必须结合：

- 证据相关性。
- 证据独立性。
- 反向证据。
- 测量方法。
- 评价适用性。

最终置信度仍遵循 UXQ-IMP-02-02。

---

## 16. EvidenceBundle 证据集合

### 16.1 定义

EvidenceBundle 是组织一组具有共同评价目的的 Evidence 的集合。

适用于：

- 一次 Evaluation。
- 一个用户任务。
- 一次用户研究。
- 一项 Finding。
- 一个 Metric Measurement。
- 一次 Regression。
- 一次改进验证。

### 16.2 数据模型

```typescript
interface EvidenceBundle {
  bundleId: string;

  bundleType: string;

  name: string;

  description?: string;

  evaluationId: string;

  evidenceReferences: string[];

  collectionReferences: string[];

  createdAt: string;

  bundleVersion: string;

  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}
```

### 16.3 Bundle 约束

必须保证：

- 所有 Evidence Reference 有效。
- 不存在重复引用。
- Bundle 版本明确。
- 必要证据能够被识别。
- 成员变化具有历史记录。

### 16.4 Bundle 与 Evidence

EvidenceBundle 不改变成员 Evidence 的原始身份。

多个 Bundle 可以引用同一 Evidence，但必须明确各自使用目的。

---

## 17. Evidence Versioning 与不可变管理

### 17.1 原始证据版本

原始 Evidence 在正式记录后必须不可变。

需要修改内容时，创建新的版本或新的派生对象。

### 17.2 两种版本概念

必须区分：

**Evidence Version**

描述证据本身的内容或元数据版本。

**Artifact Version**

描述实际文件或数据载体的版本。

两者可以独立演进。

### 17.3 内容变化

如果 Artifact 内容发生变化：

- 必须生成新的 Artifact Version。
- 重新计算内容摘要。
- 记录变化原因。
- 建立新旧版本关系。

### 17.4 元数据变化

元数据修改也必须区分：

- 非语义展示信息修正。
- 采集事实修正。
- 来源信息修正。
- 证据有效性修正。

修改来源、时间或环境等关键元数据时，必须产生新的审计事件。

### 17.5 Evidence 状态

采用：

- CAPTURED。
- VALIDATING。
- VALID。
- PARTIALLY_VALID。
- INVALID。
- REVOKED。
- ARCHIVED。

### 17.6 状态说明

CAPTURED：已采集。

VALIDATING：正在校验。

VALID：满足指定用途的必要有效性要求。

PARTIALLY_VALID：只能满足部分使用场景。

INVALID：不能用于原先指定的评价用途。

REVOKED：由于来源、权限或其他原因被撤销使用资格。

ARCHIVED：已归档，不能作为普通活动证据继续使用。

### 17.7 状态变化

Evidence 状态变化不得直接改变原始内容。

状态变化必须记录原因、操作者和时间。

已经用于正式评价的 Evidence 被撤销或标记无效时，必须评估其对历史结果的影响。

### 17.8 不可变数据与更正

对于误填的元数据，不应为了不可变而永久保留错误信息。

正确方式是：

- 保留原始版本。
- 新建更正版本。
- 说明更正原因。
- 关联更正前后内容。
- 标记当前有效版本。

---

## 18. Evidence Storage 与索引

### 18.1 存储职责

Evidence Storage 必须负责：

- Artifact 保存。
- Artifact 读取。
- 内容摘要计算。
- 加密。
- 访问控制。
- 版本关联。
- 生命周期管理。
- 过期清理。
- 元数据索引。

### 18.2 存储适配器

建议抽象统一接口：

```typescript
interface EvidenceStorageAdapter {
  put(artifact: EvidenceArtifactInput): Promise<StoredArtifact>;

  get(artifactId: string): Promise<StoredArtifactContent>;

  exists(artifactId: string): Promise<boolean>;

  delete(artifactId: string): Promise<void>;

  verifyIntegrity(artifactId: string): Promise<IntegrityResult>;
}
```

接口定义是目标结构，实际调用应符合现有异步和错误处理风格。

### 18.3 存储策略

建议支持：

- LOCAL_FILESYSTEM。
- OBJECT_STORAGE。
- DATABASE_STORAGE。
- EXTERNAL_REFERENCE。

### 18.4 Local Storage

本地存储必须：

- 使用受控目录。
- 防止路径遍历。
- 防止非授权符号链接访问。
- 限制目录访问权限。
- 与项目源码目录隔离。

### 18.5 Object Storage

对象存储应支持：

- 私有 Bucket。
- 服务端加密。
- 最小权限访问。
- 受控读取链接。
- 生命周期策略。
- 访问日志。

### 18.6 External Reference

外部证据引用不能直接被当作本地已保存 Artifact。

必须记录：

- External URI。
- 来源系统。
- 授权方式。
- 访问范围。
- 获取时间。
- 是否已经制作本地快照。

外部资源失效时，应能够识别证据当前不可用。

### 18.7 索引

Evidence 索引应支持：

- Evaluation ID。
- Evidence ID。
- Evidence Type。
- Source ID。
- Metric ID。
- Finding ID。
- Collection ID。
- Created At。
- Integrity Status。
- Validation Status。

---

## 19. Evidence Security 与隐私保护

### 19.1 安全原则

Evidence 可能包含：

- 用户身份信息。
- 登录凭据。
- Cookie。
- 个人信息。
- 内部业务数据。
- 访问令牌。
- 页面中的敏感字段。
- 用户研究录像。

必须默认将 Evidence 作为潜在敏感数据管理。

### 19.2 敏感级别

建议建立：

| 等级 | 标识         | 说明                   |
| ---- | ------------ | ---------------------- |
| L0   | PUBLIC       | 可以公开               |
| L1   | INTERNAL     | 内部业务数据           |
| L2   | CONFIDENTIAL | 敏感评价数据           |
| L3   | RESTRICTED   | 个人信息或高度敏感数据 |

具体级别根据数据内容、授权和适用政策确定。

### 19.3 访问控制

必须支持：

- Evaluation 级访问控制。
- Evidence 级访问控制。
- Artifact 级访问控制。
- 角色或主体授权。
- 下载权限。
- 导出权限。
- 删除权限。
- 审计权限。

### 19.4 脱敏

截图、DOM、网络记录和用户研究数据进入持久化存储前，应根据 Evidence Policy 执行必要脱敏。

可能需要处理：

- 密码字段。
- 邮箱。
- 电话号码。
- 用户名。
- Cookie。
- Authorization Header。
- 访问令牌。
- 个人识别信息。

### 19.5 原始证据与脱敏证据

如果法律和业务授权允许，采用：

```text
Restricted Raw Evidence
        |
        v
Redaction
        |
        v
Sanitized Evidence
        |
        v
Normal Evaluation / Reporting
```

原始证据应使用更严格的访问权限。

普通评价报告优先使用脱敏证据。

### 19.6 脱敏完整性

脱敏必须记录：

- 脱敏方法。
- 方法版本。
- 输入 Evidence。
- 输出 Evidence。
- 脱敏范围。
- 脱敏执行时间。

如果脱敏操作影响了证据的评价意义，必须重新判断派生 Evidence 是否仍然有效。

### 19.7 AI 数据访问

发送 Evidence 到外部 AI 服务前，必须检查：

- 数据敏感级别。
- 外部服务授权。
- 数据最小化要求。
- 脱敏结果。
- 使用目的。
- 存储和保留策略。

不能默认允许所有 Evidence 发送到外部 AI 服务。

### 19.8 敏感信息不得进入日志

禁止在普通执行日志中记录：

- 原始 Cookie。
- Authorization Header。
- 用户密码。
- 敏感请求体。
- 未脱敏的个人研究内容。

---

## 20. Evidence Retention 与生命周期治理

### 20.1 保留原则

证据保留时间应当根据：

- 证据类型。
- 敏感级别。
- 评价用途。
- 监管和授权要求。
- 历史追溯需求。
- 存储成本。

进行配置。

### 20.2 保留策略

建议支持：

- TEMPORARY。
- STANDARD。
- EXTENDED。
- LONG_TERM。
- LEGAL_HOLD。

各策略的实际保留周期由部署级 Evidence Policy 决定。

本规范不强制所有部署使用相同天数。

### 20.3 清理要求

达到保留期限后：

- 按策略清理 Artifact。
- 更新 Evidence 状态。
- 保留必要的审计记录。
- 记录删除结果。
- 处理相关派生证据。

### 20.4 派生证据处理

删除原始 Evidence 时，必须检查依赖图。

如果派生证据仍有独立保留和使用依据，可以按照策略单独保留，但必须保留来源已删除的事实。

不得因为原始证据被删除，就伪造派生证据为无来源的原始证据。

### 20.5 删除原因

删除需要记录：

- 删除主体。
- 删除原因。
- 删除时间。
- 保留期限依据。
- 关联 Evidence。
- 受影响评价结果。

### 20.6 法律保留

当存在正式保留要求时，应支持 LEGAL_HOLD。

该状态禁止普通自动清理流程删除相应证据。

---

## 21. Evidence Provenance 与其他模块集成

### 21.1 Measurement

Measurement 必须关联直接测量输入证据。

### 21.2 Scoring

Scoring 必须能够沿 MetricResult 追溯到底层 Evidence。

评分引擎不能仅引用某个已经丢失的证据 ID。

### 21.3 Diagnostic

Diagnostic 必须同时保留支持证据和反向证据。

Evidence 的失效应触发相关 Finding 的重新审查。

### 21.4 Regression

Regression 必须关联两次评价各自的证据。

前后两次证据必须能够比较：

- 来源。
- 环境。
- 时间。
- 采集方法。
- 证据版本。
- 转换方法。

### 21.5 Reporting

报告必须能够提供证据追溯入口。

对于没有权限访问原始证据的用户，应提供明确的访问拒绝结果，而不是泄露文件位置。

### 21.6 Inspector

Inspector 应支持：

- Evidence 列表。
- Evidence 详情。
- Artifact 预览。
- Provenance Graph。
- 转换记录。
- 完整性状态。
- 有效性状态。
- 关联 Metric。
- 关联 Finding。
- 访问权限和脱敏信息。

### 21.7 Agent Skill

Agent Skill 引用 Evidence 时，必须使用明确 Evidence ID 和有效引用。

不得仅凭文件名推断证据内容。

AI 分析结论必须能够关联原始 Evidence。

---

## 22. Evidence Provenance 查询能力

### 22.1 基本查询

建议提供：

```typescript
getEvidence(evidenceId);

getEvidenceArtifacts(evidenceId);

getEvidenceSource(evidenceId);

getEvidenceProvenance(evidenceId);

getEvidenceParents(evidenceId);

getEvidenceChildren(evidenceId);

getEvidenceBundle(bundleId);

getEvidenceValidation(evidenceId);

verifyEvidenceIntegrity(evidenceId);
```

### 22.2 向上追溯

从当前 Evidence 可以追溯到：

- 父级 Evidence。
- 原始 Artifact。
- 来源对象。
- 采集活动。
- 采集主体。
- 原始环境。

### 22.3 向下追溯

从原始 Evidence 可以查看：

- 所有派生 Evidence。
- 所有转换操作。
- 所有使用记录。
- 相关 Measurement。
- 相关 RuleResult。
- 相关 Finding。
- 相关评分结果。

### 22.4 影响分析

当 Evidence 被撤销或判定为无效时，应能够查询所有依赖它的下游对象。

建议提供：

`getEvidenceImpactGraph(evidenceId)`

用于识别：

- 受影响的 MeasurementResult。
- 受影响的 RuleResult。
- 受影响的 MetricScore。
- 受影响的 Finding。
- 受影响的 Evaluation Result。

---

## 23. 数据契约与版本管理

### 23.1 核心模型

建议建立：

```text
EvidenceCatalog
  |
  +-- EvidenceTypeDefinition
  |
  +-- EvidencePolicy
  |
  +-- EvidenceSource
  |
  +-- EvidenceCollection
  |
  +-- Evidence
  |
  +-- EvidenceArtifact
  |
  +-- EvidenceProvenance
  |
  +-- EvidenceTransformation
  |
  +-- EvidenceValidation
  |
  +-- EvidenceRelationship
  |
  +-- EvidenceBundle
```

### 23.2 Evidence 核心数据结构

```typescript
interface Evidence {
  evidenceId: string;

  evidenceVersion: string;

  evaluationId: string;

  evidenceType: string;

  sourceId: string;

  collectionId?: string;

  artifactIds: string[];

  provenanceId: string;

  status:
    'CAPTURED' | 'VALIDATING' | 'VALID' | 'PARTIALLY_VALID' | 'INVALID' | 'REVOKED' | 'ARCHIVED';

  sensitivityLevel: 'PUBLIC' | 'INTERNAL' | 'CONFIDENTIAL' | 'RESTRICTED';

  createdAt: string;
}
```

### 23.3 版本化

Evidence Type Catalog、Evidence Policy 和 Transformation Definition 必须独立版本化。

每份正式 Evidence 必须能够确定其采集时使用的相关定义版本。

### 23.4 兼容性

Schema 变化必须考虑：

- 历史 Evidence 读取。
- Artifact 迁移。
- Provenance 关系。
- Hash Algorithm。
- 存储引用。
- 访问权限。
- 历史报告。

### 23.5 不允许静默迁移

历史 Evidence 如果缺少来源或采集信息：

- 保留已有内容。
- 将未知信息标记为 UNKNOWN。
- 记录迁移来源。
- 不虚构历史元数据。

---

## 24. 测试规范

### 24.1 Evidence Model Tests

必须覆盖：

- Evidence ID 唯一性。
- Evidence Type 有效性。
- Artifact 引用完整性。
- Source 引用完整性。
- Collection 引用完整性。
- 状态合法性。
- 敏感级别合法性。

### 24.2 Collection Tests

必须覆盖：

- 采集成功。
- 采集失败。
- 部分采集。
- 任务取消。
- 采集时间记录。
- 环境元数据完整性。
- Collector 身份验证。

### 24.3 Artifact Tests

必须覆盖：

- 文件保存。
- 文件读取。
- 内容摘要生成。
- 内容摘要校验。
- MIME Type 检查。
- 文件大小限制。
- 存储失败。
- 文件不存在。
- Artifact 版本。

### 24.4 Provenance Tests

必须覆盖：

- 单来源证据。
- 多来源证据。
- 原始证据。
- 派生证据。
- 多级转换。
- 转换失败。
- 来源缺失。
- 循环关系。
- 孤立派生证据。
- 工具版本变更。

### 24.5 Integrity Tests

必须覆盖：

- 原始文件完整。
- 文件被修改。
- 文件被替换。
- 文件被截断。
- Hash 不匹配。
- 摘要被错误替换。
- 存储读取失败。
- 文件版本不一致。

对于摘要被替换的模拟场景，必须验证受保护的摘要记录或签名机制能够识别篡改，而不是仅依赖同一存储位置的 Hash。

### 24.6 Validation Tests

必须覆盖：

- 来源有效。
- 来源未知。
- 页面状态不匹配。
- 环境不匹配。
- 时间过期。
- 证据内容损坏。
- 证据与指标不相关。
- 证据存在反向结论。
- 部分有效。
- 无法确定。

### 24.7 Transformation Tests

必须覆盖：

- 格式转换。
- 内容提取。
- 数据规范化。
- 脱敏。
- 匿名化。
- 多证据聚合。
- 派生关系。
- 转换参数保存。
- 工具版本保存。
- 转换失败。

### 24.8 Privacy Tests

必须覆盖：

- Cookie 脱敏。
- Authorization Header 脱敏。
- 用户身份脱敏。
- 敏感截图处理。
- 个人研究数据隔离。
- 无权限访问。
- 导出权限。
- 保留期限清理。
- 删除审计。

### 24.9 Integration Tests

必须验证：

Evidence 与以下模块的完整关联：

- Measurement。
- Metrics。
- Rules。
- Scoring。
- Diagnostic。
- Regression。
- Reporting。
- Inspector。

### 24.10 Property-Based Tests

建议验证：

1. 任一有效派生 Evidence 都能追溯到合法来源。
2. Provenance Graph 不存在循环。
3. Artifact 变化必然导致内容摘要变化。
4. 转换操作不会修改原始 Artifact。
5. Evidence 被撤销后，下游依赖能够被识别。
6. 同一个 Artifact 可以被多个 Evidence 引用，但不会错误合并来源。
7. 证据元数据缺失不能自动变成已验证。
8. 证据关系的创建和删除都能留下审计记录。

---

## 25. 实施分阶段计划

### Phase 1：Evidence 领域模型统一

交付：

- Evidence。
- EvidenceSource。
- EvidenceCollection。
- EvidenceArtifact。
- Evidence Type Catalog。
- 统一 Evidence Reference。
- Evidence 状态模型。

完成标准：

所有核心模块使用统一的 Evidence 领域对象，不再各自维护互不兼容的证据结构。

### Phase 2：Provenance 与完整性体系

交付：

- EvidenceProvenance。
- EvidenceTransformation。
- Artifact Hash。
- Integrity Validation。
- Evidence Relationship。
- 来源追溯查询。

完成标准：

每份正式证据都能追溯来源、采集活动和转换过程。

### Phase 3：Measurement 与 Diagnostic 集成

交付：

- Measurement Evidence Binding。
- Rule Evidence Binding。
- Finding Evidence Binding。
- Score Evidence Trace。
- Evidence Validation。
- 失效传播与影响分析。

完成标准：

每个正式 Measurement、Score 和 Finding 都能够追溯到有效证据链。

### Phase 4：安全与存储治理

交付：

- Evidence Storage Adapter。
- 加密存储。
- 敏感数据分级。
- 脱敏转换。
- 访问控制。
- 保留策略。
- 删除审计。

完成标准：

Evidence 从采集、存储、访问到删除具有完整安全治理能力。

### Phase 5：可视化与智能分析

交付：

- Provenance Graph。
- Evidence Bundle。
- Inspector 证据浏览。
- Evidence Impact Analysis。
- AI Evidence Retrieval。
- Evidence-based Diagnostic。

完成标准：

能够从评价结论反向追踪全部相关证据，并支持受控的 AI 证据分析。

---

## 26. 最终验收标准

| 编号  | 验收项            | 要求                     |
| ----- | ----------------- | ------------------------ |
| EP-01 | Evidence 领域模型 | 独立且完整               |
| EP-02 | Source 管理       | 来源清晰可追溯           |
| EP-03 | Collection        | 采集主体与环境可识别     |
| EP-04 | Artifact          | 载体与证据语义分离       |
| EP-05 | Provenance        | 来源和转换链完整         |
| EP-06 | Transformation    | 派生结果可复现或可审计   |
| EP-07 | Integrity         | 文件内容完整性有效       |
| EP-08 | Authenticity      | 来源真实性得到区分和验证 |
| EP-09 | Validation        | 证据用途适用性可验证     |
| EP-10 | Versioning        | 历史证据不可静默覆盖     |
| EP-11 | Relationship      | 证据关联关系完整         |
| EP-12 | Data Lineage      | 评分和诊断可反向追溯     |
| EP-13 | Privacy           | 敏感信息得到保护         |
| EP-14 | Storage           | 存储与生命周期受控       |
| EP-15 | Impact Analysis   | 证据失效能够识别下游影响 |

所有验收项必须具有可验证的行为和相应测试证据。

---

## 27. 最终规范要求

UXQ Evidence Provenance 必须遵守：

1. Evidence 是独立的一等领域对象。
2. Evidence 与 Artifact 必须分离。
3. 每份正式证据必须具有明确来源。
4. 采集主体与原始来源必须分离。
5. 原始证据不能被派生操作覆盖。
6. 每次转换必须保留输入输出关系。
7. Provenance Graph 必须无环。
8. 完整性、真实性、有效性和可靠性必须分别评价。
9. 内容摘要不能单独证明来源真实性。
10. Evidence 必须记录适用的采集环境。
11. 时间信息必须区分来源时间和采集时间。
12. 证据关系必须具有明确语义。
13. 证据失效必须进行下游影响分析。
14. 测量、评分和诊断必须保留证据引用。
15. AI 生成内容不能冒充原始事实证据。
16. 敏感信息必须经过授权、脱敏和访问控制。
17. 原始证据及派生证据必须具有独立版本。
18. 历史证据不能被静默修改或删除。
19. 证据保留期限必须受到治理。
20. 正式评价结论必须能够反向追溯到其证据来源。

### 最终目标

建立一套完整的 UX 评价证据基础设施。

使 UXQ 能够完整记录证据产生、采集、存储、验证、转换、使用和归档的全过程。

无论是一个测量结果、一项规则发现、一份评分报告还是一个正式 Finding，都能够回溯到其对应的原始证据，并明确说明证据经过了什么处理、是否仍然有效，以及有哪些可信度限制。

**最终目标：让 Evidence 从评价结果的附属文件，升级为 UXQ 整个测量、评分、诊断和改进验证体系的可信事实基础。**

---

**文档结束**
