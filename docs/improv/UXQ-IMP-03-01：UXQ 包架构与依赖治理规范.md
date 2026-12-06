# UXQ-IMP-03-01：UXQ 包架构与依赖治理规范

**文档编号**：UXQ-IMP-03-01  
**文档名称**：UXQ 包架构与依赖治理规范  
**英文名称**：UXQ Package Architecture and Dependency Governance Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：软件架构规范 / Monorepo 治理规范 / 模块边界规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-06：CI/CD 质量门禁与测试治理规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 采用 pnpm Monorepo 组织多个领域包、执行引擎、应用和外部集成。

随着 UXQ 能力持续扩展，仓库已经涉及：

- 核心标识符和基础工具。
- 领域契约。
- 测量与指标。
- 评分。
- 规则引擎。
- 证据管理。
- 诊断与 Finding。
- 回归分析。
- 报告生成。
- 任务定义与执行。
- 浏览器自动化。
- 可访问性分析。
- 认知负荷测量。
- 用户研究。
- 色彩、几何和设计令牌分析。
- CLI。
- Inspector。
- Playground。
- 外部组件库集成。
- Agent Skill。

这些能力分布在不同 package 和 application 中。

Monorepo 能够降低跨包开发成本，但也可能引入以下问题：

1. 包职责重叠。
2. 包边界不清晰。
3. 领域包直接依赖基础设施实现。
4. 执行引擎承担过多业务职责。
5. 应用层逻辑下沉到公共包。
6. 公共契约与实现模型混合。
7. 包之间产生循环依赖。
8. 大量包通过共享类型形成隐性耦合。
9. Package Export 暴露内部实现。
10. 单个包的小修改导致大量下游包重新构建。
11. 包发布边界与代码目录边界不一致。
12. 架构约束只写在文档中，没有自动化验证。

因此，UXQ 需要建立长期稳定的包架构和依赖治理机制。

### 1.2 规范目标

本规范统一定义：

1. Monorepo 顶层目录职责。
2. Package 边界。
3. Domain Package 分类。
4. Application 与 Library 的职责分离。
5. Ports and Adapters 架构边界。
6. 允许的依赖方向。
7. 禁止的依赖关系。
8. Package Public API。
9. Package Manifest 规范。
10. Schema 与 Contracts 治理。
11. Dependency Graph。
12. Circular Dependency Prevention。
13. Cross-Package Integration。
14. Package Build 与 Test 边界。
15. 架构自动化测试。
16. Package 生命周期与演进。

### 1.3 核心目标

建立一个具有以下特征的 UXQ Package Architecture：

- 领域边界清晰。
- 依赖方向稳定。
- 核心能力可独立测试。
- 基础设施可以替换。
- 应用可以灵活组合。
- 外部集成不会污染核心。
- 公共契约稳定。
- 包依赖能够自动检查。
- 模块可以独立演进。
- 后续产品化和发布具有明确边界。

### 1.4 设计定位

UXQ 的 Package Architecture 不应只是把目录拆分成多个 npm package。

它应当体现产品的领域架构和技术架构。

**Package 是架构边界的工程表达，不是文件数量或目录数量的组织方式。**

---

## 2. 当前仓库结构与架构核验边界

### 2.1 当前目录结构

基于当前公开仓库结构，UXQ 使用以下顶层目录：

```text
regalpine-uxq/
├── .github/
├── apps/
├── artifacts/
├── docs/
├── integrations/
├── packages/
├── schemas/
├── scripts/
├── skills/
├── tests/
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.json
├── playwright.config.ts
├── vitest.config.ts
└── pnpm-lock.yaml
```

### 2.2 当前 Package 体系

README 当前列出的核心包包括：

| Package              | 当前职责说明         |
| -------------------- | -------------------- |
| `@uxq/core`          | 核心标识符和基础工具 |
| `@uxq/contracts`     | 领域契约和类型定义   |
| `@uxq/execution`     | 评价执行引擎         |
| `@uxq/measurement`   | 指标测量             |
| `@uxq/scoring`       | 评分计算             |
| `@uxq/rules`         | 规则引擎             |
| `@uxq/evidence`      | 证据管理             |
| `@uxq/diagnostic`    | 诊断和 Finding 生成  |
| `@uxq/regression`    | 回归分析             |
| `@uxq/reporting`     | 报告生成             |
| `@uxq/tasks`         | 任务定义和执行       |
| `@uxq/cognition`     | 认知负荷测量         |
| `@uxq/accessibility` | 可访问性评估         |
| `@uxq/research`      | 用户研究集成         |
| `@uxq/theme`         | 主题评价             |
| `@uxq/tokens`        | 设计令牌检查         |
| `@uxq/metrics`       | UX 指标              |
| `@uxq/geometry`      | 几何测量             |
| `@uxq/color`         | 色彩分析             |
| `@uxq/browser`       | 浏览器自动化         |
| `@uxq/conformance`   | 符合性检查           |

上述名称作为本规范的当前架构输入，不表示所有包的职责和边界已经通过最终审查。

### 2.3 当前应用体系

| Application       | 当前职责说明     |
| ----------------- | ---------------- |
| `apps/cli`        | 命令行评价工具   |
| `apps/inspector`  | 交互式结果查看器 |
| `apps/playground` | 评价策略演示环境 |
| `apps/reference`  | 参考实现和示例   |

当前外部集成：

- `integrations/radix`：Radix UI 组件库集成。

当前其他工程资源：

- `schemas/`：JSON Schema 定义。
- `scripts/`：工程生成和验证脚本。
- `tests/`：自动化测试。
- `skills/uxq-ux-evaluation/`：Agent Skill 工作流。
- `docs/`：工程与实施文档。
- `artifacts/`：验证或构建产物。

### 2.4 当前 Workspace 范围

当前 Workspace 配置包含：

- `packages/*`
- `apps/*`
- `integrations/*`
- `tests`

`s‍chemas/`、`scripts/`、`skills/` 等目录不因此自动成为独立 Workspace Package。

### 2.5 当前依赖结构的审查重点

目前已公开的部分 Package Manifest 展示出以下关系：

```text
@uxq/core
    |
    +---- @uxq/contracts
    |
    +---- @uxq/measurement
    |
    +---- @uxq/scoring
    |
    +---- @uxq/rules
    |
    +---- @uxq/evidence
    |
    +---- @uxq/diagnostic
    |
    +---- @uxq/regression
    |
    +---- @uxq/reporting
```

另外：

- `@uxq/metrics` 依赖 `@uxq/core`、`@uxq/contracts` 和 `@uxq/measurement`。
- `@uxq/tasks` 当前直接依赖 `@uxq/browser`。
- `@uxq/execution` 当前依赖多个领域能力包以及 `@uxq/browser`。

这些关系需要作为后续依赖方向审查的重点。

特别是：

- Tasks 与 Browser 是否存在不必要的实现耦合。
- Execution 是否保持应用组合根职责。
- Domain Package 是否只依赖稳定契约。
- Browser 是否能够作为可替换的基础设施适配器。

### 2.6 当前工程技术约束

当前公开工程配置采用：

- pnpm Workspace。
- Node.js 24。
- TypeScript。
- tsup。
- Vitest。
- Playwright。
- JSON Schema。
- ESLint。
- Prettier。

当前根工程已经提供：

- `test:architecture`。
- `test:governance`。
- `contracts:check`。
- `generate`。
- `build`。
- `check`。

本规范要求逐步使用这些工程能力建立强制架构治理。

