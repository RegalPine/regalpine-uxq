# UXQ-IMP-03-02：UXQ 评价能力扩展机制规范

**文档编号**：UXQ-IMP-03-02  
**文档名称**：UXQ 评价能力扩展机制规范  
**英文名称**：UXQ Evaluation Capability Extension Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：扩展架构规范 / Capability Provider 规范 / 插件治理规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范
- UXQ-IMP-01-05：浏览器网络访问与重定向安全规范
- UXQ-IMP-01-06：CI/CD 质量门禁与测试治理规范
- UXQ-IMP-02-01：Diagnostic Finding 生命周期规范
- UXQ-IMP-02-02：FindingTemplate 与诊断置信度规范
- UXQ-IMP-02-03：Evidence Provenance 证据溯源规范
- UXQ-IMP-02-04：UX Metric 测量有效性规范
- UXQ-IMP-02-05：UX 评价评分校准规范
- UXQ-IMP-02-06：UX 回归评价与结果可比性规范
- UXQ-IMP-03-01：UXQ 包架构与依赖治理规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 的核心能力已经覆盖多个 UX 评价领域：

- UX Metric 定义。
- Measurement。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。
- Accessibility。
- Cognition。
- Research。
- Theme。
- Tokens。
- Geometry。
- Color。
- Conformance。
- Reporting。
- Browser Automation。

随着评价领域扩展，未来还可能出现：

- 新的 UX 评价维度。
- 新的 Measurement Method。
- 新的 Metric Provider。
- 新的 Rule Provider。
- 新的 Diagnostic Provider。
- 新的用户研究方法。
- 新的第三方工具集成。
- 新的视觉分析算法。
- 新的行业评价规范。
- 新的企业内部评价标准。

如果每增加一种能力，都需要修改核心执行引擎、核心评分算法和多个既有领域包，系统将逐渐形成高耦合结构。

因此，需要建立统一的扩展机制。

### 1.2 现有架构的扩展风险

没有统一 Extension Architecture，可能出现：

1. 新增指标需要直接修改核心 Metric Catalog。
2. 外部规则通过内部 API 访问核心执行对象。
3. 第三方测量工具直接生成并写入评分结果。
4. 不同扩展使用不同的数据协议。
5. 扩展依赖具体 Browser 实现。
6. 多个扩展注册同一个能力时产生冲突。
7. 扩展执行顺序不确定。
8. 扩展版本升级导致历史评价结果不可复现。
9. 扩展可以绕过 Evidence Provenance。
10. 扩展获取超出业务需要的系统权限。
11. 不可信代码与核心执行引擎运行在同一信任边界。
12. 扩展故障传播到整个 Evaluation Pipeline。
13. 核心包为了支持扩展不断增加特殊判断。
14. 第三方扩展无法明确验证其兼容性和安全性。

### 1.3 规范目标

建立统一的 UXQ Extension Framework，规范：

1. Extension Architecture。
2. Capability Registry。
3. Capability Provider。
4. Measurement Provider。
5. Metric Provider。
6. Rule Provider。
7. Diagnostic Provider。
8. Evaluation Plugin。
9. Extension Manifest。
10. Extension Discovery。
11. Extension Lifecycle。
12. Extension Execution。
13. Extension Context。
14. Extension Isolation。
15. Extension Permissions。
16. Extension Compatibility。
17. Third-Party Extension。
18. Extension Versioning。
19. Extension Conflict Resolution。
20. Extension Testing。
21. Extension Security。
22. Extension Marketplace 与分发边界。

### 1.4 核心目标

让 UXQ 能够在不破坏核心架构的前提下持续增加评价能力。

扩展必须做到：

- 可发现。
- 可注册。
- 可验证。
- 可授权。
- 可执行。
- 可隔离。
- 可追溯。
- 可禁用。
- 可升级。
- 可兼容性审查。
- 可独立测试。

### 1.5 核心原则

**扩展可以增加 UXQ 的能力，但不能改变 UXQ 的核心不变量。**

例如：

扩展可以贡献新的 Metric、Measurement、Rule 或 Diagnostic Provider。

但扩展不能：

- 任意改变 Dimension Catalog。
- 绕过 Measurement Validity。
- 直接修改 Overall Score。
- 删除既有 Evidence。
- 绕过 Finding 生命周期。
- 忽略 Browser Security Policy。
- 修改已经冻结的 Evaluation Snapshot。

---

## 2. Extension Architecture 总体定位

### 2.1 扩展机制定义

Extension 是通过正式 Capability Contract 接入 UXQ 的可注册能力提供者。

Extension 可以包含：

- 一个或多个 Capability Provider。
- Metric Definition。
- Measurement Implementation。
- Rule Definition。
- Diagnostic Template。
- Evidence Adapter。
- Report Renderer。
- 外部系统 Integration。
- 配置 Schema。
- 扩展资源文件。

Extension 不等于任意代码注入。

### 2.2 Extension 与 Package 的区别

Package 是工程组织和依赖治理单元。

Extension 是运行时可识别、可注册和可治理的能力单元。

两者可能具有不同关系：

| 类型        | 说明                             |
| ----------- | -------------------------------- |
| Package     | npm / Workspace 工程单元         |
| Extension   | UXQ 运行时扩展单元               |
| Capability  | 一个明确的能力类型               |
| Provider    | 某个 Capability 的实现者         |
| Integration | 与外部技术或系统连接的适配器     |
| Plugin      | 一个或多个 Provider 的可分发组合 |

一个 Package 可以提供多个 Extension。

一个 Extension 可以依赖多个内部 Package。

一个 Package 也可以完全不具备 Extension 身份。

### 2.3 Extension 与 Integration 的区别

Integration 解决：

如何连接外部系统或技术。

Extension 解决：

如何将能力以受治理方式注册到 UXQ。

例如：

```text
External Research Platform
          |
          v
Research Integration Adapter
          |
          v
Research Capability Provider
          |
          v
UXQ Capability Registry
```

Integration 可以成为 Extension 的底层实现，但两者不等同。

### 2.4 Extension 与 Adapter 的区别

Adapter 是 Ports and Adapters 架构中的技术适配组件。

Extension 是更高层的注册和治理单元。

例如：

- Playwright Adapter 实现浏览器操作接口。
- Accessibility Extension 注册一组可访问性检查能力。
- Accessibility Extension 可以使用 Playwright Adapter，但不必直接拥有 Playwright 实例。

### 2.5 Extension 与 Evaluation Rule 的区别

Rule 是业务评价规则。

Extension 是能力提供者或能力组合。

一个 Extension 可以提供多个 Rule，但 Rule 不能自动被认为是完整 Extension。

### 2.6 扩展机制的定位

Extension Framework 必须位于领域核心和应用之间的扩展治理边界。

不应将插件运行时代码直接放入 `@uxq/core`。

Extension Registry、Loader、Resolver 和 Runtime 必须由独立的组合层或扩展基础设施负责。

---

## 3. 总体扩展架构

### 3.1 架构分层

建议建立以下逻辑组件：

```text
┌───────────────────────────────────────┐
│             Applications              │
│        CLI / Inspector / Other        │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│         Extension Management          │
│ Discovery / Installation / Policy     │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│           Extension Runtime           │
│ Lifecycle / Isolation / Execution     │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│           Capability Registry         │
│ Registration / Resolution / Validation│
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│            Capability APIs            │
│ Metric / Measurement / Rule /          │
│ Diagnostic / Report / Integration     │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│           Domain Packages             │
│ Core / Contracts / Scoring / Evidence  │
│ Measurement / Diagnostic / Regression │
└───────────────────────────────────────┘
```

### 3.2 组件职责