### 2.7 现状核验边界

本篇基于公开目录、README、Workspace 配置和部分 Package Manifest 建立目标架构。

这不代表已经完成所有源码文件的 import graph 审计。

在实际改造前，必须按照 UXQ-IMP-00-02 对当前分支重新核验：

- 所有 Package Manifest。
- TypeScript Import Graph。
- Package Public Exports。
- 运行时依赖。
- 实际源码引用。
- 测试依赖。
- 构建依赖。
- 生成代码关系。

不能将本规范中定义的目标依赖图误认为当前代码已经全部符合。

---

## 3. Package Architecture 总体原则

### 3.1 领域优先原则

Package 边界首先根据领域职责确定。

不得先按代码文件类型拆包，再人为建立领域含义。

### 3.2 单一职责原则

每个 Package 应拥有一个清晰、可以独立说明的核心职责。

一个 Package 可以包含多个内部模块，但不能同时承担互相无关的领域职责。

### 3.3 依赖单向原则

依赖必须形成可解释的有向无环图。

禁止通过互相引用解决模块边界问题。

### 3.4 依赖抽象原则

领域业务不能依赖具体运行环境或外部基础设施。

浏览器自动化、存储、网络、文件系统和第三方 UI 库都应处于明确的适配边界。

### 3.5 契约稳定原则

跨 Package 的公共交互必须通过明确的公共 API 或 Contracts 表达。

禁止依赖其他 Package 的内部文件路径。

### 3.6 最小依赖原则

Package 只声明实际使用的直接依赖。

不得为了方便在每个包中重复引入所有 Workspace Package。

### 3.7 可组合原则

领域包应能够独立组合。

Applications 和 Execution Composition Root 负责组装多个领域能力。

### 3.8 可替换原则

对于可替换基础设施，应使用接口、端口和适配器实现依赖倒置。

### 3.9 可独立验证原则

每个 Package 应具备独立的：

- 类型检查。
- 构建。
- 单元测试。
- 契约测试（适用时）。
- Public API 检查。

### 3.10 渐进式演进原则

不要求一次性将所有 Package 重构到最终状态。

应先建立依赖约束，再逐步迁移真实依赖。

---

## 4. 目标分层架构

### 4.1 总体分层

UXQ 采用分层领域架构与 Ports and Adapters 相结合的方式。

建议形成五个逻辑层次：

```text
┌──────────────────────────────────────────┐
│              Application Layer           │
│ CLI / Inspector / Playground / Reference │
└────────────────────┬─────────────────────┘
                     |
                     v
┌──────────────────────────────────────────┐
│         Composition and Runtime          │
│              @uxq/execution              │
└────────────────────┬─────────────────────┘
                     |
                     v
┌──────────────────────────────────────────┐
│            Domain Capability Layer        │
│ Measurement / Metrics / Scoring           │
│ Rules / Evidence / Diagnostic             │
│ Regression / Reporting / Tasks            │
│ Cognition / Accessibility / Research      │
│ Theme / Tokens / Geometry / Color         │
│ Conformance                              │
└────────────────────┬─────────────────────┘
                     |
                     v
┌──────────────────────────────────────────┐
│        Contract and Foundation Layer      │
│             Contracts / Core             │
└────────────────────┬─────────────────────┘
                     |
                     v
┌──────────────────────────────────────────┐
│        Infrastructure Adapter Layer       │
│ Browser / External Storage / Adapters     │
└──────────────────────────────────────────┘
```

说明：

上图表示逻辑职责关系，并不表示基础设施适配器必须在运行时位于所有 Package 的最底层。

从依赖方向看：

- Domain 定义抽象端口或依赖契约。
- Adapter 实现端口。
- Composition Root 连接 Domain 与 Adapter。

因此，基础设施实现不能反向成为领域核心的强制依赖。

### 4.2 L0：Foundation Layer

核心组成：

- `@uxq/core`
- `@uxq/contracts`

职责：

- 标识符。
- 基础错误类型。
- 通用值对象。
- 领域契约。
- Schema 对应类型。
- 基础验证能力。
- 跨包公共协议。

禁止：

- 评价流程编排。
- 浏览器控制。
- UX 评分策略实现。
- 报告展示逻辑。
- 特定应用交互。
- 对外部服务的强制依赖。

### 4.3 L1：Domain Capability Layer

领域包负责具体的 UX 业务能力。

例如：

- 测量。
- 指标定义。
- 评分。
- 规则。
- 证据。
- 诊断。
- 回归。
- 报告。
- 任务。
- 可访问性。
- 用户研究。

领域包应关注业务对象、规则和可验证行为，不承担完整应用启动和资源管理职责。

### 4.4 L2：Infrastructure Adapter Layer

主要包括：

- Browser Adapter。
- Storage Adapter。
- Network Adapter。
- File System Adapter。
- External Research Adapter。
- Third-Party Integration Adapter。

职责是实现领域或应用定义的接口。

### 4.5 L3：Composition and Runtime Layer

`@uxq/execution` 承担组合根和运行时编排职责。

负责：

- 初始化运行上下文。
- 组装 Domain Services。
- 注册 Adapters。
- 执行 Evaluation Pipeline。
- 管理任务生命周期。
- 管理执行异常。
- 汇总 Evaluation Result。
- 生成 Evaluation Snapshot。
- 协调跨领域流程。

它可以依赖多个领域包和适配器，但不应成为其他领域包的依赖。

### 4.6 L4：Application Layer

Applications 提供面向用户和自动化工作流的入口。

包括：

- CLI。
- Inspector。
- Playground。
- Reference Application。

Application 可以依赖 Composition Runtime、Domain Public APIs 和展示适配器。

不能将 Application 内部代码反向导入领域 Package。

---

## 5. Package 分类与职责边界

### 5.1 Foundation Packages

#### `@uxq/core`

唯一职责：提供稳定的底层基础能力。

允许包括：

- ID 基础类型。
- 基础错误结构。
- Result 类型（如有需要）。
- 通用时间和版本值对象。
- 轻量通用工具。
- 不依赖 UX 具体领域的基础结构。

禁止包括：

- Metric Definition。
- Finding。
- Evaluation Definition。
- ScoringPolicy。
- Evidence。
- Regression Comparison。
- Playwright 类型。
- React 组件。
- 报告模板。

核心原则：

`core` 不能成为所有领域模型的存放容器。

#### `@uxq/contracts`

唯一职责：提供跨 Package 使用的稳定契约。

包括：

- DTO。
- 共享接口。
- Schema-derived Types。
- 跨包事件结构。
- 公共协议类型。
- 必要的契约验证入口。
- 版本兼容信息。

禁止：

- 完整业务流程实现。
- 浏览器实例管理。
- 业务评分算法。
- Finding 生成流程。
- CLI 命令处理。
- UI 状态管理。

Contracts 的职责不是把所有 TypeScript 类型集中到一个文件，而是定义需要跨边界稳定交流的契约。

### 5.2 Measurement 与 Metric Packages

#### `@uxq/measurement`

负责测量领域能力。

包括：

- Measurement Definition。
- Measurement Protocol。
- Measurement Execution Contract。
- Measurement Result。
- Measurement Status。
- Measurement Validation。
- Measurement Context。
- Measurement Provenance 关联。
- Measurement Error 描述。

不负责：

- 产品评分策略。
- Overall Score。
- Finding 状态治理。
- 浏览器实例生命周期。
- 报告页面渲染。

#### `@uxq/metrics`

负责 UX Metric 的定义与管理。

包括：

- Metric Catalog。
- Metric Definition。
- Metric Metadata。
- Metric Applicability。
- Observable Variable。
- Metric Version。
- Metric-to-Construct Relationship。

可以依赖 `@uxq/measurement` 中的公共测量概念。

不能重复实现 Measurement Result 和测量基础设施。

#### `@uxq/cognition`

负责认知相关评价能力。

包括：

- Cognitive UX Metric。
- Cognitive Construct Mapping。
- 认知相关分析规则。
- 认知支持性评价。
- 认知负荷代理指标解释。

必须遵循 UXQ-IMP-02-04。

不能仅依赖 DOM 结构或点击数量就宣称已经直接测量了认知负荷。

#### `@uxq/accessibility`

负责可访问性评价领域能力。

包括：

- Accessibility Metric。
- Accessibility Rule。
- Accessibility Finding Signal。
- Accessibility Evidence Interpretation。
- 可访问性相关检查定义。
- 检查结果分类。

可以消费 Browser Adapter 产生的 DOM、交互和运行环境 Evidence，但领域定义不应直接依赖 Playwright 实例。

#### `@uxq/research`

负责用户研究数据和方法集成。

包括：

- Research Method Metadata。
- User Study Metadata。
- Survey Integration Contract。
- Sample Definition。
- Research Result Import。
- 研究证据关联。

它不应该强制引入某一种商业调查平台或特定外部账户系统。

### 5.3 Scoring 与 Rule Packages

#### `@uxq/scoring`

负责评分领域。

包括：

- Scoring Definition。
- ScoringPolicy。
- Metric Score。
- Dimension Score。
- Overall Score。
- Aggregation。
- Score Contribution。
- Score Validation。
- Score Calculation Trace。

必须遵循：

- UXQ-IMP-01-02。
- UXQ-IMP-01-03。
- UXQ-IMP-01-04。
- UXQ-IMP-02-05。

不能负责实际页面采集和浏览器控制。

#### `@uxq/rules`

负责规则定义与执行逻辑。

包括：

- Rule Definition。
- Rule Evaluation。
- Rule Result。
- Rule Version。
- Rule Applicability。
- Rule Validation。

规则执行结果不能自动等同于已确认 Finding。

#### `@uxq/conformance`

负责结构化符合性检查和符合性结果表达。

包括：

- Conformance Profile。
- Conformance Requirement。
- Conformance Result。
- Conformance Deviation。
- Conformance Evidence Reference。

它可以为规则、可访问性和其他领域提供符合性分析基础，但不能取代这些领域自身的业务含义。

### 5.4 Evidence 与 Diagnostic Packages

#### `@uxq/evidence`

负责证据领域能力。

包括：

- Evidence。
- Evidence Artifact。
- Evidence Collection。
- Evidence Provenance。
- Evidence Validation。
- Evidence Relationship。
- Evidence Bundle。
- Evidence Integrity Metadata。

不得将证据对象与具体存储实现绑定。

#### `@uxq/diagnostic`

负责 UX 问题诊断。

包括：

- Diagnostic Signal。
- Finding Candidate。
- Finding。
- Finding Template。
- Severity。
- Priority。
- Confidence。
- Root Cause Hypothesis。
- Diagnostic Lifecycle。

遵循 UXQ-IMP-02-01 和 UXQ-IMP-02-02。

不能把诊断规则失败直接认定为确认问题。

#### `@uxq/regression`

负责回归比较领域能力。

包括：

- Evaluation Baseline Reference。
- Evaluation Snapshot Reference。
- Compatibility Assessment。
- Regression Comparison。
- Metric Delta。
- Dimension Delta。
- Overall Delta。
- Regression Signal。
- Regression Severity。

遵循 UXQ-IMP-02-06。

不能自行重新实现评分和 Measurement 的基础规则。

### 5.5 Reporting Package

#### `@uxq/reporting`

负责报告生成领域能力。

包括：

- Report Definition。
- Report Data Model。
- Report Section。
- Report Rendering Contract。
- Report Export Contract。
- Evidence Reference Rendering。
- Comparison Report Model。

不能负责整个 UXQ 的执行生命周期。

不能直接管理浏览器自动化任务。

不能要求所有应用必须使用同一个 UI 框架。

### 5.6 Task Package

#### `@uxq/tasks`

负责任务定义和任务抽象。

包括：

- Task Definition。
- Task Step。
- Task Preconditions。
- Task Completion Condition。
- Task Execution Contract。
- Task Result。
- Task Failure。
- Task Validation。

必须区分：

- Task Model。
- Task Execution Port。
- Task Adapter。

任务领域不应依赖特定浏览器实现。

### 5.7 Visual Analysis Packages

#### `@uxq/theme`

负责主题层面的 UX 分析。

例如：

- 主题定义。
- 视觉主题一致性。
- Theme Evaluation。
- 主题表现差异。

#### `@uxq/tokens`

负责设计令牌检查。

例如：

- Design Token。
- Token Reference。
- Token Consistency。
- Token Usage。
- Token Deviation。

#### `@uxq/color`

负责色彩分析。

例如：

- Color Value。
- Color Space。
- Color Difference。
- Contrast。
- Color Harmony 相关分析。

#### `@uxq/geometry`

负责几何与空间关系测量。

例如：

- Element Geometry。
- Spacing。
- Alignment。
- Bounding Box。
- Layout Geometry。

上述包应共享必要的基础契约，但不应互相复制完整的色彩、几何或令牌模型。

---

## 6. Browser Adapter 架构边界

### 6.1 核心定位

`@uxq/browser` 是基础设施适配器。

它的主要职责是提供浏览器能力，而不是定义 UX 领域规则。

### 6.2 允许职责

- Browser Launch。
- Browser Lifecycle。
- Page Lifecycle。
- Navigation。
- Locator Adapter。
- DOM Observation。
- Network Observation。
- Screenshot Capture。
- Interaction Execution。
- Trace Collection。
- Browser Environment Metadata。

### 6.3 禁止职责

- Metric Score。
- Dimension Score。
- Overall Score。
- Finding Lifecycle。
- Calibration。
- Benchmark。
- 用户研究结论。
- 业务质量等级判定。
- 完整评价流程编排。

### 6.4 依赖倒置

领域模块需要浏览器能力时，应依赖接口。

示例：

```typescript
export interface BrowserObservationPort {
  capturePage(input: CapturePageInput): Promise<PageObservation>;

  captureScreenshot(input: ScreenshotInput): Promise<ArtifactReference>;
}
```

Browser Adapter 实现该接口：

```typescript
export class PlaywrightBrowserAdapter implements BrowserObservationPort {
  // Playwright-specific implementation
}
```

Domain Package 不应直接引用：

```typescript
import { Browser } from 'playwright';
```

除非该 Package 本身就是基础设施适配器或明确的技术集成包。

### 6.5 Playwright 泄漏防护

以下类型不得进入核心领域公共 API：

- `Browser`。
- `BrowserContext`。
- `Page`。
- `Locator`。
- `Route`。
- Playwright 专有运行时对象。

可以在 Adapter 内部使用这些类型。

跨边界返回时，应转换为 UXQ 自己定义的数据结构。

### 6.6 Browser Adapter 可替换性

未来允许存在：

- Playwright Adapter。
- 远程浏览器 Adapter。
- 其他浏览器执行 Adapter。
- Mock Browser Adapter。
- 测试模拟 Adapter。