| 组件                | 职责                 |
| ------------------- | -------------------- |
| Extension Manifest  | 声明扩展身份和能力   |
| Extension Discovery | 发现可用扩展         |
| Extension Loader    | 载入符合策略的扩展   |
| Extension Validator | 校验 Manifest 和契约 |
| Capability Registry | 注册和查询能力       |
| Capability Resolver | 解析能力提供者       |
| Extension Runtime   | 管理扩展执行生命周期 |
| Permission Manager  | 管理扩展权限         |
| Extension Sandbox   | 隔离不可信执行       |
| Extension Store     | 管理扩展元数据和版本 |
| Extension Audit     | 记录扩展活动         |

### 3.3 Extension Management 与 Runtime 分离

Extension Management 负责：

- 扩展发现。
- 扩展安装。
- 扩展更新。
- 扩展禁用。
- 扩展移除。
- 扩展来源管理。

Extension Runtime 负责：

- 生命周期。
- 注册。
- 执行。
- 超时。
- 异常处理。
- 资源清理。

不得将安装、升级和实际评价执行混成一个无边界的模块。

### 3.4 Capability Registry 的定位

Capability Registry 是扩展能力的统一注册中心。

它负责回答：

- 当前有哪些能力？
- 能力由哪个 Provider 提供？
- 能力的契约版本是什么？
- 是否允许执行？
- 是否存在冲突？
- 是否具有适用条件？
- 当前使用哪个版本？

Registry 不负责直接执行复杂业务逻辑。

### 3.5 Extension Runtime 的定位

Runtime 负责安全地调用已经通过校验和授权的 Provider。

它不能在执行时任意修改 Provider Definition 或核心评价配置。

### 3.6 Extension Framework 的独立性

扩展基础设施不应成为所有领域包的强制依赖。

领域包只需要定义自己的 Capability Contract。

Registry、Loader 和 Runtime 应由组合层按需引入。

---

## 4. Capability 能力模型

### 4.1 定义

Capability 是 UXQ 可以识别、注册、查询和执行的标准能力。

每个 Capability 必须具有：

- Capability ID。
- Capability Type。
- Capability Contract。
- Version。
- Input Schema。
- Output Schema。
- Execution Semantics。
- Permission Requirements。
- Compatibility Rules。

### 4.2 能力类型

UXQ 至少支持以下 Capability Types：

| 编号   | 类型                 | 说明                       |
| ------ | -------------------- | -------------------------- |
| CAP-01 | METRIC_PROVIDER      | 提供 Metric 定义或注册能力 |
| CAP-02 | MEASUREMENT_PROVIDER | 执行测量                   |
| CAP-03 | RULE_PROVIDER        | 提供或执行评价规则         |
| CAP-04 | DIAGNOSTIC_PROVIDER  | 提供诊断分析能力           |
| CAP-05 | EVIDENCE_PROVIDER    | 提供证据采集或转换能力     |
| CAP-06 | REPORT_PROVIDER      | 提供报告内容或渲染能力     |
| CAP-07 | TASK_PROVIDER        | 提供任务执行能力           |
| CAP-08 | RESEARCH_PROVIDER    | 提供用户研究能力           |
| CAP-09 | CONFORMANCE_PROVIDER | 提供符合性检查能力         |
| CAP-10 | ANALYSIS_PROVIDER    | 提供领域分析能力           |
| CAP-11 | INTEGRATION_PROVIDER | 提供外部系统集成能力       |
| CAP-12 | EVALUATION_EXTENSION | 组合多个评价能力           |

该目录是第一版能力类型体系。

新增 Capability Type 必须经过正式架构审查。

### 4.3 Capability 与 Metric

Capability 和 Metric 不是同一概念。

Metric 是需要测量的指标定义。

Metric Provider 是提供 Metric Definition 的能力实现。

例如：

```text
Metric Provider
     |
     +-- Metric Definition A
     |
     +-- Metric Definition B
     |
     +-- Metric Definition C
```

一个 Provider 可以提供多个 Metric。

但每个 Metric 必须拥有独立身份和版本。

### 4.4 Capability 与 Measurement

Measurement Provider 负责提供具体测量实现。

它必须符合正式 Measurement Protocol 和 MeasurementResult 契约。

### 4.5 Capability 与 Rule

Rule Provider 可以注册或执行规则。

执行结果必须保持 RuleResult 语义。

规则失败不能直接绕过 Finding 确认过程。

### 4.6 Capability 与 Extension

一个 Extension 可以包含多个 Capability Provider。

例如：

```text
Accessibility Extension
       |
       +-- Accessibility Metric Provider
       |
       +-- Accessibility Measurement Provider
       |
       +-- Accessibility Rule Provider
       |
       +-- Accessibility Diagnostic Provider
```

### 4.7 Capability 组合

允许多个 Provider 协同完成一个评价任务。

但组合关系必须明确声明。

不能依靠 Provider 在全局状态中隐式互相调用。

---

## 5. Capability ID 与命名规范

### 5.1 唯一性

所有正式 Capability ID 必须在 UXQ 注册体系中唯一。

### 5.2 命名格式

建议：

`<namespace>.<capability-name>`

例如：

- `uxq.accessibility.contrast`.
- `uxq.accessibility.keyboard-navigation`.
- `uxq.measurement.task-duration`.
- `uxq.cognition.content-complexity`.
- `uxq.research.survey-import`.

第三方扩展必须使用自己的命名空间。

例如：

- `vendorname.accessibility.custom-audit`.

### 5.3 命名约束

Capability ID 必须：

- 稳定。
- 可读。
- 与实现包名解耦。
- 不依赖运行环境。
- 不包含动态版本号。
- 不随显示名称变化而改变。

### 5.4 Provider ID

Provider ID 用于识别具体实现者。

建议：

`<extension-id>/<provider-name>`

同一个 Capability 可以有多个 Provider。

### 5.5 Display Name

展示名称与 Capability ID 分离。

可以本地化，但不能作为程序身份。

### 5.6 领域身份

Metric ID、Rule ID、Finding Template ID 和 Capability ID 必须使用各自的命名空间和身份规则。

不能将它们混用。

---

## 6. Provider 类型体系

### 6.1 Metric Provider

职责：

- 提供 Metric Definition。
- 提供指标元数据。
- 声明测量构念。
- 声明 Observable Variable。
- 声明 Measurement Method。
- 声明 Applicability。
- 声明有效性依据。
- 注册 Metric Version。

禁止：

- 直接写入 Overall Score。
- 自动改变 Dimension Weight。
- 把未经验证的代理指标声明为直接测量。
- 修改已有 Metric 的历史语义。

### 6.2 Measurement Provider

职责：

- 执行 Measurement。
- 获取所需输入。
- 调用受授权的 Adapter。
- 输出 Measurement Result。
- 提供必要 Evidence Reference。
- 报告测量异常。
- 说明 Measurement Context。

必须符合 `@uxq/measurement` 的测量契约。

禁止：

- 直接生成未经验证的评分。
- 绕过 Applicability。
- 隐藏原始数据。
- 将工具错误伪装为测量成功。

### 6.3 Rule Provider

职责：

- 注册 Rule Definition。
- 声明适用条件。
- 执行 Rule。
- 返回 RuleResult。
- 引用相关 Evidence。
- 提供 Rule Version。

禁止：

- 越过 Finding 生命周期。
- 修改其他 Provider 的执行结果。
- 静默改变评分规则。
- 直接关闭历史 Finding。

### 6.4 Diagnostic Provider

职责：

- 处理 Diagnostic Input。
- 产生 DiagnosticSignal。
- 匹配 FindingTemplate。
- 提供问题解释。
- 提供可能原因。
- 推荐验证步骤。

必须区分：

- Observation。
- Diagnostic Hypothesis。
- Root Cause Hypothesis。
- Confirmed Finding。

AI 或第三方诊断 Provider 不能直接绕过 Finding 的确认流程。

### 6.5 Evidence Provider

职责：

- 采集证据。
- 导入证据。
- 转换证据。
- 验证证据。
- 输出 Evidence Reference。
- 提供 Provenance Metadata。

任何 Evidence 操作都必须遵循 UXQ-IMP-02-03。

Evidence Provider 不得覆盖已有原始 Artifact。

### 6.6 Report Provider

职责：

- 提供报告章节。
- 生成领域分析视图。
- 渲染指定报告格式。
- 提供报告数据转换。

不能未经授权直接读取所有评价原始数据。

### 6.7 Task Provider

职责：

- 提供任务定义。
- 提供执行步骤。
- 提供任务完成条件。
- 输出 Task Result。

必须通过允许的 Task Execution Port 获取执行能力。

### 6.8 Integration Provider

职责：

- 连接第三方系统。
- 转换外部数据。
- 维护外部资源引用。
- 处理外部服务异常。

不能把第三方系统的数据结构直接暴露为核心领域模型。

### 6.9 Evaluation Extension

Evaluation Extension 是组合型扩展。

它可以声明：

- 支持的 Metric 集合。
- 所需 Provider。
- 执行依赖。
- 评价配置模板。
- 领域扩展规则。
- 适用产品类型。

不能通过组合关系绕过底层 Provider 的权限和契约验证。

---

## 7. Extension Manifest

### 7.1 定义

Extension Manifest 是 Extension 的正式元数据声明。

Manifest 是 Extension Discovery、Validation、Compatibility 和 Permission Assessment 的依据。

### 7.2 必需字段

Manifest 至少包含：

- Extension ID。
- Name。
- Version。
- Description。
- Publisher。
- Entry Point。
- Extension API Version。
- Capability Declarations。
- Dependency Declarations。
- Permission Requirements。
- Supported Runtime。
- Compatibility Metadata。
- License。
- Status。

### 7.3 Manifest 示例

```json
{
  "extensionId": "example.accessibility-audit",
  "name": "Accessibility Audit Extension",
  "version": "1.0.0",
  "description": "Provides accessibility evaluation capabilities",
  "publisher": {
    "id": "example",
    "name": "Example Publisher"
  },
  "apiVersion": "^1.0.0",
  "entryPoint": "./dist/index.js",
  "capabilities": [
    {
      "capabilityId": "uxq.accessibility.keyboard-navigation",
      "providerId": "example.accessibility-audit/keyboard",
      "type": "RULE_PROVIDER",
      "version": "1.0.0",
      "contractVersion": "1.0.0"
    },
    {
      "capabilityId": "uxq.accessibility.keyboard-observation",
      "providerId": "example.accessibility-audit/observation",
      "type": "MEASUREMENT_PROVIDER",
      "version": "1.0.0",
      "contractVersion": "1.0.0"
    }
  ],
  "dependencies": [],
  "permissions": [
    {
      "permission": "browser.observe",
      "reason": "Required for keyboard interaction evaluation"
    }
  ],
  "runtime": {
    "node": ">=24"
  },
  "license": "MIT"
}
```

该示例仅用于说明 Manifest 结构，不代表已经发布的正式扩展。

### 7.4 Manifest 与实现分离

Manifest 必须能够在执行扩展代码之前完成基础验证。

不能通过执行扩展入口函数来确定扩展身份、权限和版本。

### 7.5 Manifest Schema

应建立正式 JSON Schema。

运行时必须验证：

- 必需字段。
- 字段类型。
- Enum 值。
- ID 格式。
- Version 格式。
- Capability Declaration。
- Dependency Declaration。
- Permission Declaration。

### 7.6 Manifest 不可越权

Manifest 声明所需权限，不代表权限自动获批。

实际授权必须经过 Permission Policy。

### 7.7 Manifest Version

Manifest Schema 与 Extension API Version 必须分离。

修改 Manifest 格式不应被误认为扩展业务版本变化。

---

## 8. Extension Discovery 扩展发现

### 8.1 发现方式

UXQ 至少支持：

- BUILTIN_DISCOVERY。
- WORKSPACE_DISCOVERY。
- LOCAL_DISCOVERY。
- EXPLICIT_REGISTRATION。
- APPROVED_REGISTRY_DISCOVERY。

### 8.2 Built-in Discovery

内置 Extension 由系统定义并随核心产品发布。

它们应使用相同的 Capability Contract。

不应因为内置身份而绕过 Runtime Validation。

### 8.3 Workspace Discovery

开发阶段可以从 Workspace 中发现扩展。

但必须受到明确配置限制。

不应自动执行 Workspace 中所有包含相似文件结构的 Package。

### 8.4 Local Discovery

可以从用户指定的本地路径加载扩展。

本地扩展仍必须进行：

- 身份验证。
- Manifest 验证。
- API Compatibility 检查。
- Permission Assessment。

### 8.5 Explicit Registration

可以由应用显式注册指定 Provider。

这是受控且确定的发现方式。

适合 CLI 和测试环境。

### 8.6 Registry Discovery

未来可以通过官方或企业内部 Extension Registry 发现扩展。

Registry 只提供扩展信息和分发能力。

它不能替代本地安全验证。

### 8.7 禁止任意自动加载

UXQ 不得因为某个目录中存在 `index.js` 或特定文件名，就自动执行代码。

扩展发现与扩展执行必须分离。

### 8.8 Discovery Result

发现结果必须记录：

- Extension ID。
- Package Source。
- Manifest。
- Version。
- Discovery Method。
- Validation Status。
- Trust Status。

---

## 9. Extension Lifecycle

### 9.1 生命周期定义

UXQ 必须管理 Extension 从发现到退出的完整生命周期。

### 9.2 状态

建议采用：

- DISCOVERED。
- VALIDATING。
- VALIDATED。
- APPROVAL_PENDING。
- APPROVED。
- REGISTERED。
- ACTIVATING。
- ACTIVE。
- DEGRADED。
- SUSPENDED。
- DISABLING。
- DISABLED。
- FAILED。
- UNINSTALLED。

### 9.3 生命周期流程

```text
DISCOVERED
     |
     v
VALIDATING
     |
     v
VALIDATED
     |
     v
APPROVAL_PENDING
     |
     v
APPROVED
     |
     v
REGISTERED
     |
     v
ACTIVATING
     |
     v
ACTIVE
     |
     +------> DEGRADED
     |
     +------> SUSPENDED
     |
     v
DISABLING
     |
     v
DISABLED
```

### 9.4 DISCOVERED

发现扩展元数据。

尚未执行扩展代码。

### 9.5 VALIDATING

校验：

- Manifest。
- Extension API。
- Capability Contract。
- Dependencies。
- Runtime Requirement。
- Permission Requirement。

### 9.6 APPROVAL_PENDING

需要审批的扩展正在等待授权。

### 9.7 REGISTERED

扩展声明的能力已经通过注册检查，但还未进入执行状态。

### 9.8 ACTIVATING

初始化 Provider 和必要资源。

### 9.9 ACTIVE

可以接受符合条件的执行请求。

### 9.10 DEGRADED

扩展存在部分非致命故障。

必须明确哪些 Capability 仍可用。

### 9.11 SUSPENDED

出于安全、兼容性或运行质量原因暂停扩展。

### 9.12 DISABLING

停止接收新请求，处理运行中的任务并释放资源。

### 9.13 FAILED

扩展初始化或执行发生不可恢复错误。

### 9.14 生命周期约束

扩展状态变化必须可追溯。

不能仅通过修改 Manifest 中的 `enabled` 字段就认为生命周期治理已经完成。

---

## 10. Capability Registry

### 10.1 Registry 职责

Capability Registry 负责：

- 注册 Provider。
- 查询 Capability。
- 查询 Provider。
- 检查版本兼容。
- 判断执行资格。
- 管理 Provider 状态。
- 检查重复注册。
- 提供可解释的解析结果。

### 10.2 Registry 不负责

Registry 不应负责：

- 实际测量计算。
- 业务评分。
- Finding 生命周期。
- 资源文件保存。
- 浏览器启动。
- 用户交互。
- 扩展安装。

### 10.3 Registration

Provider 注册时必须验证：