不要求第一阶段同时实现多个浏览器后端。

但领域 Package 不应因只有一个 Adapter 就直接依赖该 Adapter 的具体类。

### 6.7 当前依赖调整建议

当前 `@uxq/tasks` 直接依赖 `@uxq/browser`。

应进行源码级审查。

如果 Tasks 仅通过 Browser 执行具体交互，建议采用：

```text
@uxq/tasks
     |
     v
Task Execution Port
     ^
     |
@uxq/browser
```

由 `@uxq/execution` 在运行时进行装配。

如果当前 Tasks 确实具有不可分离的浏览器专有业务语义，则应明确证明该依赖的必要性，而不是机械删除依赖。

---

## 7. Execution Composition Root

### 7.1 核心职责

`@uxq/execution` 是应用运行时的组合根。

它将多个独立领域能力组合成完整 UX Evaluation Pipeline。

### 7.2 允许职责

- Evaluation Orchestration。
- Dependency Injection。
- Adapter Registration。
- Execution Lifecycle。
- Execution Context。
- Task Scheduling。
- Pipeline Coordination。
- Failure Handling。
- Evaluation Snapshot Generation。
- Execution Event Collection。

### 7.3 依赖范围

Execution 可以依赖：

- Core。
- Contracts。
- Measurement。
- Metrics。
- Scoring。
- Rules。
- Evidence。
- Diagnostic。
- Regression。
- Reporting。
- Tasks。
- Browser。
- 其他必要领域扩展包。

这属于组合根的合理依赖特征。

### 7.4 禁止反向依赖

其他领域 Package 不得依赖 `@uxq/execution`。

例如：

```text
@uxq/measurement
        |
        X
        |
@uxq/execution
```

Measurement 不应为了获得某个辅助函数而导入 Execution。

应将真正通用的抽象迁移到正确的低层模块。

### 7.5 避免 God Package

虽然 Execution 可以依赖多个 Package，但不能因此把所有业务逻辑都放入一个巨大服务类。

建议采用内部模块：

```text
packages/execution/src/
├── application/
├── orchestration/
├── composition/
├── context/
├── lifecycle/
├── pipeline/
├── adapters/
├── snapshots/
└── index.ts
```

这些目录是内部模块组织，不要求全部成为新的 npm Package。

### 7.6 应用装配

CLI 和其他应用可以使用 Execution 提供的稳定入口。

Application 不需要自行重复组合所有领域服务。

### 7.7 运行时配置

环境配置、日志、并发限制、取消信号和资源清理应在运行时组合边界管理。

领域规则不能直接读取全局环境变量。

---

## 8. 目标 Package 依赖方向

### 8.1 总体依赖图

目标关系：

```text
                     Applications
                           |
                           v
                       Execution
                           |
          +----------------+----------------+
          |                |                |
          v                v                v
      Domain          Infrastructure     Integrations
      Packages          Adapters           Adapters
          |                |                |
          +----------------+----------------+
                           |
                           v
                       Contracts
                           |
                           v
                          Core
```

注意：

该图只表达依赖方向的原则。

Infrastructure Adapter 实现 Domain 定义的 Port，不能将领域核心改为依赖具体适配器。

### 8.2 基础依赖规则

允许：

```text
contracts -> core

measurement -> contracts, core

metrics -> measurement, contracts, core

scoring -> contracts, core

rules -> contracts, core

evidence -> contracts, core

diagnostic -> contracts, core

regression -> contracts, core

reporting -> contracts, core

tasks -> contracts, core

browser -> contracts, core
```

对于领域之间具有明确稳定语义的依赖，可以通过正式架构审查后允许。

### 8.3 特定领域依赖

例如：

```text
cognition -> measurement, metrics

accessibility -> contracts, measurement, rules

research -> contracts, measurement

theme -> tokens, color, geometry

conformance -> contracts, core
```

上述是目标方向建议，不代表要求所有子领域必须存在这些直接依赖。

如果跨领域交互只需要引用共享契约，应优先使用契约或端口，而非直接依赖另一个领域完整实现。

### 8.4 Application 依赖

```text
apps/cli
     |
     v
@uxq/execution
     |
     v
Domain Packages
```

```text
apps/inspector
     |
     +---- @uxq/reporting
     |
     +---- @uxq/regression
     |
     +---- @uxq/contracts
```

Inspector 可以直接依赖必要的领域查询能力，但不能让领域包依赖 Inspector。

### 8.5 Integration 依赖

External Integration 应依赖：

- Contracts。
- 必要的领域 Public API。
- 明确的 Adapter Port。

不得依赖应用内部路径。

### 8.6 禁止的依赖方向

以下关系必须禁止：

```text
core -> contracts
core -> measurement
core -> execution
core -> browser
core -> applications
```

```text
contracts -> execution
contracts -> browser
contracts -> applications
```

```text
measurement -> browser
measurement -> cli
measurement -> inspector
```

```text
scoring -> browser
scoring -> execution
```

```text
evidence -> reporting
evidence -> inspector
```

```text
diagnostic -> apps/*
```

```text
browser -> execution
browser -> apps/*
```

```text
execution -> apps/*
```

```text
domain-package A <-> domain-package B
```

特别是最后一种循环依赖，必须通过重新划分契约或职责边界解决。

### 8.7 依赖方向优先于目录位置

代码处于 `packages/` 目录，不代表它天然属于领域核心。

包的位置不能替代依赖规则。

---

## 9. Package 边界判定规范

### 9.1 独立 Package 的条件

一个能力只有满足合理的独立边界条件，才应拆分为独立 Package。

至少考虑：

1. 是否具有独立领域职责。
2. 是否有稳定的公共 API。
3. 是否具有独立测试价值。
4. 是否需要独立依赖管理。
5. 是否具有独立的版本演进需求。
6. 是否能够被多个消费者复用。
7. 是否需要独立发布或独立部署。
8. 是否存在明确的团队或治理边界。

不要求每项都必须满足，但拆分必须有明确收益。

### 9.2 不应拆包的情况

以下情况通常不构成独立 Package 的充分理由：

- 只有几个工具函数。
- 仅为了减少单个目录文件数量。
- 仅为了形成更多 npm package。
- 只存在一个没有独立语义的内部类型。
- 两个 Package 总是同时变更。
- 两个 Package 具有频繁双向依赖。
- 拆分后只能通过内部文件路径通信。

### 9.3 Package 合并条件

满足以下情况时，应考虑合并：

- 两个包具有高度重叠的职责。
- 无法形成稳定边界。
- 经常共同发布。
- 依赖关系反复出现循环。
- 独立测试和独立演进没有实际价值。

### 9.4 Package 拆分条件

满足以下情况时，可以考虑拆分：

- 包内出现多个独立领域概念。
- 部分能力可以被多个消费者独立使用。
- 包出现无法合理控制的依赖膨胀。
- 不同能力需要明显不同的版本或发布生命周期。
- 基础设施和领域实现混合。
- 不同能力具有不同的运行时环境要求。

### 9.5 拆分决策

拆分与合并均应形成 ADR 或架构变更记录。

必须描述：

- 原始边界。
- 目标边界。
- 依赖变化。
- API 变化。
- 迁移成本。
- 兼容性。
- 回滚策略。

---

## 10. Public API 设计规范

### 10.1 单一出口

每个 Package 必须定义明确的 Public API。

例如：