1. Extension 已通过验证。
2. Extension 已通过授权。
3. Provider ID 唯一。
4. Capability ID 符合规范。
5. Contract Version 兼容。
6. Provider Entry Point 有效。
7. Permission Scope 已确定。

### 10.4 Registry 数据模型

```typescript
interface CapabilityRegistration {
  capabilityId: string;

  providerId: string;

  extensionId: string;

  providerVersion: string;

  contractVersion: string;

  capabilityType: string;

  priority?: number;

  status: 'REGISTERED' | 'ACTIVE' | 'SUSPENDED' | 'DISABLED';

  applicabilityReferences: string[];

  permissionReferences: string[];

  registeredAt: string;
}
```

### 10.5 唯一性

以下身份必须分别保证唯一：

- Extension ID。
- Provider ID。
- Capability ID 与 Provider 的注册关系。
- Extension Version。
- Registration Identity。

### 10.6 多 Provider

同一个 Capability 可以有多个 Provider。

但默认不能依赖隐式的“最后注册者覆盖前者”策略。

### 10.7 查询结果

查询 Registry 必须能够说明：

- 找到多少 Provider。
- 哪些 Provider 可用。
- 哪些 Provider 不可用。
- 不可用原因。
- 版本差异。
- 权限限制。
- 最终解析结果。

---

## 11. Capability Resolution 能力解析

### 11.1 解析目标

当 Evaluation 需要某个 Capability 时，Resolver 必须找到符合当前执行上下文的 Provider。

### 11.2 解析输入

至少考虑：

- Capability ID。
- Required Contract Version。
- Evaluation Context。
- Applicability。
- Provider Preference。
- Permission Scope。
- Execution Environment。

### 11.3 解析规则

建议按照以下顺序：

1. Capability ID 是否存在。
2. Provider 是否 ACTIVE。
3. Contract Version 是否兼容。
4. 是否满足 Applicability。
5. 是否具有必要权限。
6. 是否满足执行环境要求。
7. 是否满足显式 Provider Selection。
8. 是否存在未解决冲突。

### 11.4 确定性

对于相同 Registry Snapshot、配置和 Context，应得到相同解析结果。

不能依赖：

- 文件扫描顺序。
- 注册时间随机顺序。
- Package 安装顺序。
- 非确定性排序。

### 11.5 优先级

如果存在多个可用 Provider，可以支持显式配置的优先级。

但优先级不得覆盖：

- 安全状态。
- 版本不兼容。
- 不满足适用条件。
- 缺少授权。
- Provider 被暂停。

### 11.6 多 Provider 策略

可以支持：

- SINGLE_PROVIDER。
- EXPLICIT_PROVIDER。
- ALL_MATCHING_PROVIDERS。
- ORDERED_CHAIN。
- FALLBACK_PROVIDER。

不同 Capability Type 应选择合适的执行策略。

### 11.7 Fallback

Fallback 只能用于已经批准的替代 Provider。

不能在主 Provider 失败后自动使用语义不同的指标或测量方法。

### 11.8 Provider Resolution Record

每次执行必须保存实际选中的 Provider ID 和 Version。

后续必须能够确定当时为什么选择该 Provider。

---

## 12. Extension Execution Contract

### 12.1 基本要求

所有可执行扩展都必须遵循统一的生命周期和执行契约。

### 12.2 基础接口

建议定义：

```typescript
interface Extension {
  readonly manifest: ExtensionManifest;

  initialize(context: ExtensionContext): Promise<void>;

  register(registry: CapabilityRegistry): Promise<void>;

  activate(): Promise<void>;

  deactivate(): Promise<void>;

  dispose(): Promise<void>;
}
```

### 12.3 Capability Provider

建议建立统一基础接口：

```typescript
interface CapabilityProvider<TInput, TOutput> {
  readonly providerId: string;

  readonly capabilityId: string;

  readonly version: string;

  readonly contractVersion: string;

  validateInput(input: TInput): ValidationResult;

  execute(input: TInput, context: CapabilityExecutionContext): Promise<TOutput>;
}
```

实际领域 Provider 必须进一步定义自己的输入、输出和语义。

### 12.4 类型化 Provider

建议分别定义：

- MetricProvider。
- MeasurementProvider。
- RuleProvider。
- DiagnosticProvider。
- EvidenceProvider。
- ReportProvider。
- TaskProvider。
- ResearchProvider。
- IntegrationProvider。

不应让所有 Provider 使用一个包含大量可选方法的巨大接口。

### 12.5 输入验证

Provider 执行前必须验证输入。

外部输入必须根据正式 Schema 或 Runtime Validator 验证。

不能把 TypeScript 静态类型作为外部数据可信的唯一依据。

### 12.6 输出验证

Provider 输出必须符合对应 Capability Contract。

特别是：

- MeasurementResult。
- RuleResult。
- DiagnosticSignal。
- Evidence Reference。
- Report Data。
- Task Result。

### 12.7 执行结果

建议统一包装执行元数据：

```typescript
interface CapabilityExecutionResult<T> {
  executionId: string;

  providerId: string;

  providerVersion: string;

  contractVersion: string;

  status: 'SUCCEEDED' | 'PARTIAL' | 'FAILED' | 'CANCELLED' | 'TIMED_OUT';

  output?: T;

  error?: ExtensionExecutionError;

  evidenceReferences: string[];

  startedAt: string;

  completedAt?: string;
}
```

### 12.8 取消信号

支持取消的 Provider 必须接收执行取消信号。

取消不能被错误地解释为测量成功。

### 12.9 幂等性

对于相同输入重复执行可能造成重复结果的 Provider，必须提供明确的幂等策略。

可以通过：

- Execution ID。
- Idempotency Key。
- Input Fingerprint。
- Result Identity。

实现幂等治理。

### 12.10 输出不可变性

扩展输出正式进入 Evaluation Context 后，应视为不可变的测量或执行结果。

后续转换必须生成新的派生结果并保留来源关系。

---

## 13. Extension Context 上下文模型

### 13.1 设计目标

Extension Context 为 Provider 提供完成业务所需的受控能力。

它不是整个 UXQ Runtime 的内部对象引用。

### 13.2 基本组成

```typescript
interface ExtensionContext {
  extensionId: string;

  extensionVersion: string;

  evaluationId: string;

  executionId: string;

  logger: ExtensionLogger;

  clock: ClockPort;

  evidence: EvidencePort;

  configuration: ConfigurationPort;

  cancellation: CancellationPort;

  permissions: PermissionContext;
}
```

### 13.3 最小权限

每个 Extension Context 只提供必要能力。

例如：

只执行纯计算的 Rule Provider 不需要获得 Browser、Network 或 File System 权限。

### 13.4 Logger

日志必须包含必要上下文：

- Extension ID。
- Provider ID。
- Evaluation ID。
- Execution ID。

日志不应默认包含全部原始页面内容或敏感用户数据。

### 13.5 Clock

对于要求可复现的测量，应通过可控时间接口获取时间信息。

不能在所有场景下无约束地直接使用全局系统时间。

### 13.6 Evidence Port

扩展通过 Evidence Port 产生或引用 Evidence。

不能绕过 Evidence Registry 直接修改证据元数据。

### 13.7 Configuration Port

扩展配置必须经过 Schema 验证。

不能读取宿主应用所有环境变量和配置文件。

### 13.8 Cancellation Port

运行时间较长的 Provider 必须能够感知取消。

### 13.9 禁止全局 Runtime 泄漏

Extension Context 不得暴露：

- 完整 Execution 内部对象。
- 所有 Package 的服务实例。
- 未授权浏览器实例。
- 全局文件系统对象。
- 任意网络访问能力。
- 应用私有状态。

---

## 14. Capability Contract 与领域边界

### 14.1 Contract Source of Truth

每类 Capability 必须有唯一权威契约定义。

契约应由所属领域 Package 或正式 Contracts 管理。

### 14.2 Measurement Contract