```text
packages/measurement/
├── src/
│   ├── definition/
│   ├── protocol/
│   ├── result/
│   ├── validation/
│   ├── internal/
│   └── index.ts
├── package.json
└── tsconfig.json
```

消费者应通过：

```typescript
import { MeasurementResult, validateMeasurement } from '@uxq/measurement';
```

不得通过：

```typescript
import { validateMeasurement } from '@uxq/measurement/src/internal/validator';
```

### 10.2 Export Boundary

Package Manifest 应显式声明公共导出范围。

建议：

```json
{
  "name": "@uxq/measurement",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  }
}
```

如果需要公共子路径，必须显式声明。

例如：

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./testing": {
      "types": "./dist/testing/index.d.ts",
      "import": "./dist/testing/index.js"
    }
  }
}
```

不允许通过宽泛通配符暴露全部内部源文件。

### 10.3 Public 与 Internal

Public API 必须经过稳定性审查。

Internal 模块允许重构，但不得被外部包直接使用。

### 10.4 API 分组

对于较大的 Package，可以通过具名子模块组织内部实现：

- definition。
- execution。
- validation。
- result。
- adapters。
- internal。

这些模块不一定全部对外导出。

### 10.5 API 最小化

公共 API 只暴露消费者实际需要的能力。

不应把所有内部类、工具函数和实现细节直接从 `index.ts` 导出。

### 10.6 类型导出

需要区分：

- Domain Model。
- Public DTO。
- Internal Model。
- Runtime Class。
- Configuration Type。

不得将内部状态结构误当成稳定契约。

### 10.7 运行时与类型边界

纯类型共享不应无意引入运行时依赖。

适当使用：

```typescript
import type { MeasurementResult } from '@uxq/contracts';
```

但不能仅通过 `import type` 隐藏真正需要的运行时依赖关系。

### 10.8 Public API 审核

每个 Package 必须有 API 导出审查机制。

重要 API 变更应纳入：

- API Diff。
- SemVer Impact。
- Migration Guide。
- Deprecation Policy。

---

## 11. Package Manifest 规范

### 11.1 基础字段

每个 Package 应具有完整 Manifest：

```json
{
  "name": "@uxq/measurement",
  "version": "0.1.0",
  "type": "module",
  "description": "UXQ measurement capabilities",
  "files": ["dist"],
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsup src/index.ts --format esm --dts --sourcemap",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  }
}
```

具体字段根据 Package 类型调整。

### 11.2 Workspace Dependencies

Workspace 内部依赖必须使用明确的 Workspace 协议：

```json
{
  "dependencies": {
    "@uxq/core": "workspace:*",
    "@uxq/contracts": "workspace:*"
  }
}
```

不得将内部依赖写成不受治理的模糊版本范围。

### 11.3 Dependency 分类

必须区分：

- `dependencies`
- `devDependencies`
- `peerDependencies`
- `optionalDependencies`

具体用途：

| 类型                 | 适用范围                     |
| -------------------- | ---------------------------- |
| dependencies         | 运行时必须存在的依赖         |
| devDependencies      | 构建、测试、开发依赖         |
| peerDependencies     | 消费者环境必须提供的共享依赖 |
| optionalDependencies | 可选运行能力                 |

### 11.4 运行时依赖最小化

例如：

`@uxq/core` 不应该依赖：

- Playwright。
- React。
- Vite。
- Vitest。
- CLI 框架。
- 报告渲染库。

### 11.5 Adapter 依赖隔离

Playwright 应由 `@uxq/browser` 声明，而不是由所有领域包重复声明。

其他应用只有在直接使用 Playwright API 时才允许拥有对应的直接依赖。

### 11.6 Peer Dependencies

对外集成 React 或其他宿主框架时，应根据实际消费关系考虑 Peer Dependencies。

不能仅因为某个包运行在 React 应用中，就让所有领域包都依赖 React。

### 11.7 依赖漂移

Workspace 包应尽量统一关键工具版本。

根配置应负责集中管理适当的共享工具版本。

不允许不同 Package 无理由引入互不兼容的构建工具版本。

### 11.8 Manifest 校验

Architecture Test 应校验：

- Package Name 唯一。
- Package Version 合法。
- Workspace Reference 有效。
- Dependencies 分类正确。
- Exports 指向有效文件。
- 不存在非法内部依赖。
- 不存在未批准的外部依赖。

---

## 12. Schema 与 Contracts 治理

### 12.1 唯一权威源

UXQ 必须明确 Schema 的权威来源。

对于正式的数据契约，建议以 `schemas/` 中的权威定义为主。

通过代码生成产生：

- TypeScript Types。
- Schema Validators。
- 需要的映射代码。
- 契约测试输入。

### 12.2 职责分离

必须区分：

**Schema Source：**

正式契约定义。

**Generated Contracts：**

根据 Schema 生成的代码。

**Runtime Validation：**

实际运行时校验能力。

**Domain Model：**

领域内部使用的数据模型。

四者不能相互混淆。

### 12.3 生成代码

生成的类型或校验代码不得人工修改。

生成过程必须可复现。

### 12.4 Contracts Package

`@uxq/contracts` 可以聚合对外共享的类型与验证入口。

但不能让所有领域内部模型都依赖 Contracts 中的内部实现文件。

### 12.5 生成流程

建议使用统一流程：

```text
Schema Source
     |
     v
Schema Validation
     |
     v
Contract Generation
     |
     v
Generated Code
     |
     v
Contract Typecheck
     |
     v
Contract Tests
     |
     v
Package Build
```

### 12.6 构建职责

生成任务应有明确的唯一执行入口。

如果根工程已经负责运行 Contract Generation，Package Build 就不应在并行构建时无条件重复修改同一组生成文件。

当前部分公开配置中，根工程和 Contracts Package 的 Build Script 都会调用生成脚本。

实施时应审查并统一任务归属，避免重复生成、并发写入和构建顺序不稳定。

### 12.7 契约兼容性

Schema 变化必须接受兼容性检查。

至少考虑：

- 字段新增。
- 字段删除。
- 类型变化。
- 必填性变化。
- Enum 变化。
- 语义变化。
- 默认值变化。
- 历史数据兼容。

### 12.8 Schema 版本

对于需要长期保存的正式评价数据，应保留 Schema Version。

不能仅依赖当前 Schema 对历史数据进行无条件重新解释。

---

## 13. Domain Model 与 DTO 边界

### 13.1 Domain Model

用于表达内部业务概念与不变量。

例如：

- Finding。
- Measurement。
- Metric Definition。
- Evidence。
- ScoringPolicy。

### 13.2 DTO

用于跨包、跨应用或跨进程的数据交换。

例如：

- Evaluation Request。
- Measurement Result DTO。
- Evaluation Snapshot DTO。
- Regression Comparison DTO。

### 13.3 持久化模型

如有独立持久化能力，应单独定义 Persistence Model。

不得为了数据库字段或 JSON 序列化要求，破坏领域模型。

### 13.4 转换层

不同模型之间必须通过明确转换函数。

例如：

```text
Domain Model
     |
     v
Mapper
     |
     v
Public DTO
     |
     v
Serializer
```

### 13.5 禁止行为

不允许：

- 将数据库 ORM Entity 直接作为领域公共模型。
- 将浏览器运行时对象直接作为 Measurement Result。
- 将 UI 表格状态直接放入领域 Package。
- 通过大量可选字段制造一个没有明确语义的通用 DTO。
- 让所有 Package 共享一个不断膨胀的万能 Result 类型。

---

## 14. 依赖治理机制

### 14.1 Dependency Graph

必须能够自动生成 Workspace Package Dependency Graph。

图中至少区分：

- Runtime Dependency。
- Development Dependency。
- Peer Dependency。
- Build Dependency。
- Test Dependency。

### 14.2 直接依赖

每个 Package 只能依赖其 Manifest 中正式声明的依赖。

禁止依赖传递依赖所提供的模块。

### 14.3 禁止循环依赖

Workspace Package 之间不得存在循环依赖。

检测范围必须包括：

- dependencies。
- optionalDependencies。
- peerDependencies。
- Source Imports。

如果构建依赖或代码生成关系形成独立循环，也必须报告。

### 14.4 依赖方向清单

必须建立机器可读的 Dependency Rules。

例如：

```typescript
interface PackageDependencyRule {
  sourcePackage: string;

  allowedDependencies: string[];

  forbiddenDependencies: string[];

  layer: string;

  reason: string;
}
```

### 14.5 例外管理

确实存在合理例外时，必须记录：

- Source Package。
- Target Package。
- Reason。
- Scope。
- Reviewer。
- Expiration。
- Removal Plan。

禁止永久使用无期限豁免来掩盖架构问题。

### 14.6 依赖变化审查

以下变化必须进行架构审查：

- 新增 Workspace Dependency。
- 增加上层依赖。
- 将 Adapter 引入 Domain。
- 修改 Package Public API。
- 将 Runtime Dependency 改为 Peer Dependency。
- 删除核心依赖。
- 引入跨包循环引用。
- 扩展 Contracts 的职责范围。

### 14.7 依赖预算

高层应用依赖多个领域包可以接受。

但基础包必须保持较小的依赖集合。

建议持续监控：

- Direct Dependency Count。
- Transitive Dependency Count。
- Dependency Depth。
- Package Fan-In。
- Package Fan-Out。
- Cyclic Dependency Count。

这些数值用于发现问题，不应机械地作为单一架构质量分数。

### 14.8 高扇入与高扇出

高 Fan-In 的 Package 必须具有稳定 API 和更严格的兼容性测试。

高 Fan-Out 的 Package 必须接受职责范围审查。

如果 Execution 需要大量依赖，首先判断它是否确实承担组合根职责，而不是简单要求它减少依赖数量。

---

## 15. 内部源码导入治理

### 15.1 公共导入

跨 Package 必须通过 Package Exports 导入。

### 15.2 禁止深层导入

禁止：

```typescript
import { internalFunction } from '@uxq/scoring/src/internal/function';
```

禁止相对路径跨越 Package 边界：

```typescript
import { something } from '../../scoring/src/internal/something';
```

### 15.3 包内导入

同一个 Package 内部可以根据目录组织使用相对路径。

### 15.4 内部模块暴露

如果某个能力确实需要在多个包之间共享，必须重新判断：

- 是否属于 Contracts。
- 是否属于 Core。
- 是否应建立新的领域公共 API。
- 是否是 Adapter Port。

不能直接把内部路径开放给其他包。

### 15.5 Import Boundary Test

需要检查：

- 跨包深层导入。
- 绝对路径别名越界。
- 相对路径越界。
- 内部模块泄漏。
- 不允许的运行时导入。

---

## 16. Workspace 与目录治理

### 16.1 顶层目录职责

建议保持以下逻辑：

```text
packages/       可复用的 Package
apps/           可独立运行的应用
integrations/   外部生态集成
schemas/        权威数据 Schema
scripts/        工程自动化脚本
tests/          跨包测试与架构测试
skills/         Agent 工作流资产
docs/           规范和文档
artifacts/      验证或构建结果
```

### 16.2 Packages

每个目录对应一个明确 Package。

不允许将仅供单个应用使用的临时代码无理由放入公共 Package。

### 16.3 Apps

每个 Application 必须拥有清晰的启动、配置和用户交互边界。

Application 可以复用领域 Package。

不能反过来让领域包依赖 Application。

### 16.4 Integrations

第三方集成应与核心领域能力分离。

例如 Radix UI 集成不应成为所有 UXQ Package 的强制依赖。

### 16.5 Tests

跨包架构测试可以集中放在根级 Tests。

Package 自身的单元测试优先就近组织。

### 16.6 Scripts

构建、生成、验证和发布脚本不应散落到多个包形成互相冲突的实现。

公共工程脚本应集中治理。

### 16.7 Skills

Agent Skill 应作为面向 Agent 的工作流资产管理。

它可以引用 CLI 和其他公共能力，但不应反向作为领域 Package 的运行时依赖。

---

## 17. Package Build 与测试边界

### 17.1 独立构建

每个可构建 Package 都必须能够在依赖准备完成后独立构建。

### 17.2 构建输出

公共 Package 应仅发布或导出预期构建产物。

例如：

```text
dist/
  index.js
  index.d.ts
  *.map