Measurement Provider 必须输出符合既有测量模型的数据。

必须包含：

- Metric Identity。
- Measurement Protocol Version。
- Measurement Context。
- Measurement Status。
- Raw Value。
- Unit。
- Evidence References。

### 14.3 Metric Contract

Metric Provider 提供的指标必须经过 Metric Catalog 注册。

必须明确：

- Construct。
- Observable Variable。
- Operational Definition。
- Measurement Role。
- Applicability。
- Validity。
- Limitations。
- Metric Version。

### 14.4 Rule Contract

Rule Provider 必须提供：

- Rule ID。
- Rule Version。
- Applicability。
- Input Requirements。
- Evaluation Logic。
- RuleResult。
- Evidence Requirements。

### 14.5 Diagnostic Contract

Diagnostic Provider 必须输出：

- Diagnostic Signal。
- Evidence References。
- Confidence Information。
- Possible Causes。
- Verification Guidance。

不允许直接将推测性原因写成已确认根因。

### 14.6 Evidence Contract

Evidence Provider 必须遵循：

- Provenance。
- Integrity。
- Validation。
- Artifact Versioning。
- Data Classification。
- Retention Policy。

### 14.7 Reporting Contract

Report Provider 必须明确：

- 数据输入。
- 渲染格式。
- 资源要求。
- 访问范围。
- 输出文件类型。
- 报告版本。

### 14.8 Contract 不允许隐式变化

Provider 不得在相同 Contract Version 下静默改变输出含义。

语义变更必须通过版本升级和兼容性审查。

---

## 15. Extension Permissions 权限模型

### 15.1 基本原则

扩展权限采用显式声明、最小授权和运行时检查。

### 15.2 权限分类

建议定义以下权限类别：

| 权限                  | 说明                     |
| --------------------- | ------------------------ |
| `evaluation.read`     | 读取授权范围内的评价数据 |
| `measurement.execute` | 执行测量                 |
| `browser.observe`     | 观察浏览器页面状态       |
| `browser.interact`    | 执行浏览器交互           |
| `browser.network`     | 执行经过授权的网络操作   |
| `evidence.create`     | 创建证据                 |
| `evidence.read`       | 读取证据                 |
| `evidence.transform`  | 生成派生证据             |
| `report.create`       | 创建报告                 |
| `filesystem.read`     | 读取授权范围内的文件     |
| `filesystem.write`    | 写入授权范围内的文件     |
| `network.outbound`    | 访问被批准的网络目标     |
| `secret.access`       | 访问被明确授权的密钥引用 |
| `configuration.read`  | 读取授权的扩展配置       |

该权限表是初始权限目录。

增加权限类别必须经过安全审查。

### 15.3 权限与 Capability 分离

拥有某个 Capability 不代表自动拥有所有权限。

例如：

Accessibility Rule Provider 可能只需要读取无障碍测量结果，不需要 `browser.interact`。

### 15.4 作用域授权

权限应尽可能受到以下条件限制：

- Extension ID。
- Evaluation ID。
- Resource Scope。
- Origin。
- File Path Scope。
- Network Target。
- Capability ID。

### 15.5 禁止默认授权

下列高风险权限默认关闭：

- 任意文件系统写入。
- 任意网络访问。
- 浏览器副作用交互。
- 未受限的密钥读取。
- 任意子进程启动。

### 15.6 动态授权

执行期间新增权限请求必须通过明确的授权机制。

不能由扩展自行将权限加入自己的 Context。

### 15.7 权限审计

必须记录：

- Permission。
- Extension。
- Authorization Scope。
- Approval Source。
- Granted Time。
- Revoked Time。
- Execution Reference。

### 15.8 权限撤销

被撤销的权限不能继续被后续执行使用。

正在运行的任务应根据权限风险和取消策略进行安全终止或降级。

---

## 16. Extension Isolation 扩展隔离

### 16.1 信任等级

扩展应根据来源、审查和运行方式分为：

- TRUSTED_BUILTIN。
- TRUSTED_INTERNAL。
- APPROVED_THIRD_PARTY。
- UNVERIFIED_LOCAL。
- BLOCKED。

信任等级用于治理，不代表扩展代码的安全性已经得到绝对证明。

### 16.2 Built-in Extension

内置扩展随产品发布。

它们仍应满足：

- Contract Validation。
- Manifest Validation。
- Permission Policy。
- Runtime Error Handling。
- Audit。

不能因为是内置扩展就获得无限制权限。

### 16.3 Trusted Internal Extension

企业内部扩展可以根据组织治理策略使用。

仍然需要身份、版本、权限和兼容性控制。

### 16.4 Approved Third-Party Extension

第三方扩展必须经过审查或明确的用户授权。

在批准之前不得自动执行。

### 16.5 Unverified Local Extension

本地未验证扩展默认不得获得高风险权限。

可以允许在明确的开发调试模式下使用受限制的能力。

### 16.6 进程内隔离限制

JavaScript 进程内 Extension 并不因为具有独立对象或接口，就成为安全沙箱。

在同一 Node.js 进程中执行的任意第三方代码可能访问进程级资源。

因此：

- 内置可信代码可以使用进程内扩展模式。
- 企业受信任代码可以在受控条件下使用进程内模式。
- 不可信第三方代码不应被视为已安全隔离。

### 16.7 不可信扩展隔离

对于不可信扩展，应考虑：

- 独立 Worker 或进程。
- 最小化 IPC Contract。
- 有限输入和输出。
- 超时。
- 资源限制。
- 文件系统隔离。
- 网络访问控制。
- 进程退出监控。

Worker Isolation 不等同于完整安全沙箱。

如果需要处理真正不可信代码，应采用经过审查的操作系统级容器、权限隔离或其他专用沙箱机制。

### 16.8 隔离策略选择

| 扩展类型             | 建议执行方式       |
| -------------------- | ------------------ |
| 内置纯计算 Provider  | 进程内             |
| 内置浏览器 Adapter   | 通过受控 Adapter   |
| 受信任企业 Extension | 进程内或独立进程   |
| 第三方可信 Extension | 优先独立进程       |
| 未验证本地 Extension | 禁止默认自动执行   |
| 不可信外部代码       | 受控沙箱或拒绝执行 |

### 16.9 故障隔离

一个 Extension 失败，不应自动使其他无关 Extension 失效。

### 16.10 执行资源控制

应设置：

- Execution Timeout。
- Memory Limit（适用运行环境）。
- Concurrency Limit。
- Request Size Limit。
- Output Size Limit。
- Retry Policy。

重试必须考虑 Provider 是否具有副作用。

---

## 17. Extension Security 安全治理

### 17.1 基本要求

扩展是新的攻击面。

必须将安全审查纳入 Extension Lifecycle，而不是仅在出现安全问题后补救。

### 17.2 供应链安全

扩展来源应记录：

- Publisher。
- Repository。
- Package Source。
- Release Version。
- Dependency Tree。
- Integrity Hash。
- Signature（适用时）。
- Build Provenance（适用时）。

### 17.3 依赖治理

第三方扩展不得无限制携带未审查的依赖。

需要执行：

- 依赖清单检查。
- 已知漏洞检查。
- License 检查。
- 依赖版本审查。
- 恶意代码风险审查。

### 17.4 网络安全

扩展发起网络请求必须遵循 UXQ-IMP-01-05。

包括：

- 协议限制。
- Origin Policy。
- DNS 和连接目标检查。
- 私有网络授权。
- 重定向控制。
- 副作用请求限制。
- 网络访问审计。

不能因为请求由 Extension 发起，就绕过浏览器安全策略或 Egress Policy。

### 17.5 文件系统安全

扩展文件访问必须限制范围。

必须防止：

- 路径穿越。
- 符号链接逃逸。
- 未授权文件读取。
- 未授权覆盖。
- 临时文件泄漏。
- 敏感信息写入日志。

### 17.6 密钥管理

密钥不应写入 Manifest 或普通 Extension Configuration。

必须通过受控 Secret Reference 获取，并验证权限。

### 17.7 提示词注入与不可信数据

Extension 可能读取网页文本、用户输入、外部文档和第三方数据。

这些内容属于不可信数据。

不得将网页内容或外部文件内容当作 Extension Runtime 的控制指令。

### 17.8 Evidence 安全

扩展生成的 Evidence 必须标记真实来源。

不能将扩展生成的合成数据伪装成真实用户观测。

### 17.9 权限越权

所有高风险操作必须在执行边界验证权限。

不能仅在 Manifest Validation 阶段检查一次。

### 17.10 安全审计

需要记录：

- Extension Load。
- Permission Grant。
- Capability Registration。
- Execution Start。
- Execution Completion。
- Execution Failure。
- Network Access。
- File Access（适用时）。
- Extension Suspension。
- Extension Removal。

---

## 18. Extension Compatibility 兼容性治理

### 18.1 兼容性层次

必须区分：

- Extension API Compatibility。
- Capability Contract Compatibility。
- Package Dependency Compatibility。
- Runtime Compatibility。
- Data Schema Compatibility。
- Permission Compatibility。

### 18.2 Extension API Version

表示扩展与宿主 Runtime 的基础交互契约版本。

### 18.3 Capability Contract Version

表示具体 Capability 输入和输出契约的版本。

一个 Extension API 版本可以支持多类不同的 Capability Contract。

### 18.4 Semantic Versioning

建议遵循：

- MAJOR：破坏兼容性。
- MINOR：增加向后兼容能力。
- PATCH：向后兼容修复。

对于无法证明兼容的变化，应按破坏性变化处理。

### 18.5 兼容性声明

Manifest 应声明支持的 Extension API Version 范围。

不允许只声明“兼容 UXQ”，却没有明确的 API 版本范围。

### 18.6 Runtime Compatibility

必须检查：

- Node.js Version。
- Operating System。
- CPU Architecture（适用时）。
- Browser Requirement。
- Required Native Dependencies。
- Required Permissions。

### 18.7 升级兼容

Extension 升级前必须执行：

- Manifest Validation。
- Dependency Validation。
- Contract Compatibility。
- Permission Review。
- Migration Check。
- Regression Tests。

### 18.8 降级策略

扩展升级失败时，应支持恢复到先前已批准的版本。

恢复过程不得删除历史评价结果。

### 18.9 API 废弃

公共扩展 API 的废弃必须具有：

- Deprecated Version。
- Replacement API。
- Migration Guide。
- Removal Target。
- Compatibility Notice。

---

## 19. Extension Dependency 与组合治理

### 19.1 扩展依赖

Extension 可以声明对其他 Extension 或 Capability 的依赖。

必须明确：

- Dependency ID。
- Version Range。
- Required / Optional。
- Required Capability。
- Failure Policy。

### 19.2 依赖方向

Extension 不能利用依赖声明形成循环运行依赖。

扩展依赖关系必须能够形成有向无环图，或由明确的组合策略管理其依赖顺序。

### 19.3 必需依赖

必需扩展缺失时，不得静默继续执行不完整能力。

应返回明确的 Capability Unavailable。

### 19.4 可选依赖

可选依赖缺失时，可以在声明的降级条件下继续运行。

必须记录降级状态。

### 19.5 Provider Chain

多个 Provider 可以组成顺序处理链。

例如：

```text
Measurement Provider
      |
      v
Normalization Provider
      |
      v
Validation Provider
      |
      v
Evidence Enrichment Provider
```

Provider Chain 必须明确：

- 执行顺序。
- 输入输出契约。
- 失败处理。
- 重试策略。
- 中间数据保存。
- 完成条件。

### 19.6 禁止隐式链式调用

Provider 不得通过全局 Registry 在执行期间任意调用未声明依赖的其他 Provider。

所有跨 Provider 调用必须经过 Runtime 或已定义的 Capability Composition。

### 19.7 组合责任

组合策略属于 Extension Runtime 或 Execution Composition Root。

不应由 Provider 自己维护一个全局扩展管理器。

---

## 20. Extension Conflict Resolution 扩展冲突治理

### 20.1 冲突类型

至少识别：

- Duplicate Capability。
- Duplicate Metric ID。
- Duplicate Rule ID。
- Duplicate Provider ID。
- Incompatible Contract。
- Conflicting Metric Definition。
- Conflicting Rule Definition。
- Conflicting Permission。
- Conflicting Extension Dependency。

### 20.2 重复注册

同一个 Provider ID 在同一 Registry Scope 中不得重复注册。

### 20.3 多 Provider

多个 Provider 可以提供同一 Capability，但必须有明确的 Resolution Policy。

### 20.4 Metric 冲突

多个 Extension 不得以相同 Metric ID 注册不同语义的指标。

如果是同一指标的不同实现，必须明确它们是否：

- 具有相同操作性定义。
- 产生可比较结果。
- 具有相同 Measurement Contract。
- 需要单独的 Provider Identity。

### 20.5 Rule 冲突

相同 Rule ID 不得被两个不同定义静默覆盖。

### 20.6 优先级策略

优先级必须明确、可配置并可审计。

不应根据 Package 加载顺序自动决定覆盖关系。

### 20.7 冲突结果

Resolver 应输出：

- Conflict Type。
- Conflicting Providers。
- Selected Provider（如有）。
- Resolution Rule。
- Rejected Providers。
- Resolution Reason。

### 20.8 默认安全原则

无法解决的关键冲突应阻止相关 Capability 注册或执行。

不能随机选择一个 Provider 继续运行。

---

## 21. Extension Configuration 配置治理

### 21.1 配置类型

扩展可以提供：

- 安装级配置。
- Extension 级配置。
- Provider 级配置。
- Evaluation Profile 配置。
- Evaluation Run 参数。

### 21.2 配置分层

建议：

```text
Platform Configuration
        |
        v
Extension Configuration
        |
        v
Provider Configuration
        |
        v
Evaluation Configuration
        |
        v
Execution Parameters
```

### 21.3 Schema

每个 Extension Configuration 必须声明配置 Schema。

### 21.4 默认值

默认值必须显式定义。

不能依赖未声明的宿主全局默认值。

### 21.5 配置覆盖

配置覆盖规则必须确定。

推荐：

- 高层级仅覆盖允许覆盖的低层级字段。
- 不允许覆盖受保护的安全策略。
- 不允许扩展修改系统 Hard Gate。
- 不允许修改受治理的 ScoringPolicy。
- 不允许静默修改 Metric Definition。

### 21.6 配置版本

结构性配置变更应有 Schema Version。

不兼容配置必须提供迁移策略。

### 21.7 敏感配置

密钥、令牌和敏感连接凭证必须与普通配置分离。

### 21.8 Evaluation Snapshot

评价快照必须保留当次实际使用的有效扩展配置版本。

---

## 22. Extension Testing 扩展测试规范

### 22.1 测试层次

扩展至少需要：

- Manifest Test。
- Contract Test。
- Unit Test。
- Lifecycle Test。
- Permission Test。
- Compatibility Test。
- Security Test。
- Integration Test。
- Regression Test。

### 22.2 Manifest Test

必须验证：

- Extension Identity。
- Version。
- API Version。
- Capability Declaration。
- Dependency Declaration。
- Permissions。
- Runtime Requirements。

### 22.3 Contract Test

验证 Provider 的输入、输出和语义符合 Capability Contract。

### 22.4 Lifecycle Test

验证：

- 初始化。
- 注册。
- 激活。
- 暂停。
- 禁用。
- Dispose。
- 异常恢复。

### 22.5 Permission Test

验证扩展不能使用未授权能力。

### 22.6 Compatibility Test

验证新版本 Provider 与受支持 Contract Version 的兼容性。

### 22.7 Isolation Test

验证：

- 超时能够终止任务。
- 扩展故障不会无条件影响其他扩展。
- 资源限制能够生效。
- 取消信号可以传递。
- 执行结果不会绕过校验。