```

实际输出以工程构建策略为准。

### 17.3 构建依赖

Package Build 只能依赖必要的依赖包和工程工具。

不能隐含依赖其他 Package 尚未完成的私有构建脚本。

### 17.4 构建顺序

构建顺序由依赖关系决定。

Workspace 存在循环依赖时，不能通过人工调整脚本顺序掩盖问题。

### 17.5 单元测试

Package 自身的业务逻辑应在本包中完成单元测试。

### 17.6 契约测试

跨 Package 的公共契约需要契约兼容性测试。

### 17.7 集成测试

多个 Package 组合的业务流程应由集成测试覆盖。

### 17.8 Browser E2E

真实浏览器执行测试应通过 Browser Adapter 和应用执行流程进行。

领域 Package 的普通单元测试不应强制启动真实浏览器。

### 17.9 依赖隔离测试

可以使用 Mock Adapter 测试领域逻辑，确保领域规则不依赖某个真实基础设施。

### 17.10 测试边界

必须区分：

- Unit Test。
- Contract Test。
- Package Integration Test。
- Architecture Test。
- Browser E2E Test。
- Governance Test。

不能将所有测试统一塞入一个不透明的全局测试目录，失去测试归属。

---

## 18. Package 版本与发布边界

### 18.1 Package 独立身份

每个 Package 应具有独立名称和版本。

但是否独立公开发布，由后续产品化与发布规范决定。

### 18.2 私有与可发布

必须区分：

- Internal Workspace Package。
- Publishable Package。
- Application。
- Integration Package。
- Example Package。

当前部分公开 Manifest 使用 `private: true`。

这表明当前包的发布属性仍需逐个核验。

不能仅根据其位于 `packages/` 目录就认为所有包都应该立即发布到 npm。

### 18.3 版本策略

可以根据包的稳定程度采用相应版本策略。

重要原则：

- Public API 变化必须审查兼容性。
- Breaking Change 必须明确标识。
- Generated Contract 变化必须审查。
- Workspace 内部版本必须保持一致性策略。
- 发布版本必须可追溯至 Git Revision。

### 18.4 内部依赖版本

Workspace 内部可以使用：

`workspace:*`

发布前应验证 Workspace Protocol 的解析与转换结果。

### 18.5 发布边界

应用项目不应被默认纳入公共 Package 发布。

集成包是否发布，应根据消费者和依赖结构决定。

具体发布流程与版本兼容策略由 UXQ-IMP-03-05 详细定义。

---

## 19. TypeScript 构建与模块规范

### 19.1 模块格式

UXQ 当前采用 ESM 方向。

公共 Package 应保持模块格式一致。

### 19.2 类型声明

公共 Package 必须输出可供 TypeScript 消费者使用的类型声明。

### 19.3 类型检查

每个 Package 必须能够执行类型检查。

类型检查不能仅依赖根工程一次性通过。

### 19.4 Path Alias

TypeScript Path Alias 主要用于工程内部解析。

不允许将仅在开发环境有效的别名直接暴露到发布产物中。

### 19.5 构建条件

Package Export 的条件解析必须与构建工具、开发工具及运行环境一致。

例如：

- development。
- types。
- import。

开发环境可以访问源码，但发布结果必须具有明确的构建产物和消费者解析路径。

### 19.6 类型依赖

不能为了使用一个类型就引入完整的大型运行时依赖。

可以通过契约或独立类型模块解决，但必须避免产生循环类型依赖。

### 19.7 `any` 治理

公共 API 不应使用无约束的 `any` 暴露关键领域契约。

必要时使用：

- `unknown`。
- Generic。
- Discriminated Union。
- Branded Type。
- 明确的 DTO。

### 19.8 类型与运行时验证

TypeScript 类型不能替代运行时输入验证。

来自 JSON、CLI、HTTP、文件或外部集成的数据必须根据对应 Schema 或 Runtime Validator 进行验证。

---

## 20. 架构测试与自动化治理

### 20.1 架构测试目标

架构规则必须由自动化测试保护。

不能只依靠开发人员阅读文档后自觉遵守。

### 20.2 测试清单

| 编号  | 测试项目              | 目标                       |
| ----- | --------------------- | -------------------------- |
| AT-01 | Package Registry      | Package 身份唯一           |
| AT-02 | Dependency Graph      | 生成真实依赖图             |
| AT-03 | Circular Dependency   | 禁止循环依赖               |
| AT-04 | Layer Direction       | 依赖方向合法               |
| AT-05 | Deep Import           | 禁止跨包深层导入           |
| AT-06 | Forbidden Import      | 禁止指定模块导入           |
| AT-07 | Package Export        | Public API 边界有效        |
| AT-08 | Workspace Protocol    | 内部依赖声明正确           |
| AT-09 | Runtime Dependency    | 基础包无不必要依赖         |
| AT-10 | Adapter Isolation     | 基础设施依赖位于适配器边界 |
| AT-11 | Contract Ownership    | 契约来源明确               |
| AT-12 | Generated Code        | 生成代码未被手动修改       |
| AT-13 | Package Build         | 包能够独立构建             |
| AT-14 | Package Typecheck     | 包类型检查通过             |
| AT-15 | Package Test          | 包级测试通过               |
| AT-16 | Public API Stability  | API 导出满足治理约束       |
| AT-17 | Import Boundary       | 跨包源码引用合法           |
| AT-18 | Layer Leakage         | 不存在高层逻辑下沉         |
| AT-19 | Dependency Exceptions | 例外具有记录和有效期       |
| AT-20 | Architecture Snapshot | 架构图和清单能够生成       |

### 20.3 架构规则文件

建议建立机器可读的架构规则文件。

例如：

```json
{
  "layers": {
    "foundation": ["@uxq/core", "@uxq/contracts"],
    "domain": [
      "@uxq/measurement",
      "@uxq/metrics",
      "@uxq/scoring",
      "@uxq/rules",
      "@uxq/evidence",
      "@uxq/diagnostic",
      "@uxq/regression",
      "@uxq/reporting",
      "@uxq/tasks"
    ],
    "adapter": ["@uxq/browser"],
    "composition": ["@uxq/execution"],
    "application": ["@uxq/cli", "@uxq/inspector", "@uxq/playground", "@uxq/reference"]
  }
}
```

实际规则应以正式 Package Registry 为准。

### 20.4 测试实现原则

架构测试可以通过静态分析、Manifest 解析和 Source AST 分析实现。

不要只通过扫描字符串或正则表达式判断所有依赖关系。

对关键架构边界应分析：

- Import Declaration。
- Export Declaration。
- Package Manifest。
- Type-only Import。
- Dynamic Import。
- Build Script。
- Test Script。

### 20.5 CI 门禁

以下架构测试必须为阻断性检查：

- Circular Dependency。
- Forbidden Import。
- Layer Direction。
- Deep Import。
- Public Export Integrity。
- Workspace Dependency Integrity。

如果存在经过批准的例外，应通过明确规则和审计记录处理。

### 20.6 架构报告

每次正式验证应生成：

- Package List。
- Dependency Graph。
- Cycle Report。
- Layer Violation Report。
- Deep Import Report。
- Public API Export Report。
- Architecture Test Summary。

### 20.7 架构变更审查

新增 Package 或修改依赖方向时，应更新架构测试规则，而不是只修改文档中的依赖图。

---

## 21. Package 目录规范

### 21.1 推荐目录结构

建议核心 Package 采用：

```text
packages/<package-name>/
├── src/
│   ├── domain/
│   ├── application/
│   ├── ports/
│   ├── adapters/
│   ├── validation/
│   ├── internal/
│   └── index.ts
├── tests/
│   ├── unit/
│   ├── contract/
│   └── integration/
├── package.json
├── tsconfig.json
├── README.md
└── CHANGELOG.md
```

### 21.2 目录按需使用

并非所有 Package 都必须包含上述全部目录。

例如：

- `@uxq/core` 可能不需要 application 或 adapters。
- `@uxq/browser` 可能重点采用 adapters 和 runtime。
- `@uxq/contracts` 可能重点采用 generated、validators 和 types。
- `@uxq/scoring` 可能重点采用 domain、calculation 和 validation。

### 21.3 避免模板化膨胀

不得为了保持目录整齐，给所有 Package 强制创建没有实际意义的空目录和抽象层。

### 21.4 README

每个重要 Package 应有 README，说明：

- 领域职责。
- 非职责。
- Public API。
- 依赖关系。
- 使用方式。
- 测试方式。
- 版本状态。

---

## 22. 架构变更治理

### 22.1 需要 ADR 的变更

以下情况必须提交架构决策记录：

- 新增领域 Package。
- 合并或拆分 Package。
- 修改依赖层级。
- 引入基础设施依赖。
- 修改 Core 或 Contracts 的职责。
- 改变 Execution 组合边界。
- 调整公共 API。
- 新增跨包协议。
- 修改 Schema Source of Truth。
- 修改主要构建和模块解析策略。

### 22.2 影响分析

必须分析：

- 直接消费者。
- 间接消费者。
- Public API。
- 构建顺序。
- 测试覆盖。
- 版本兼容性。
- 运行时行为。
- 发布影响。
- 回滚方式。

### 22.3 最小变更

不得以架构改进为由同时大范围重命名、移动目录、改变业务逻辑和重写测试。

应将风险较大的改变拆成独立迁移阶段。

### 22.4 例外决策

确实需要违反依赖方向时，必须：

- 说明原因。
- 明确影响。
- 设置到期时间。
- 提供替代方案。
- 审批并记录。
- 后续消除例外。

### 22.5 现状与目标差距

每次架构变更应记录：

- Existing State。
- Target State。
- Gap。
- Migration Step。
- Verification Evidence。

不能直接把目标结构覆盖到现有工程说明中，造成现状与目标混淆。

---

## 23. 实施分阶段计划

### Phase 1：Package Inventory 与架构盘点

交付：

- Package Registry。
- Package Responsibility Matrix。
- Package Manifest Audit。
- Source Dependency Graph。
- Runtime Dependency Graph。
- Build Dependency Graph。
- Current Architecture Report。

完成标准：

能够准确说明当前每个 Package 的职责、消费者和依赖关系。

### Phase 2：依赖层级治理

交付：

- Layer Definitions。
- Allowed Dependency Rules。
- Forbidden Dependency Rules。
- Dependency Exception Registry。
- Circular Dependency Tests。
- Deep Import Tests。

完成标准：

现有依赖图符合批准的依赖边界，或所有偏差都有迁移记录。

### Phase 3：领域与 Adapter 解耦

交付：

- Task Execution Ports。
- Browser Observation Ports。
- Adapter Implementations。
- Execution Composition Registration。
- Adapter Mock Tests。

完成标准：

领域核心不再依赖 Playwright 具体运行时对象。

对现有 `@uxq/tasks` 与 `@uxq/browser` 依赖关系完成明确审查及必要调整。

### Phase 4：Public API 与 Contracts 治理

交付：

- Public Export Registry。
- Public API Tests。
- Schema Source of Truth。
- Contract Generation Pipeline。
- Contract Compatibility Tests。
- Internal Import Restrictions。

完成标准：

包间通信通过稳定 API 和契约实现，内部目录不再成为隐式公共接口。

### Phase 5：架构自动化门禁

交付：

- Architecture Rules File。
- Dependency Graph Generator。
- Import Boundary Analyzer。
- Cycle Detection。
- Architecture CI Gates。
- Architecture Report。

完成标准：

新增违规依赖或边界泄漏能够被 CI 自动识别并阻断。

### Phase 6：长期 Package 演进治理

交付：

- Package Lifecycle。
- Package Version Policy。
- Package Ownership Metadata。
- API Deprecation Policy。
- Dependency Health Report。
- Package Evolution Review。

完成标准：

Package 可以依据明确规则独立演进和维护，不因新增 UX 能力而持续扩大耦合。

---

## 24. 实施优先级

### P0：基础架构边界

1. Package Inventory。
2. 真实依赖图。
3. Core 与 Contracts 边界。
4. Execution Composition Root。
5. Browser Adapter 隔离。
6. Circular Dependency 检测。

### P1：跨包接口治理

1. Public API。
2. 禁止 Deep Import。
3. Workspace Dependency 规范。
4. Schema 生成治理。
5. Domain Model 与 DTO 分离。
6. Package 独立构建。

### P2：自动化架构治理

1. Layer Rule。
2. AST Import Analysis。
3. Architecture CI Gate。
4. Public API Diff。
5. Dependency Exception 管理。
6. Architecture Report。

### P3：产品化工程准备

1. Package Release Boundary。
2. Package Lifecycle。
3. Public API Stability。
4. Dependency Health。
5. Package Ownership。
6. 长期版本治理。

---

## 25. 最终验收标准

| 编号   | 验收项                 | 验收要求                               |
| ------ | ---------------------- | -------------------------------------- |
| ARC-01 | Package Inventory      | 所有 Workspace Package 均被登记        |
| ARC-02 | Package Responsibility | 每个 Package 均有明确职责              |
| ARC-03 | Layer Architecture     | 五层架构职责明确                       |
| ARC-04 | Dependency Direction   | 所有正式依赖符合批准方向               |
| ARC-05 | Core Isolation         | Core 不依赖领域和基础设施              |
| ARC-06 | Contracts Isolation    | Contracts 不依赖应用及基础设施         |
| ARC-07 | Browser Isolation      | Playwright 限制在 Browser Adapter      |
| ARC-08 | Execution Boundary     | Execution 负责组合，不被领域包反向依赖 |
| ARC-09 | Package API            | 每个 Package 具有明确公共导出          |
| ARC-10 | Deep Import            | 禁止跨包内部路径导入                   |
| ARC-11 | Circular Dependency    | 不存在未经批准的循环依赖               |
| ARC-12 | Manifest Integrity     | Workspace Manifest 完整合法            |
| ARC-13 | Schema Governance      | 契约具有唯一权威来源                   |
| ARC-14 | Domain/DTO Separation  | 领域模型与交换模型明确分离             |
| ARC-15 | Adapter Ports          | 可替换基础设施通过端口接入             |
| ARC-16 | Package Build          | 可构建 Package 能独立构建              |
| ARC-17 | Package Typecheck      | 包级类型检查通过                       |
| ARC-18 | Package Test           | 包级测试能够独立执行                   |
| ARC-19 | Architecture Tests     | 架构边界由自动化测试保护               |
| ARC-20 | Dependency Exceptions  | 依赖例外均有依据和有效期               |
| ARC-21 | Architecture Report    | 可以生成依赖与边界审计报告             |
| ARC-22 | Change Governance      | 重大架构变化有 ADR 和回滚策略          |

验收必须基于实际源码、Package Manifest、构建测试和架构验证结果。

仅在文档中定义了正确的架构，不代表工程已经符合。

---

## 26. 最终规范要求

UXQ Package Architecture 必须遵循：

1. Package 边界优先依据领域职责建立。
2. Core 必须保持技术和领域中立。
3. Contracts 必须聚焦稳定契约。
4. Domain Package 不得依赖 Application。
5. Domain Package 不得直接依赖具体基础设施实现。
6. Browser 必须作为可替换基础设施适配器治理。
7. Execution 必须承担组合根与运行时编排职责。
8. Applications 必须位于消费端。
9. External Integrations 不得污染核心领域。
10. 跨包调用必须经过 Public API。
11. 禁止跨包深层导入。
12. 禁止循环依赖。
13. 每个 Package 必须有清楚的职责说明。
14. Package 不应因文件数量或目录整齐而被机械拆分。
15. 每个 Package 必须明确运行时与开发依赖。
16. Schema Source of Truth 必须明确。
17. 生成代码不得手工维护。
18. 领域模型、DTO 和持久化模型必须合理分离。
19. Public API 必须经过兼容性审查。
20. 重要依赖变化必须进行影响分析。
21. 架构边界必须通过自动化测试保护。
22. Dependency Exception 必须有期限和清理计划。
23. Workspace Build 必须避免循环和不受控的重复生成。
24. 历史 Package 迁移必须具有明确的阶段和验证证据。
25. 当前架构事实与目标架构建议必须分开记录。

### 最终目标

建立一套具有明确领域边界、稳定依赖方向、基础设施可替换性和自动化架构治理能力的 UXQ Package Architecture。

使 UXQ 能够回答：

- 每个 Package 为什么存在？
- 每个 Package 负责什么、不负责什么？
- 哪些 Package 属于领域核心？
- 哪些 Package 属于基础设施适配器？
- 哪些 Package 负责流程编排？
- 应用如何组合领域能力？
- 跨包接口应该放在哪里？
- 哪些依赖是合法的？
- 哪些依赖会破坏架构边界？
- 如何防止循环依赖和内部 API 泄漏？
- 如何保证 Schema 与 TypeScript Contract 一致？
- 如何让 Package 独立构建和测试？
- 如何将架构原则转化为 CI 阻断规则？
- 如何在持续增加 UX 能力时避免 Monorepo 退化为紧耦合代码集合？

**最终目标：让 UXQ 的 Monorepo 从多个独立目录的集合，演进为具有明确领域边界、单向依赖、可替换适配器、稳定公共契约和可自动验证架构约束的工程体系，使每一个 Package 都成为可理解、可测试、可演进和可治理的架构单元。**

---

**文档结束**