### 22.8 Security Test

至少覆盖：

- 非法 Manifest。
- 恶意输入。
- 路径穿越。
- 未授权网络。
- 权限提升。
- 过大输出。
- 无限执行。
- 恶意依赖。
- 不可信内容注入。
- 敏感信息泄漏。

### 22.9 Golden Extension Tests

建议建立标准 Extension 测试集合：

- Valid Extension。
- Invalid Manifest。
- Incompatible Extension。
- Duplicate Provider。
- Missing Dependency。
- Unauthorized Extension。
- Timeout Extension。
- Failing Extension。
- Malformed Output Extension。

### 22.10 测试准入

不满足必要 Contract 和 Security Tests 的扩展不能进入正式 Approved 状态。

---

## 23. 第三方扩展准入

### 23.1 第三方扩展定义

第三方扩展是由 UXQ 核心团队之外的发布者构建、发布或维护的扩展。

### 23.2 最低准入条件

必须提供：

- Extension Manifest。
- Publisher Identity。
- Source Repository（适用时）。
- License。
- Dependency Manifest。
- Capability Contract 声明。
- Permission Declaration。
- Compatibility Statement。
- Test Results。
- Security Disclosure。
- Versioning Policy。

### 23.3 发布者身份

必须明确扩展发布者身份。

不能将未经验证的第三方代码标记为官方内置能力。

### 23.4 审核范围

根据扩展风险审查：

- 代码来源。
- 功能范围。
- 权限范围。
- 数据访问。
- 网络访问。
- 依赖安全。
- 资源消耗。
- 兼容性。
- 测试质量。

### 23.5 审批结果

建议状态：

- SUBMITTED。
- UNDER_REVIEW。
- APPROVED。
- APPROVED_WITH_LIMITATIONS。
- REJECTED。
- SUSPENDED。
- REVOKED。

### 23.6 限制性批准

部分 Extension 可以仅在：

- 指定产品。
- 指定 Evaluation Profile。
- 指定权限范围。
- 指定运行环境。

下获得批准。

### 23.7 扩展来源可信度

Registry 中存在某个扩展，不自动证明其安全。

下载完成也不等于能够执行。

### 23.8 紧急撤销

发现严重安全问题时，应能够：

- 停止新执行。
- 暂停 Extension。
- 撤销权限。
- 标记有风险的版本。
- 触发相关历史评价影响审查。

---

## 24. Extension Lifecycle 与评价历史集成

### 24.1 扩展快照

每次 Evaluation 必须记录实际参与执行的 Extension 集合。

### 24.2 必需信息

至少包括：

- Extension ID。
- Extension Version。
- Provider ID。
- Provider Version。
- Capability Contract Version。
- Configuration Version。
- Permission Profile。
- Execution Status。

### 24.3 Evaluation Snapshot

Extension 依赖必须进入 Evaluation Snapshot。

这使历史评价能够回答：

当时具体使用了哪个扩展实现？

### 24.4 扩展升级后的历史兼容

升级 Extension 不应自动重新解释历史 Measurement Result。

需要重新评价或重新计算时，应产生新的结果和清晰的版本映射。

### 24.5 Extension 变化与 Regression

当扩展版本变化时，必须检查：

- Measurement Method 是否变化。
- Metric Definition 是否变化。
- Rule Definition 是否变化。
- Evidence Collection 是否变化。
- 输出是否兼容。
- Scoring 输入是否发生变化。

这一变化必须进入 UXQ-IMP-02-06 的兼容性评估。

### 24.6 Finding 追溯

由扩展产生的 Finding 必须保留 Provider 信息和 Evidence Provenance。

扩展被卸载后，历史 Finding 仍须可以查询和解释。

### 24.7 禁用与卸载

禁用和卸载只能影响未来扩展执行。

不得自动删除其生成的历史证据和评价记录。

---

## 25. Extension SDK 与 Developer Experience

### 25.1 SDK 目标

未来应为扩展开发者提供稳定的 UXQ Extension SDK。

### 25.2 SDK 职责

SDK 可以提供：

- Manifest Types。
- Capability Interfaces。
- Extension Lifecycle Types。
- Extension Context。
- Permission Declaration。
- Runtime Validators。
- Test Helpers。
- Mock Providers。
- Compatibility Utilities。

### 25.3 SDK 不应承担

SDK 不应该包含：

- 整个 Execution Runtime。
- 所有领域 Package 的内部实现。
- 不必要的宿主应用依赖。
- 直接访问系统资源的无限制封装。

### 25.4 SDK 与 Runtime 分离

Developer SDK 与 Extension Runtime 应具有不同职责。

SDK 用于构建扩展。

Runtime 用于加载、验证和执行扩展。

### 25.5 开发模板

可以提供 Extension Template：

```text
uxq-extension-example/
├── src/
│   ├── index.ts
│   ├── manifest.ts
│   └── providers/
├── schemas/
├── tests/
├── package.json
├── tsconfig.json
├── uxq.extension.json
└── README.md
```

### 25.6 开发工具

建议提供：

- Manifest Validation CLI。
- Contract Test CLI。
- Extension Package Validation。
- Extension Compatibility Check。
- Extension Dependency Report。

### 25.7 开发文档

每个扩展类别必须有：

- Capability Contract 文档。
- 输入输出示例。
- 生命周期说明。
- 权限说明。
- 错误处理规则。
- 测试模板。
- 发布指南。

### 25.8 SDK 兼容性

SDK 必须声明其支持的 Extension API Version。

升级 SDK 不能静默改变扩展运行语义。

---

## 26. 推荐 Package 演进规划

### 26.1 当前架构原则

UXQ-IMP-03-01 已经确定：

- Domain Packages 定义领域职责。
- Adapter 实现基础设施接口。
- Execution 作为组合根。
- Application 提供用户入口。

Extension Framework 必须建立在这些边界上。

### 26.2 建议的未来扩展模块

可以考虑引入以下独立模块：

| 候选包                     | 职责                                 |
| -------------------------- | ------------------------------------ |
| `@uxq/extension-contracts` | Extension API 和 Capability Contract |
| `@uxq/extension-sdk`       | 扩展开发 SDK                         |
| `@uxq/extension-runtime`   | 生命周期和执行                       |
| `@uxq/extension-registry`  | Capability Registry                  |
| `@uxq/extension-security`  | 权限与安全策略                       |
| `@uxq/extension-testing`   | 扩展测试工具                         |

上述为目标架构候选，不表示现有仓库已存在这些 Package。

### 26.3 不应一次性拆成六个 Package

第一阶段应优先验证职责边界。

若早期实现规模较小，可以在一个受控模块内通过内部目录划分职责。

只有当依赖、发布或维护边界真实形成时再独立拆包。

### 26.4 建议最小可用结构

早期可以采用：

```text
packages/
├── extension-contracts/
├── extension-runtime/
└── extension-testing/
```

其中：

- Registry 可以先属于 Runtime 的内部模块。
- Permission Manager 可以先属于 Runtime 的内部模块。
- SDK 可以先建立在 Extension Contracts 和 Testing 之上。

后续再依据真实规模决定是否独立拆分。

### 26.5 Extension 不应直接扩展 Core

不建议将 Extension Loader、Plugin Registry 和第三方代码加载能力放入 `@uxq/core`。

这些属于扩展基础设施，不属于基础领域核心。

---

## 27. 实施分阶段计划

### Phase 1：Capability Contract 建立

交付：

- Capability Type Catalog。
- Provider Interfaces。
- Extension API Version。
- Manifest Schema。
- Contract Validation。
- Provider Identity。

完成标准：

能够定义和验证一个标准 Capability Provider。

### Phase 2：Registry 与生命周期

交付：

- Capability Registry。
- Extension Discovery。
- Extension Registration。
- Capability Resolution。
- Extension Lifecycle。
- Duplicate Conflict Detection。

完成标准：

内置 Provider 可以被确定性发现、注册和查询。

### Phase 3：Provider Execution

交付：

- Extension Context。
- Capability Execution Contract。
- Input Validation。
- Output Validation。
- Cancellation。
- Timeout。
- Idempotency。
- Execution Audit。

完成标准：

扩展能够通过正式契约执行，并且结果可追溯。

### Phase 4：权限与隔离

交付：

- Extension Trust Level。
- Permission Registry。
- Permission Policy。
- Runtime Permission Check。
- Process Isolation（适用时）。
- Resource Limit。
- Security Audit。

完成标准：

扩展无法通过普通 Provider 接口获得超出授权的能力。

### Phase 5：第三方扩展

交付：

- Extension SDK。
- Developer Template。
- Manifest Validation CLI。
- Compatibility Validation。
- Third-party Approval。
- Extension Distribution Policy。

完成标准：

外部开发者能够基于稳定 API 构建、验证并提交扩展。

### Phase 6：扩展治理产品化

交付：

- Extension Management。
- Capability Browser。
- Extension Inspection。
- Extension Configuration UI。
- Version Management。
- Audit Report。
- Extension Health Monitor。

完成标准：

UXQ 能够对扩展全生命周期进行可视化管理。

---

## 28. 实施优先级

### P0：架构基础

1. Capability Type Catalog。
2. Capability Contract。
3. Extension Manifest。
4. Provider Identity。
5. Capability Registry。
6. Execution Context。
7. Provider Contract Tests。

### P1：执行治理

1. Lifecycle Management。
2. Capability Resolution。
3. Permission Policy。
4. Timeout。
5. Cancellation。
6. Error Isolation。
7. Execution Audit。

### P2：安全与兼容性

1. Extension Trust Level。
2. Process Isolation。
3. Dependency Audit。
4. Contract Compatibility。
5. Version Management。
6. Extension Revocation。

### P3：外部生态

1. Extension SDK。
2. Developer CLI。
3. Third-Party Extension。
4. Extension Distribution。
5. Extension Management UI。
6. Capability Discovery UI。

### 28.1 实施边界

首期不建议直接实现公开扩展市场。

应首先通过内置扩展证明：

- Contract 设计合理。
- Provider 生命周期稳定。
- Registry 能够确定性解析。
- 权限机制可用。
- 输出可以追溯。
- 扩展故障能够隔离。

内置扩展机制稳定后再开放第三方扩展。

---

## 29. 最终验收标准

| 编号   | 验收项                | 验收要求                             |
| ------ | --------------------- | ------------------------------------ |
| EXT-01 | Capability Model      | 能力定义具有稳定身份                 |
| EXT-02 | Capability Catalog    | 能力类型统一管理                     |
| EXT-03 | Provider Contract     | Provider 具有正式输入输出契约        |
| EXT-04 | Extension Manifest    | Manifest Schema 完整                 |
| EXT-05 | Extension Discovery   | 扩展发现过程受控                     |
| EXT-06 | Lifecycle             | 生命周期状态明确且可审计             |
| EXT-07 | Capability Registry   | Provider 注册和查询确定性            |
| EXT-08 | Capability Resolution | 多 Provider 解析具有明确规则         |
| EXT-09 | Execution Contract    | 扩展执行遵循统一契约                 |
| EXT-10 | Extension Context     | 扩展只能访问受控上下文               |
| EXT-11 | Input Validation      | 输入经过运行时校验                   |
| EXT-12 | Output Validation     | 输出符合对应领域契约                 |
| EXT-13 | Permissions           | 权限声明、审批和执行检查完整         |
| EXT-14 | Isolation             | 扩展故障和资源消耗受到控制           |
| EXT-15 | Security              | 文件、网络、密钥和依赖风险得到治理   |
| EXT-16 | Compatibility         | API 和 Capability Contract 版本兼容  |
| EXT-17 | Conflict Resolution   | 重复能力和冲突能够识别               |
| EXT-18 | Configuration         | 扩展配置有 Schema 和版本             |
| EXT-19 | Dependency Governance | 扩展依赖关系可审查                   |
| EXT-20 | Evidence Provenance   | 扩展输出可以追溯来源                 |
| EXT-21 | Evaluation Snapshot   | 评价记录扩展版本和实际 Provider      |
| EXT-22 | Third-party Approval  | 第三方扩展具有准入机制               |
| EXT-23 | SDK                   | 扩展开发具有稳定 SDK                 |
| EXT-24 | Testing               | 扩展具有完整的契约、安全和兼容性测试 |
| EXT-25 | Audit                 | 扩展关键活动可以审计                 |

验收必须通过实际 Provider、测试扩展、权限测试、生命周期测试和 Evaluation 集成测试完成。

仅定义 Manifest 和 Provider Interface 不代表扩展体系已经完成。

---

## 30. 最终规范要求

UXQ Extension Framework 必须遵循：

1. Extension 必须通过正式 Capability Contract 接入。
2. Package、Extension、Capability 和 Provider 必须区分。
3. 扩展不得任意修改核心领域不变量。
4. 每个 Capability 必须拥有稳定身份。
5. 每个 Provider 必须声明其 Capability 和版本。
6. Extension Manifest 必须在代码执行前验证。
7. 扩展发现不得自动等同于代码执行。
8. Registry 必须管理 Provider 身份、状态和能力。
9. Capability Resolution 必须确定性。
10. 多 Provider 之间不能依赖隐式覆盖规则。
11. Extension Lifecycle 必须完整治理。
12. 扩展执行必须经过统一 Runtime。
13. Extension Context 必须遵循最小权限原则。
14. 输入和输出必须进行运行时校验。
15. Measurement Provider 必须遵循测量契约。
16. Metric Provider 不得绕过 Metric Catalog。
17. Rule Provider 不得绕过 Finding 生命周期。
18. Diagnostic Provider 不得将假设伪装为已确认根因。
19. Evidence Provider 不得覆盖原始证据。
20. Browser 权限必须遵循网络和浏览器安全策略。
21. 进程内执行不应被误认为安全沙箱。
22. 不可信第三方扩展必须使用适当隔离或拒绝执行。
23. Extension API 和 Capability Contract 必须独立版本化。
24. 扩展依赖必须能够验证和审计。
25. Capability 冲突必须显式处理。
26. 扩展配置必须符合 Schema。
27. 扩展版本必须进入 Evaluation Snapshot。
28. 扩展卸载不得删除历史 Evidence 和 Evaluation Result。
29. 第三方扩展必须具有明确的准入和撤销机制。
30. 扩展开发必须有稳定 SDK 和测试工具。
31. 扩展能力不得绕过 ScoringPolicy、Hard Gate 和 Calibration 治理。
32. 扩展框架自身必须接受安全和架构测试。

### 最终目标

建立一套具有标准能力契约、Provider 注册机制、可控运行时、权限隔离和版本治理能力的 UXQ Extension Framework。

使 UXQ 能够科学回答：

- 新的 UX 评价能力应该如何加入？
- 新 Metric 应该由哪个 Provider 提供？
- 新 Measurement Method 如何接入？
- 新 Rule 和 Diagnostic 如何注册？
- 多个 Provider 如何进行选择和组合？
- 第三方扩展如何声明自己的能力？
- 如何防止扩展绕过核心领域规则？
- 如何控制扩展执行权限？
- 如何隔离扩展运行故障？
- 如何验证扩展输出的正确性？
- 如何管理扩展升级与兼容性？
- 如何追溯某次评价使用了哪个扩展版本？
- 如何在不修改核心执行引擎的情况下增加新的评价能力？

**最终目标：让 UXQ 从一个依赖固定内置功能的 UX 评价工具，演进为具有标准化能力注册、受控扩展执行和开放生态治理机制的可扩展 UX 质量评价平台，同时保持领域模型、测量可信度、证据完整性、评分正确性和执行安全性。**

---

**文档结束**
