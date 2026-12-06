# UXQ-IMP-03-06：UXQ 性能容量与规模化测试规范

**文档编号**：UXQ-IMP-03-06  
**文档名称**：UXQ 性能容量与规模化测试规范  
**英文名称**：UXQ Performance, Capacity and Scalability Testing Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：性能架构规范 / 容量管理规范 / 规模化测试规范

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
- UXQ-IMP-03-04：UX Quality Dashboard 与治理流程规范
- UXQ-IMP-03-05：UXQ 版本发布与兼容性治理规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 的主要工作负载不同于普通 Web 应用。

一个完整的 UX Evaluation 可能同时涉及：

- 多个产品和评价范围。
- 多个页面与用户任务。
- 多个浏览器 Context。
- 多个 Measurement Provider。
- 大量 DOM Observation。
- 截图和 Trace 等 Evidence Artifact。
- 可访问性与视觉分析。
- 规则计算。
- 评分聚合。
- AI 辅助诊断。
- 回归比较。
- 报告生成。
- Dashboard 查询和历史趋势分析。

这些能力在小规模评价中可能表现正常，但随着评价任务、页面数量、Evidence 数量、并发用户和扩展 Provider 增长，可能产生新的系统瓶颈。

例如：

1. 多个 Browser Context 同时启动，导致内存快速增长。
2. 浏览器进程崩溃导致关联 Evaluation 全部失败。
3. 大量截图和 Trace 导致磁盘或对象存储压力。
4. DOM 采集结果过大，造成序列化和传输成本增加。
5. Measurement Provider 阻塞执行队列。
6. 扩展任务缺乏资源限制，影响其他任务。
7. AI Provider 响应缓慢，导致 Evaluation Pipeline 长时间占用资源。
8. Dashboard 查询历史数据时扫描大量原始 Evidence。
9. 长时间执行任务缺乏取消和清理机制。
10. 重试机制引发重复执行和资源放大。
11. 数据库写入竞争导致 Evidence 和 Evaluation 状态不一致。
12. 单次执行正常，但长期运行后出现内存泄漏。
13. CI 中并行测试过多，造成测试环境资源竞争。
14. 系统吞吐量增长后，排队时间远高于真正执行时间。

因此，UXQ 必须建立覆盖单次执行、并发运行、持续负载和规模化使用的性能治理体系。

### 1.2 规范目标

本规范统一定义：

1. Performance Architecture。
2. Evaluation Throughput。
3. Browser Execution Capacity。
4. Concurrent Evaluation。
5. Task Scheduling。
6. Resource Isolation。
7. CPU and Memory Management。
8. Network and I/O Management。
9. Evidence Storage Capacity。
10. Database Capacity。
11. Dashboard Query Performance。
12. AI Provider Capacity。
13. Extension Resource Governance。
14. Load Testing。
15. Stress Testing。
16. Spike Testing。
17. Endurance Testing。
18. Performance Regression。
19. Capacity Planning。
20. Scalability Validation。
21. Resource Budget。
22. Operational Observability。

### 1.3 核心目标

建立一套能够支持 UXQ 从小规模本地评价扩展到多产品、多任务、多用户和长期运行环境的性能与容量治理体系。

### 1.4 设计原则

**性能优化不能破坏评价可信度。**

例如：

- 不能为了提高吞吐量而跳过必要的 Measurement。
- 不能为了缩短执行时间而忽略 Evidence。
- 不能为了节省资源而将无效测量标记为成功。
- 不能为了提升缓存命中率而混用不同版本的 ScoringPolicy。
- 不能为了减少浏览器资源而使用不满足测量条件的页面复用策略。
- 不能为了加快 Dashboard 查询而混淆不同 Calibration Profile 的历史结果。

### 1.5 适用范围

适用于：

- 本地 CLI 执行。
- 浏览器自动化评价。
- 多任务并发执行。
- 多产品批量评价。
- CI/CD 自动化评价。
- 扩展 Provider 执行。
- AI 诊断。
- Evidence 管理。
- Dashboard 查询。
- 长期运行服务。
- 大规模历史数据分析。

---

## 2. 性能治理总体模型

### 2.1 性能指标的层次

UXQ 必须区分四类性能指标。

#### 系统性能

关注：

- CPU。
- Memory。
- Disk I/O。
- Network I/O。
- Process Count。
- File Descriptor。
- Event Loop。
- Storage Throughput。

#### 执行性能

关注：

- Evaluation Duration。
- Task Execution Duration。
- Browser Launch Duration。
- Measurement Duration。
- Scoring Duration。
- AI Diagnosis Duration。
- Evidence Processing Duration。

#### 容量性能

关注：

- Concurrent Evaluation。
- Active Browser Context。
- Pending Task。
- Evidence Storage Capacity。
- Provider Concurrency。
- Query Concurrency。
- Throughput。

#### 服务质量

关注：

- Success Rate。
- Failure Rate。
- Timeout Rate。
- Queue Wait Time。
- Resource Exhaustion。
- Retry Rate。
- Data Integrity。
- Result Completeness。

### 2.2 性能不等于速度

UXQ 的性能评价不能只使用平均执行时间。

还必须考虑：

- P50。
- P90。
- P95。
- P99。
- Maximum。
- Variance。
- Success Rate。
- Resource Consumption。

### 2.3 性能与测量正确性分离

一个 Measurement Provider 运行得更快，不意味着其测量更准确。

性能改进必须同时满足：

- 结果语义不变，或语义变化已经版本化。
- 测量有效性不降低。
- Evidence 完整性不降低。
- 结果可复现性不被破坏。
- 评分结果不出现未经解释的偏差。

### 2.4 性能预算

UXQ 应为不同工作负载定义 Performance Budget。

不能为整个系统设置一个通用执行时间上限。

例如：

- 浏览器页面采集。
- 截图处理。
- 大型 Evidence 导入。
- AI 多轮诊断。
- Dashboard 趋势查询。

它们的资源特征和时间要求不同。

### 2.5 容量管理

容量管理必须同时考虑：

- 峰值负载。
- 稳态负载。
- 资源消耗。
- 等待时间。
- 恢复能力。
- 数据增长。
- 故障隔离。

### 2.6 容量规划原则

不能简单通过增加并发数获得更高吞吐量。

必须先确定系统当前瓶颈和资源上限，再计算合理并发容量。

---

## 3. UXQ Performance Architecture

### 3.1 性能架构分层

建议建立以下逻辑层：

```text
┌───────────────────────────────────────┐
│           Application Layer           │
│ CLI / Inspector / Dashboard           │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│       Evaluation Orchestration        │
│ Scheduling / Pipeline / Concurrency   │
└───────────────────┬───────────────────┘
                    |
       +------------+-------------+
       |            |             |
       v            v             v
┌────────────┐ ┌───────────┐ ┌────────────┐
│ Browser    │ │ Measurement│ │ AI Runtime │
│ Runtime    │ │ Providers  │ │ Providers  │
└─────┬──────┘ └─────┬─────┘ └─────┬──────┘
      |              |             |
      +--------------+-------------+
                     |
                     v
┌───────────────────────────────────────┐
│          Resource Management          │
│ CPU / Memory / IO / Network / Storage │
└───────────────────┬───────────────────┘
                    |
                    v
┌───────────────────────────────────────┐
│            Data Services              │
│ Evidence / Database / Object Storage  │
└───────────────────────────────────────┘
```

### 3.2 Application Layer

负责用户请求和展示。

不得在 UI 线程或同步 HTTP 请求生命周期中执行长时间 Evaluation。

### 3.3 Evaluation Orchestration

负责：

- 任务提交。
- 队列管理。
- 并发控制。
- 执行调度。
- 取消传播。
- 超时管理。
- 执行状态管理。
- 资源预算分配。

### 3.4 Browser Runtime

负责：

- Browser Process。
- Browser Context。
- Page。
- Navigation。
- DOM Observation。
- Interaction。
- Screenshot。
- Trace。

### 3.5 Measurement Providers

负责根据 Measurement Protocol 执行测量。

可以使用浏览器、文件、研究数据或外部服务。

### 3.6 AI Runtime

负责：

- 模型调用。
- Context Assembly。
- Tool Call。
- Provider Routing。
- Token Budget。
- AI Task 生命周期。

### 3.7 Resource Management

负责资源监测、限额、隔离和回收。

### 3.8 Data Services

负责：

- Evidence Storage。
- Metadata Storage。
- Evaluation Result。
- Snapshot。
- Historical Query。

### 3.9 组件隔离

资源消耗较大的组件应具有独立执行边界。

尤其是：

- Browser Execution。
- AI Provider。
- 大型 Evidence Transformation。
- 批量报告生成。

不能让这些任务无约束地占用核心调度线程。

---

## 4. Evaluation Throughput 执行吞吐量

### 4.1 定义

Evaluation Throughput 用于衡量单位时间内系统能够完成多少有效评价工作。

需要区分：

- Submitted Throughput。
- Started Throughput。
- Completed Throughput。
- Successful Throughput。
- Validated Throughput。

提交任务数量不等于成功完成的有效评价数量。

### 4.2 吞吐量单位

可根据实际业务使用：

- Evaluations / Hour。
- Evaluations / Day。
- Pages / Minute。
- Tasks / Minute。
- Measurements / Second。
- Evidence Artifacts / Minute。

必须说明统计范围和成功条件。

### 4.3 核心指标

| 指标                 | 含义                 |
| -------------------- | -------------------- |
| Submission Rate      | 任务提交速率         |
| Start Rate           | 任务启动速率         |
| Completion Rate      | 任务完成速率         |
| Success Rate         | 成功任务比例         |
| Effective Throughput | 有效结果完成速率     |
| Queue Wait Time      | 任务排队时间         |
| Execution Duration   | 实际执行时间         |
| End-to-End Duration  | 从提交到完成的总时间 |

### 4.4 End-to-End Duration

建议统一定义：

\[
T_{end-to-end}=T_{queue}+T_{execution}+T_{finalization}
\]

其中：

- \(T_{queue}\)：排队等待时间。
- \(T_{execution}\)：主要执行时间。
- \(T_{finalization}\)：结果验证、持久化和快照生成时间。

不能将排队时间隐藏在执行时间之外而误导系统性能判断。

### 4.5 分阶段耗时

Evaluation 应记录主要阶段的耗时：

- Initialization。
- Browser Preparation。
- Task Execution。
- Measurement。
- Rule Evaluation。
- Evidence Processing。
- Scoring。
- Diagnostic。
- Reporting。
- Snapshot Finalization。

每个阶段应提供自己的计时数据。

### 4.6 吞吐量瓶颈

吞吐量应按主要资源限制分析。

例如：

- Browser CPU-bound。
- Browser Memory-bound。
- Evidence I/O-bound。
- Database-bound。
- AI Provider Rate-limited。
- Network-bound。

不能只通过总体执行时间推测瓶颈。

### 4.7 资源利用率与吞吐量

资源利用率提升不一定总是好事。

如果 CPU 长期接近饱和，可能导致 P95 和 P99 延迟明显增加。

需要同时观察：

- 吞吐量。
- 延迟分布。
- 成功率。
- 资源余量。

### 4.8 有效吞吐量

只有通过既定有效性和完整性检查的 Measurement Result，才可以计入对应有效测量吞吐量。

不能把失败任务和不完整结果当作有效完成。

---

## 5. Concurrent Evaluation 并发评价模型

### 5.1 目标

支持多个 Evaluation 同时执行，同时避免资源竞争导致系统不稳定。

### 5.2 并发层级

UXQ 应明确区分：

- Concurrent Evaluation。
- Concurrent Task。
- Concurrent Browser。
- Concurrent Browser Context。
- Concurrent Page。
- Concurrent Measurement。
- Concurrent Provider Execution。
- Concurrent AI Request。

这些并发数量不能简单视为相等。

### 5.3 并发关系

一个 Evaluation 可能包含多个 Task。

一个 Task 可能包含多个 Page 或 Measurement。

因此：

```text
Evaluation
   |
   +---- Task A
   |       |
   |       +---- Page
   |       +---- Measurement
   |
   +---- Task B
   |       |
   |       +---- Page
   |       +---- Measurement
   |
   +---- Task C
           |
           +---- Evidence
           +---- Rule Evaluation
```

并发控制必须明确各层级限制。

### 5.4 Evaluation Concurrency

定义同一时刻可以运行的 Evaluation 数量。

需要考虑：

- 总资源。
- Evaluation 类型。
- Browser 需求。
- Provider 限制。
- 用户或项目配额。
- 系统保留容量。

### 5.5 Browser Concurrency

Browser Concurrency 必须单独限制。

不能假设启动更多浏览器总能提高执行吞吐量。

### 5.6 Context Concurrency

Browser Context 的并发数也需要管理。

不同 Context 可能共享 Browser Process 的部分资源，但不代表完全隔离。

### 5.7 Page Concurrency

同一个 Context 中的多个 Page 可能互相影响：

- 内存。
- CPU。
- 页面生命周期。
- 缓存。
- 认证状态。
- 网络连接。

需要根据测量方案确定是否允许 Page 并行。

### 5.8 Provider Concurrency

不同 Provider 可能具有不同并发能力。

例如：

- 本地 CPU 密集型 Provider。
- 外部 AI 服务。
- 受限速保护的第三方 API。
- 数据库写入 Provider。

每个 Provider 必须具有独立的 Concurrency Policy。

### 5.9 分层并发限制

建议建立：

- Global Concurrency Limit。
- Queue Concurrency Limit。
- Browser Pool Limit。
- Provider Limit。
- Per-Evaluation Limit。
- Per-Workspace Limit。
- Per-User Limit（多用户部署时）。

### 5.10 并发公平性

系统应防止单个大型 Evaluation 长时间占据全部执行资源。

可以采用：

- Weighted Fair Scheduling。
- Priority Queue。
- Per-Workspace Quota。
- Per-Task Resource Budget。

调度规则必须确定性且可审计。

### 5.11 超限处理

超过容量时应采用：

- QUEUED。
- REJECTED。
- THROTTLED。
- DEGRADED。

不能无约束地接受所有任务并无限增长内存队列。

---

## 6. Task Scheduling 任务调度

### 6.1 核心职责

Task Scheduler 负责任务接收、排序、分配、执行和恢复。

### 6.2 调度状态

建议支持：

- CREATED。
- QUEUED。
- SCHEDULED。
- RUNNING。
- WAITING_FOR_RESOURCE。
- RETRYING。
- COMPLETED。
- FAILED。
- CANCELLED。
- TIMED_OUT。
- BLOCKED。

状态变化必须具有明确事件记录。

### 6.3 队列分类

可以按工作类型建立独立队列：

| Queue             | 任务类型       |
| ----------------- | -------------- |
| EVALUATION_QUEUE  | 完整评价任务   |
| BROWSER_QUEUE     | 浏览器执行     |
| MEASUREMENT_QUEUE | 测量任务       |
| EVIDENCE_QUEUE    | 证据处理       |
| AI_QUEUE          | AI 分析        |
| REPORT_QUEUE      | 报告生成       |
| MAINTENANCE_QUEUE | 数据整理和维护 |

是否使用独立物理队列，应根据部署规模决定。

小规模本地运行可以使用逻辑队列。

### 6.4 优先级

建议支持：

- INTERACTIVE。
- HIGH。
- NORMAL。
- LOW。
- BACKGROUND。

优先级必须经过策略管理。

不能让每个用户或 Extension 任意设置最高优先级。

### 6.5 Aging

为避免低优先级任务长期饥饿，可以使用等待时间补偿机制。

### 6.6 排队时间

必须监控每种任务的：

- Queue Depth。
- Queue Wait Time。
- Oldest Task Age。
- Rejected Count。
- Retry Count。

### 6.7 Backpressure

当下游处理能力不足时，系统必须限制上游继续提交。

例如：

Evidence Storage 已达到写入容量时，应限制新的 Evidence-heavy Evaluation。

不能无限积累待保存数据。

### 6.8 任务取消

取消必须能够传播到：

- Task。
- Browser Execution。
- Measurement Provider。
- AI Request（Provider 支持时）。
- Evidence Processing。

取消后需要执行资源清理。

### 6.9 超时

必须区分：

- Queue Timeout。
- Initialization Timeout。
- Execution Timeout。
- Provider Timeout。
- Finalization Timeout。
- Overall Evaluation Timeout。

超时必须按任务阶段定义。

### 6.10 重试

重试策略必须考虑：

- 是否幂等。
- 是否已经产生副作用。
- 是否已经写入 Evidence。
- 是否已经创建正式结果。
- 是否具备 Idempotency Key。

不得对所有失败一律无限重试。

### 6.11 Retry Budget

建议设置任务级 Retry Budget。

超出预算后转为失败或人工处理。

### 6.12 死信任务

多进程或持久化任务队列可以支持 Dead Letter Queue。

无法恢复的任务应保留：

- 原始任务 ID。
- 失败原因。
- 最后执行阶段。
- 重试历史。
- 相关资源引用。

---

## 7. Browser Execution Capacity 浏览器容量治理

### 7.1 核心定位

Browser Runtime 是 UXQ 的高资源消耗组件之一。

必须对其生命周期、并发和资源使用单独治理。

### 7.2 Browser Pool

可以采用 Browser Pool 复用浏览器进程，以减少重复启动成本。

但复用必须符合：

- 安全隔离。
- 认证隔离。
- 网络策略。
- 测量上下文。
- 页面状态清理。
- 资源回收。

### 7.3 Browser Context 隔离

不同 Evaluation 应根据安全和数据隔离要求使用独立 Context。

不能为了减少浏览器资源而不加区分地共享 Cookie、Local Storage 和认证状态。

### 7.4 Page 生命周期

每个 Page 必须有明确生命周期。

执行结束后应：

- 保存必要证据。
- 停止无用任务。
- 释放页面资源。
- 清理订阅与监听器。
- 处理下载和临时文件。

### 7.5 Browser Crash

Browser Process 异常退出时，应：

- 识别受影响的 Evaluation。
- 保存已成功持久化的 Evidence。
- 标记未完成操作。
- 清理残留资源。
- 根据执行阶段决定是否重试。

不能把 Browser Crash 解释为 UX 测量结果。

### 7.6 Browser Recycling

长时间运行的 Browser Process 应具备回收策略。

可以根据：

- 运行时间。
- 页面数量。
- 内存增长。
- Context 数量。
- 崩溃历史。

决定回收。

### 7.7 Browser Resource Budget

建议分别限制：

- Active Browser Process。
- Active Browser Context。
- Active Page。
- Browser Memory。
- Navigation Timeout。
- Page Operation Timeout。
- Trace Size。
- Screenshot Size。

### 7.8 浏览器与执行环境

以下环境因素必须记录：

- Browser Version。
- Launch Flags。
- Headless Mode。
- Device Profile。
- Viewport。
- Locale。
- Network Profile。
- Operating System。

否则不同执行环境的结果可能不可直接比较。

### 7.9 浏览器复用与可复现性

复用策略不能改变：

- Cookie。
- Storage。
- Service Worker 状态。
- Cache。
- 当前页面状态。
- 网络代理配置。

如果复用影响测量语义，应使用新的环境 Profile 或独立执行模式。

### 7.10 浏览器安全

所有 Browser Execution 继续遵循 UXQ-IMP-01-05。

资源优化不得绕过：

- Origin Allowlist。
- Egress Policy。
- Redirect Control。
- Private Network Restrictions。
- Side Effect Restrictions。

---

## 8. Resource Isolation 资源隔离

### 8.1 目标

避免一个高资源任务导致整个 UXQ Runtime 变得不可用。

### 8.2 隔离层次

建议至少考虑：

- Evaluation Isolation。
- Task Isolation。
- Provider Isolation。
- Browser Isolation。
- Extension Isolation。
- AI Request Isolation。

### 8.3 Evaluation Isolation

不同 Evaluation 应有独立执行上下文和资源预算。

### 8.4 Provider Isolation

Provider 之间应有独立并发和超时控制。

### 8.5 Extension Isolation

遵循 UXQ-IMP-03-02。

不能允许第三方 Provider 无限占用 CPU 和内存。

### 8.6 CPU 隔离

对于 CPU 密集型任务，可以使用 Worker Thread、独立进程或任务池。

具体方式应根据：

- CPU 密集程度。
- 数据传输开销。
- 执行时间。
- 隔离要求。

确定。

### 8.7 Memory Isolation

需要避免一个大型页面或异常 Evidence 处理占用全部进程内存。

可以限制：

- 输入大小。
- 输出大小。
- 单任务处理量。
- 并发数。
- 缓存容量。

### 8.8 I/O 隔离

大文件读取、截图写入和报告生成应避免阻塞其他关键任务。

### 8.9 故障隔离

单个 Provider 失败不应自动使所有无关 Provider 失败。

### 8.10 Circuit Breaker

对于依赖外部服务的 Provider，可以采用 Circuit Breaker。

状态可以包括：

- CLOSED。
- OPEN。
- HALF_OPEN。

但 Circuit Breaker 只能控制失败传播，不能把失败结果当作成功。

### 8.11 Degraded Mode

当非关键能力不可用时，可以允许执行进入降级模式。

必须明确：

- 缺少什么能力。
- 影响哪些 Metric。
- 哪些结果被阻断。
- 哪些结果仍可使用。
- 覆盖率如何变化。

不能静默跳过必要测量。

---

## 9. CPU 与 Event Loop 管理

### 9.1 主要风险

UXQ 中可能存在 CPU 密集型操作：

- DOM 大规模分析。
- 颜色空间转换。
- 图像处理。
- 大型截图差异分析。
- 几何计算。
- JSON 序列化。
- Evidence Hash。
- 大型报告生成。
- 统计分析。

### 9.2 Event Loop

Node.js Event Loop 不应被长时间 CPU 计算阻塞。

### 9.3 CPU Profile

应能够采集或分析：

- CPU Usage。
- Hot Function。
- Event Loop Delay。
- Worker Utilization。
- Process CPU Time。

### 9.4 Worker Pool

对于适合并行计算的任务，可以使用 Worker Pool。

但不能为所有小任务都创建独立 Worker。

需要衡量任务分发和数据复制成本。

### 9.5 任务分类

可以将 Provider 标记为：

- CPU_BOUND。
- IO_BOUND。
- BROWSER_BOUND。
- EXTERNAL_SERVICE_BOUND。
- MIXED。

调度器可以据此使用不同并发策略。

### 9.6 Event Loop Delay

必须监控 Event Loop Delay。

对于 CLI 或本地长任务，如果 Event Loop 被阻塞，可能造成：

- 取消信号延迟。
- 超时控制失效。
- 日志输出积压。
- Browser Event 处理延迟。

### 9.7 CPU Budget

可为不同任务类型配置 CPU 预算。

预算超限时：

- 降低并发。
- 暂停低优先级任务。
- 终止超限任务。
- 产生资源告警。

实际动作由部署策略决定。

---

## 10. Memory Management 内存治理

### 10.1 目标

控制长期运行过程中的内存增长和资源泄漏。

### 10.2 主要内存对象

需要关注：

- Browser Process。
- Browser Context。
- Page。
- DOM Tree。
- Accessibility Tree。
- Screenshot Buffer。
- Trace Buffer。
- Evidence Buffer。
- JSON Object。
- AI Context。
- Dashboard Projection。
- Cache。
- Task Queue。

### 10.3 大对象管理

大型 Artifact 不应在所有处理阶段都完整加载到内存。

应考虑：

- Streaming。
- Chunked Processing。
- Temporary File。
- Object Storage Reference。
- Lazy Loading。
- Bounded Buffer。

### 10.4 DOM 数据处理

对大型 DOM Observation，应避免反复创建多个完整副本。

可以通过：

- 局部提取。
- 结构化摘要。
- 分块处理。
- 按需查询。

减少重复内存使用。

### 10.5 Screenshot Buffer

截图处理完成后，应及时释放无用 Buffer。

需要检查图像解码、压缩和转换过程是否产生多个大尺寸副本。

### 10.6 Memory Leak Detection

持续运行测试应监控：

- Heap Used。
- RSS。
- External Memory。
- ArrayBuffer Memory。
- Browser Process Memory。
- Active Resource Count。

### 10.7 泄漏判定

不能仅凭一次内存上涨判断存在泄漏。

需要观察：

- 任务结束后的内存回收。
- 多轮执行后的增长趋势。
- 稳定负载下的内存平台。
- GC 后的存活对象。
- Browser Context 释放情况。

### 10.8 Memory Budget

应为：

- Runtime。
- Browser。
- Provider。
- Single Evaluation。
- AI Context。
- Evidence Processing。

分别制定预算。

### 10.9 内存超限

当单任务或全局内存接近限制时，应能够：

- 限制新任务。
- 降低并发。
- 终止可恢复任务。
- 回收 Browser。
- 产生明确故障记录。

不能等待操作系统直接终止整个进程。

---

## 11. Network 与 I/O 性能

### 11.1 Network 管理

网络相关任务应分别监控：

- DNS Resolution。
- Connection Time。
- TLS Handshake。
- Request Duration。
- Response Transfer。
- Retries。
- Timeouts。
- Rate Limits。

### 11.2 外部服务限速

对模型 Provider 和第三方系统，需要支持：

- Per-Provider Concurrency。
- Request Rate Limit。
- Token Limit。
- Backoff。
- Retry Budget。

### 11.3 重试策略

重试应采用明确的退避策略。

不能通过高频重试加剧下游服务拥堵。

### 11.4 I/O 分类

区分：

- Disk Read。
- Disk Write。
- Object Storage Upload。
- Object Storage Download。
- Database Read。
- Database Write。
- Inter-Process Communication。

### 11.5 流式处理

对于大型 Evidence 和报告，应优先评估流式处理。

避免将大文件以多个中间对象重复序列化。

### 11.6 背压

存储服务写入速度不足时，应对 Evidence Pipeline 施加背压。

不能将所有待上传 Artifact 永久保留在内存。

### 11.7 临时文件

临时文件必须具有：

- 明确创建者。
- 生命周期。
- 清理规则。
- 容量限制。
- 故障恢复策略。

### 11.8 文件句柄

长期运行环境应监控 File Descriptor 和相关资源数量。

确保 Browser、Storage 和日志资源在结束后正确释放。

---

## 12. Evidence Storage Capacity 证据存储容量

### 12.1 容量特点

Evidence 是 UXQ 中重要的数据增长来源。

不同 Evidence 类型存储成本差异很大。

例如：

- JSON Measurement Result。
- DOM Snapshot。
- Accessibility Tree。
- Screenshot。
- Video。
- Browser Trace。
- Network Archive。
- User Research Artifact。

### 12.2 分离元数据与 Artifact

建议区分：

**Evidence Metadata**

存储：

- Evidence ID。
- Source。
- Collection。
- Provenance。
- Validation。
- Classification。
- Relationships。

**Evidence Artifact**

存储：

- 原始文件。
- 大型内容。
- 截图。
- Trace。
- Video。
- 其他二进制资源。

### 12.3 存储适配

继续使用 UXQ-IMP-02-03 定义的 Storage Adapter。

可以支持：

- Local Storage。
- Database Storage。
- Object Storage。
- External Artifact Reference。

### 12.4 存储策略

不同 Evidence 类型可以采用不同存储策略。

不能因为某种存储方式便宜，就改变原始 Evidence 的内容语义。

### 12.5 Artifact 大小限制

必须定义：

- Single Artifact Max Size。
- Evaluation Max Evidence Size。
- Upload Max Size。
- Download Max Size。
- Temporary Buffer Limit。

### 12.6 压缩

可以对适当 Artifact 使用压缩。

但应记录：

- 原始格式。
- 压缩格式。
- 原始大小。
- 压缩后大小。
- 压缩算法。
- 内容摘要。

压缩不能造成不可逆的信息损失，除非它属于被明确声明的派生转换。

### 12.7 去重

对于内容完全一致的 Artifact，可以使用内容寻址或哈希辅助去重。

但必须区分：

- Artifact Identity。
- Evidence Identity。
- Provenance Identity。

两个 Evidence 可以引用同一物理 Artifact，但仍然具有不同的采集上下文和业务含义。

### 12.8 去重边界

不能只根据文件名或文件大小判断两个 Artifact 完全相同。

### 12.9 保留策略

应支持：

- TEMPORARY。
- STANDARD。
- EXTENDED。
- LONG_TERM。
- LEGAL_HOLD。

保留期限由部署和业务政策决定。

### 12.10 删除与归档

删除、归档和脱敏操作必须记录审计信息。

不能因为文件存储容量紧张就自动删除尚未满足保留要求的 Evidence。

### 12.11 存储增长监控

至少监控：

- Total Artifact Count。
- Total Storage Size。
- Daily Growth。
- Average Artifact Size。
- Largest Artifact。
- Storage Utilization。
- Upload Failure Rate。
- Download Latency。
- Expired Artifact Count。

### 12.12 容量规划

应分别估算：

- Metadata Storage。
- Evidence Storage。
- Temporary Storage。
- Database Index。
- Backup Storage。

不能只计算原始 Evidence 文件大小。

---

## 13. Database Capacity 数据库容量

### 13.1 管理目标

保证 Evaluation、Measurement、Finding、Recommendation 和 Evidence 元数据可以稳定持久化及查询。

### 13.2 主要数据增长对象

包括：

- Evaluation。
- Evaluation Run。
- Evaluation Snapshot。
- Measurement Result。
- Score Result。
- Evidence Metadata。
- Finding。
- Regression Comparison。
- Recommendation。
- Audit Log。
- Dashboard Projection。

### 13.3 事务边界

领域操作应具有明确事务边界。

例如：

创建 Finding 与其必要关系不应形成无法判断的半完成状态。

### 13.4 大型 Artifact 分离

不建议在需要大规模扩展的场景中将所有截图、视频和 Trace 都直接作为大型数据库字段存储。

优先考虑元数据数据库与 Artifact Storage 分离。

### 13.5 索引

索引应根据实际查询模式建立。

重点考虑：

- Evaluation ID。
- Product ID。
- Snapshot ID。
- Finding Status。
- Severity。
- Created At。
- Evidence ID。
- Metric ID。
- Recommendation Status。

### 13.6 历史查询

历史数据量增加后，应支持：

- 时间范围过滤。
- 服务端分页。
- 按产品分区查询。
- 按 Evaluation Scope 查询。
- 聚合查询。
- 只读报表投影。

### 13.7 大规模聚合

大量历史趋势查询不应每次扫描所有原始 Measurement Result。

可以建立经过版本化的 Summary Projection。

### 13.8 写入竞争

需要测试：

- 多 Evaluation 同时写入。
- 大量 Evidence Metadata 插入。
- Finding 批量创建。
- Dashboard Projection 增量更新。
- 历史趋势聚合。

### 13.9 数据一致性

任何性能优化都不能破坏：

- Reference Integrity。
- Evidence Provenance。
- Evaluation Snapshot。
- Version Reference。
- Finding Lifecycle。

### 13.10 数据库容量监控

至少关注：

- Database Size。
- Table Growth。
- Index Size。
- Query Latency。
- Lock Wait。
- Transaction Duration。
- Connection Pool。
- Slow Query。
- Failed Transaction。

### 13.11 数据库连接池

连接池必须具有明确上限。

不能让并发 Evaluation 数量直接转化为无限数据库连接。

### 13.12 迁移影响

数据库 Schema Migration 必须遵循 UXQ-IMP-03-05。

大规模数据迁移必须独立测试资源消耗和运行时间。

---

## 14. Dashboard Query Performance

### 14.1 目标

保证 Dashboard 在长期数据增长后仍然具有合理查询响应能力。

### 14.2 查询类型

重点关注：

- Overview Query。
- Evaluation List。
- Finding Search。
- Evidence Lookup。
- Regression Comparison。
- Recommendation Queue。
- Historical Trend。
- Benchmark Summary。

### 14.3 读写分离

可以使用 Read Model 或查询投影降低复杂业务查询对领域写入的影响。

### 14.4 投影构建

Projection 必须能够：

- 增量更新。
- 重建。
- 版本化。
- 校验来源。
- 恢复失败处理。

### 14.5 大型列表

Finding、Evidence 和 Evaluation 列表应支持服务端分页。

不能默认一次返回全部历史数据。

### 14.6 趋势查询

可以采用：

- 预聚合。
- 时间窗口分组。
- 采样。
- 缓存。
- 分层数据访问。

采样和聚合必须明确其统计语义。

不能将抽样趋势冒充完整原始记录。

### 14.7 缓存

缓存 Key 必须考虑：

- 用户范围。
- Product。
- Evaluation Scope。
- 数据版本。
- 时间范围。
- 过滤条件。
- 访问权限。

### 14.8 缓存失效

领域对象发生变化时，应采取明确的缓存更新或失效策略。

### 14.9 投影新鲜度

需要监控：

- Projection Lag。
- Last Updated。
- Rebuild Duration。
- Projection Failure Rate。

### 14.10 查询目标

Dashboard 性能目标应按页面类型定义。

例如：

- Overview 首屏。
- Finding 列表。
- Evidence Detail。
- 历史趋势。
- 大型报告查询。

不应把所有查询强制使用一个统一超时目标。

---

## 15. AI Provider Capacity

### 15.1 资源模型

AI Provider 具有独特资源限制：

- Request Rate Limit。
- Token Limit。
- Context Window。
- Concurrent Request。
- Output Limit。
- Provider Latency。
- Provider Cost。

### 15.2 并发策略

每个 AI Provider 必须有独立 Concurrency Policy。

不能将 AI 请求数直接设为 Evaluation 数量。

### 15.3 Token Budget

每次 AI Task 应明确：

- Input Token Budget。
- Output Token Budget。
- Total Token Budget。
- Context Size Budget。
- Tool Call Budget。

### 15.4 Context Optimization

优先使用：

- Context Filtering。
- Evidence Retrieval。
- Evidence Summarization。
- Local Analysis。
- Relevant History Selection。

减少不必要的上下文数据。

### 15.5 AI Queue

AI 任务应与浏览器任务、Evidence 任务具有可区分的队列策略。

AI Provider 响应缓慢时，不应直接阻塞所有 Browser Evaluation。

### 15.6 Rate Limit

收到 Provider Rate Limit 时，应：

- 记录限制信息。
- 进入适当等待。
- 使用受控退避。
- 必要时切换已批准 Provider。
- 保持任务状态可追溯。

### 15.7 Fallback

备用 Model Provider 必须满足对应 Diagnostic Contract。

切换模型后应记录实际 Model ID 和 Version。

### 15.8 预算超限

AI Task 超过预算时，应：

- 限制后续工具调用。
- 返回部分结果。
- 标记 INSUFFICIENT_CONTEXT 或 RESOURCE_LIMITED。
- 保留已产生的可用结果。

不能伪装成完整诊断成功。

### 15.9 AI 成本监控

需要统计：

- Request Count。
- Token Input。
- Token Output。
- Average Cost（适用时）。
- Provider Latency。
- Retry Count。
- Failure Rate。
- Context Truncation。

### 15.10 数据安全

性能优化不得使用未经授权的批量缓存或共享上下文将不同用户的敏感数据混合。

---

## 16. Extension Resource Governance

### 16.1 扩展资源治理

每个 Extension Provider 应具有资源管理策略。

### 16.2 资源类别

包括：

- CPU。
- Memory。
- Execution Time。
- Network。
- File I/O。
- Tool Calls。
- Evidence Output。
- Model Calls。

### 16.3 Provider Budget

可以为 Provider 声明：

- Timeout。
- Maximum Input Size。
- Maximum Output Size。
- Concurrency。
- Retry Budget。
- Resource Class。

### 16.4 不可信 Provider

不可信扩展必须使用更严格资源限制和执行隔离。

### 16.5 资源超限

当 Provider 超限时，应返回明确的 Resource Limit Error。

### 16.6 公平调度

扩展不能通过大量重复任务占用整个执行池。

应考虑 Provider 配额和 Evaluation 级别的公平性。

### 16.7 资源指标

需要按 Provider 记录：

- Executions。
- Execution Duration。
- Failure Rate。
- Resource Usage。
- Timeout。
- Queue Wait。
- Output Volume。

### 16.8 隔离与故障

一个 Provider 资源耗尽，不得自动导致所有 Evaluation 不可用。

---

## 17. Performance Observability 性能可观测性

### 17.1 目标

系统必须能够识别性能瓶颈、容量风险和资源泄漏。

### 17.2 核心观测体系

建议采用：

- Metrics。
- Logs。
- Traces。
- Resource Profiles。
- Execution Events。

### 17.3 Evaluation Trace

每个 Evaluation 应建立 Trace 或等价的执行关联链。

至少能够关联：

- Evaluation。
- Run。
- Task。
- Browser。
- Measurement。
- Provider。
- Evidence。
- AI Task。
- Finalization。

### 17.4 Trace Context

跨进程或跨服务执行时，应传递关联标识。

不能依靠日志文本中的业务名称来拼接执行关系。

### 17.5 核心 Metrics

建议包括：

**调度：**

- `uxq_queue_depth`
- `uxq_queue_wait_seconds`
- `uxq_task_started_total`
- `uxq_task_completed_total`
- `uxq_task_failed_total`

**执行：**

- `uxq_evaluation_duration_seconds`
- `uxq_measurement_duration_seconds`
- `uxq_browser_launch_duration_seconds`
- `uxq_provider_execution_duration_seconds`

**资源：**

- `uxq_process_memory_bytes`
- `uxq_cpu_usage`
- `uxq_active_browsers`
- `uxq_active_contexts`
- `uxq_active_pages`

**存储：**

- `uxq_evidence_bytes_total`
- `uxq_evidence_upload_duration_seconds`
- `uxq_storage_utilization`
- `uxq_database_query_duration_seconds`

**AI：**

- `uxq_ai_request_total`
- `uxq_ai_token_usage_total`
- `uxq_ai_provider_latency_seconds`
- `uxq_ai_retry_total`

实际 Metric 命名可以根据现有监控体系统一。

### 17.6 指标标签

标签应保持适度基数。

不应将每个 Evaluation ID、Artifact ID 或 URL 都作为长期监控 Metric Label。

详细对象追踪应通过 Trace、Log 或数据库查询完成。

### 17.7 P95 与 P99

关键延迟必须关注高百分位。

不能只看平均值。

### 17.8 Resource Profiling

出现性能异常时，应能够进一步获取：

- CPU Profile。
- Memory Profile。
- Heap Snapshot（受控环境）。
- Query Profile。
- Browser Trace。
- I/O Profile。

### 17.9 隐私

日志和性能 Trace 不能无条件记录：

- 用户输入。
- 认证信息。
- Cookie。
- API Key。
- 敏感页面文本。
- 未脱敏的研究数据。

### 17.10 Observability 与 Evidence

性能 Trace 可以作为工程诊断 Evidence，但不能默认成为 UX 评价 Evidence。

两者需要明确不同的身份和用途。

---

## 18. Performance SLO 与 Resource Budget

### 18.1 SLI

UXQ 应建立关键服务指标：

- Evaluation Success Rate。
- Effective Throughput。
- Queue Wait Time。
- Evaluation Duration。
- Browser Failure Rate。
- Evidence Persistence Success Rate。
- Dashboard Query Latency。
- AI Task Completion Rate。

### 18.2 SLO

对于长期运行环境，可以定义内部 Service Level Objective。

SLO 应按：

- 部署形态。
- 任务类型。
- 工作负载。
- 资源规格。
- 使用场景。

分别设定。

### 18.3 SLO 与 SLA 分离

SLO 是内部目标。

SLA 是对外服务承诺。

不能在没有实际运行数据和运营能力验证时，将内部性能目标直接宣传为 SLA。

### 18.4 建议的目标表达形式

建议每项性能目标使用：

```typescript id="o3be72"
interface PerformanceTarget {
  targetId: string;

  workloadType: string;

  metric: string;

  percentile?: string;

  threshold: number;

  unit: string;

  concurrencyProfile: string;

  environmentProfile: string;

  measurementWindow: string;

  validationMethod: string;
}
```

### 18.5 目标分级

可以按以下等级制定不同要求：

- LOCAL_DEVELOPMENT。
- SINGLE_USER。
- TEAM_DEPLOYMENT。
- CI_DEPLOYMENT。
- MULTI_WORKSPACE。
- LARGE_SCALE_DEPLOYMENT。

### 18.6 Resource Budget

至少需要定义：

- Global CPU Budget。
- Global Memory Budget。
- Browser Budget。
- Evaluation Budget。
- Provider Budget。
- Evidence Budget。
- Storage Budget。
- Queue Budget。

### 18.7 预算分配

总体预算必须大于或等于各组件配置预算之和的合理需求，并留出系统本身、日志、数据库和操作系统的资源余量。

不能将机器全部资源分配给 Browser Pool。

### 18.8 资源预留

对于关键工作负载，应保留足够资源。

例如：

Dashboard 查询和任务调度不能因批量 Browser Evaluation 而完全失去响应能力。

### 18.9 预算超限治理

可以采用：

- Admission Control。
- Throttling。
- Queue Backpressure。
- Concurrency Reduction。
- Cancellation。
- Task Rejection。

必须记录原因。

---

## 19. Capacity Planning 容量规划

### 19.1 容量规划目标

根据预期工作负载，估算所需计算、存储和网络能力。

### 19.2 工作负载模型

至少记录：

- 每日 Evaluation 数量。
- 每次 Evaluation 页面数。
- 每页 Measurement 数量。
- 浏览器并发数。
- 每个页面平均 Evidence 数量。
- 平均 Artifact 大小。
- AI 诊断调用比例。
- Dashboard 查询频率。
- 历史数据保留期。

### 19.3 执行时间模型

可以根据各阶段测量时间估算：

\[
T_{evaluation}
=

T_{browser} +
T_{measurement} +
T_{analysis} +
T_{finalization}
\]

具体阶段可以并行，因此实际总时间还需要根据执行拓扑计算，不能简单将所有阶段无条件相加。

### 19.4 并发估算

在稳定工作负载和合理假设下，可以参考：

\[
L=\lambda W
\]

其中：

- \(L\)：系统中平均任务数量。
- \(\lambda\)：平均任务到达速率。
- \(W\)：平均任务在系统中的停留时间。

该关系可用于初步容量分析。

但它不直接给出系统安全并发上限。

真正容量还受 CPU、Memory、Browser、I/O、外部 Provider 和队列等待约束。

### 19.5 浏览器容量

需要估算：

- 单 Browser Process 内存。
- 单 Context 额外资源。
- 单 Page 平均资源。
- 同时活跃页面数量。
- 浏览器崩溃与回收成本。

应通过真实工作负载进行校准，不能仅依赖固定经验值。

### 19.6 Evidence 容量

可以按以下方式估算：

\[
S_{daily}
=

N_{evaluation}
\times A_{per\ evaluation}
\]

其中：

- \(N_{evaluation}\)：每日评价数量。
- \(A_{per\ evaluation}\)：每次评价产生的平均 Artifact 数据量。

进一步考虑：

- 压缩率。
- 去重率。
- 保留周期。
- 备份策略。
- 归档策略。
- 元数据和索引开销。

### 19.7 数据库容量

需要估算：

- 每日 Evaluation 记录。
- 每日 Measurement Result。
- 每日 Finding。
- 每日 Audit Event。
- Projection 增长。
- Index 增长。
- 历史趋势数据。

### 19.8 容量增长预测

应考虑：

- 用户增长。
- 产品增长。
- 页面数量增长。
- Metric 数量增长。
- Extension 数量增长。
- AI 使用比例变化。
- 历史数据积累。

### 19.9 Headroom

容量规划必须留有余量。

不能将估算的峰值需求直接等同于机器配置上限。

### 19.10 容量复核

当出现以下情况时，应重新进行容量评估：

- 工作负载明显增长。
- 新增重量级 Provider。
- Browser 执行模式变化。
- Evidence 类型增加。
- AI 使用比例增长。
- 存储保留策略变化。
- Dashboard 查询量明显增加。

---

## 20. Load Testing 负载测试

### 20.1 目标

验证系统在预期稳态工作负载下的行为。

### 20.2 测试场景

至少包括：

- 单个 Evaluation。
- 多 Evaluation 并发。
- 大量小页面。
- 少量复杂页面。
- 大量 Measurement。
- 大量 Evidence 写入。
- 多 Provider 协作。
- Dashboard 查询与执行并发。

### 20.3 负载模型

需要定义：

- Arrival Rate。
- Concurrency。
- Workload Distribution。
- Page Complexity。
- Evidence Size Distribution。
- Provider Mix。
- Test Duration。

### 20.4 开放与闭合负载模型

应根据真实使用方式选择：

**Open Model**

按照外部到达速率持续提交任务。

适合模拟用户请求或批量提交。

**Closed Model**

固定并发用户或固定工作进程持续执行。

适合模拟持续运行任务池。

### 20.5 测试指标

记录：

- Throughput。
- P50 / P90 / P95 / P99。
- Error Rate。
- Timeout。
- Queue Depth。
- CPU。
- Memory。
- Storage。
- Network。
- Browser Count。

### 20.6 成功判定

必须同时满足：

- 任务成功率目标。
- 延迟目标。
- 资源预算。
- 数据完整性。
- Evidence 完整性。
- 评分结果正确性。

### 20.7 逐步升载

测试应采用有计划的负载增长。

不能直接使用一个极高并发值，然后根据失败结果猜测系统容量。

### 20.8 代表性工作负载

测试数据必须具有合理的真实性。

不能只使用完全相同的简单静态页面测试浏览器容量，然后将结果外推到真实复杂页面。

---

## 21. Stress Testing 压力测试

### 21.1 目标

识别系统超过预期容量时的边界和故障行为。

### 21.2 测试方法

逐步增加：

- Concurrent Evaluations。
- Browser Contexts。
- Pages。
- Measurement Tasks。
- Evidence Writes。
- AI Requests。
- Dashboard Queries。

直到发现主要资源瓶颈或达到保护阈值。

### 21.3 关键观察

必须观察：

- 任务失败率。
- P99 延迟。
- 内存变化。
- CPU 饱和。
- 队列增长。
- Browser Crash。
- Storage Queue。
- Database Lock。
- Provider Rate Limit。

### 21.4 失败边界

压力测试不要求系统在任何极端负载下都成功。

要求系统能够：

- 明确拒绝超限任务。
- 限制资源消耗。
- 保留已有结果。
- 正常报告失败。
- 避免整个系统崩溃。

### 21.5 超限保护

必须验证：

- Admission Control。
- Backpressure。
- Timeout。
- Cancellation。
- Retry Budget。
- Resource Reclamation。

### 21.6 恢复能力

压力解除后，系统应能够恢复正常运行。

不能出现长期队列积压或持续资源泄漏。

---

## 22. Spike Testing 突发负载测试

### 22.1 目标

模拟短时间内任务量突然增长的情况。

### 22.2 典型场景

- CI Pipeline 同时触发大量评价。
- 大量团队同时发起任务。
- 集中批量重新评价。
- 一次大规模产品发布后启动回归。
- 大型 AI 诊断任务集中提交。

### 22.3 测试内容

观察：

- 队列增长。
- 启动延迟。
- Resource Saturation。
- 请求拒绝。
- Provider Rate Limit。
- 恢复时间。

### 22.4 平滑处理

可以采用：

- Queue Buffering。
- Concurrency Limit。
- Admission Control。
- Rate Limit。
- Priority Scheduling。

### 22.5 恢复标准

当突发负载结束后：

- 队列应逐步下降。
- 资源应恢复稳定。
- 任务不得丢失。
- 不应持续产生无意义重试。
- 正式结果必须保持完整。

---

## 23. Endurance Testing 持续运行测试

### 23.1 目标

识别长时间运行过程中的累积性问题。

### 23.2 典型风险

- Memory Leak。
- Browser Resource Leak。
- File Descriptor Leak。
- Event Listener Leak。
- Cache Growth。
- Queue Fragmentation。
- Temporary File Accumulation。
- Database Index Growth。
- Connection Pool Exhaustion。
- AI Task Accumulation。

### 23.3 测试要求

应建立长时间运行场景。

持续执行不同类型的：

- Evaluation。
- Browser Task。
- Evidence Collection。
- Report Generation。
- AI Diagnosis。
- Dashboard Query。

### 23.4 内存趋势

记录：

- Heap Used。
- RSS。
- External Memory。
- Browser Memory。
- Worker Memory。

关注经过正常垃圾回收和资源释放后的长期增长趋势。

### 23.5 文件和句柄

持续监控：

- File Descriptor。
- Open File。
- Network Connection。
- Temporary Artifact。
- Browser Process。

### 23.6 长期数据库行为

观察：

- 数据库增长。
- 索引增长。
- 查询延迟。
- 写入延迟。
- 维护任务。
- 备份影响。

### 23.7 稳态判定

不要求所有内存指标始终不变。

应确认在预期稳定负载下，资源使用不会无界增长，且可以通过已定义的回收机制保持稳定。

### 23.8 运行恢复

测试期间应包含：

- 任务取消。
- Browser Restart。
- Provider Failure。
- Storage Interruption（受控测试环境）。
- 数据库重连。

用于验证系统的持续运行和恢复能力。

---

## 24. Performance Regression 性能回归

### 24.1 目标

防止代码、依赖、浏览器和模型更新导致执行性能持续退化。

### 24.2 性能基线

必须为关键工作负载建立 Performance Baseline。

### 24.3 基线信息

记录：

- Source Revision。
- Build Version。
- Runtime Version。
- Browser Version。
- Hardware Profile。
- Environment Profile。
- Workload Profile。
- Measurement Method。
- Benchmark Version。

### 24.4 比较口径

不同机器、浏览器和工作负载下的结果不能随意直接比较。

必须先判断 Benchmark Compatibility。

### 24.5 回归指标

至少监控：

- Evaluation Duration。
- Browser Launch Time。
- Measurement Duration。
- Memory Peak。
- CPU Time。
- Evidence Processing Time。
- Dashboard Query Latency。
- AI Task Latency。

### 24.6 性能变化

对于高低方向不同的指标，应统一形成可解释的差异分析。

例如：

- 延迟增加通常是不利变化。
- 吞吐量降低通常是不利变化。
- 内存峰值增加可能是不利变化。
- 有效吞吐量增加可能是改善。

### 24.7 噪声控制

性能测试容易受到环境噪声影响。

需要：

- 固定工作负载。
- 控制运行环境。
- 重复测试。
- 记录分布。
- 区分系统波动和真实变化。

### 24.8 CI 性能门禁

对于稳定且重要的性能基准，可以设置阻断门禁。

对于波动较大的测试，应先生成预警和人工复核，避免随机波动造成大量误报。

### 24.9 性能优化验证

任何重要性能优化都必须检查：

- 计算结果是否变化。
- 测量方法是否变化。
- Evidence 是否缺失。
- 数据一致性是否变化。
- 资源消耗是否从一个组件转移到另一个组件。
- 错误率是否增加。

### 24.10 Benchmark Version

性能测试基准本身必须版本化。

不能在改变测试页面复杂度后，仍将新结果与旧基线直接比较。

---

## 25. Scalability Validation 规模化验证

### 25.1 规模化目标

验证系统在增加任务量、数据量和用户数量后，仍然能够维持合理服务质量。

### 25.2 规模化维度

至少包括：

- Workload Scalability。
- Browser Scalability。
- Provider Scalability。
- Storage Scalability。
- Database Scalability。
- Dashboard Scalability。
- Extension Scalability。
- AI Scalability。

### 25.3 Vertical Scaling

通过提高单节点 CPU、内存、存储或网络资源提升容量。

需要验证资源增加是否真正转化为有效吞吐量提升。

### 25.4 Horizontal Scaling

通过增加多个 Worker、执行进程或服务实例提高容量。

必须考虑：

- 任务分配。
- 共享状态。
- 幂等性。
- 任务恢复。
- 资源协调。
- 数据一致性。

### 25.5 Worker Scaling

Worker 增加并不意味着 Browser 容量可以无限增长。

需要结合每个 Worker 的资源预算计算。

### 25.6 Browser Scaling

可以将 Browser Workers 与其他 Measurement Workers 分开扩容。

避免浏览器资源占用挤压评分、报告等轻量任务。

### 25.7 Storage Scaling

需要评估：

- 单存储节点容量。
- 对象存储吞吐量。
- 文件数量增长。
- 元数据查询。
- 下载并发。
- 归档任务。

### 25.8 Dashboard Scaling

需要考虑：

- 多用户同时查询。
- 多产品隔离。
- 大型历史趋势。
- 并发导出。
- Projection 重建。

### 25.9 规模化测试

至少执行：

- 单节点基线测试。
- 多 Worker 测试。
- 高 Evidence 负载测试。
- 多产品并发测试。
- 历史查询测试。
- 混合负载测试。

### 25.10 水平扩展边界

当任务调度、Browser、Storage 或 Dashboard 中出现中心化瓶颈时，应记录当前规模上限。

不能仅以增加应用实例数量宣称系统已经实现水平扩展。

---

## 26. Mixed Workload 混合工作负载

### 26.1 必要性

真实 UXQ 系统通常同时运行多种任务。

例如：

- Browser Evaluation。
- Measurement。
- Evidence Upload。
- AI Diagnosis。
- Report Generation。
- Dashboard Query。

单独测试每种任务，不能代表实际混合负载。

### 26.2 混合场景

建议设计：

**场景 A：评价高峰**

大量 Evaluation 同时启动 Browser Task。

**场景 B：证据高峰**

多个 Evaluation 同时生成大量 Screenshot 和 Trace。

**场景 C：诊断高峰**

大量 Measurement 完成后，集中提交 AI Diagnostic。

**场景 D：Dashboard 查询高峰**

用户在执行任务期间同时查询 Overview、Finding 和趋势。

**场景 E：持续运行**

Evaluation、Evidence、AI 和 Dashboard 长时间并行。

### 26.3 资源竞争分析

混合负载必须识别：

- CPU 竞争。
- Memory 竞争。
- Database Connection 竞争。
- Storage I/O 竞争。
- Network 带宽竞争。
- Queue 竞争。
- AI Provider 限速。

### 26.4 隔离验证

必须证明高负载 Browser Evaluation 不会导致所有 Dashboard 请求不可用。

同样，AI Provider 限速不应让纯本地 Measurement 无条件停止。

### 26.5 混合负载优先级

系统应对不同任务定义优先级和最小服务能力。

### 26.6 关键工作负载

应为：

- Interactive Evaluation。
- Critical Regression。
- Evidence Persistence。
- Dashboard Read。
- Administrative Operations。

定义必要资源保障。

---

## 27. Resource Budget 数据模型

### 27.1 Resource Profile

建议建立统一 Resource Profile：

```typescript id="ak84us"
interface ResourceProfile {
  profileId: string;

  name: string;

  workloadType: string;

  maxConcurrency: number;

  maxExecutionDurationMs: number;

  maxInputBytes?: number;

  maxOutputBytes?: number;

  maxEvidenceBytes?: number;

  maxAiCalls?: number;

  maxTokenBudget?: number;

  cpuClass?: string;

  memoryLimitBytes?: number;

  retryBudget: number;

  priority: string;

  version: string;
}
```

### 27.2 Profile 作用域

可以按：

- Global。
- Application。
- Workspace。
- Evaluation Profile。
- Provider。
- Extension。

定义不同资源预算。

### 27.3 Resource Budget

Resource Budget 用于声明任务可使用的资源边界。

它不应成为一个无法解释的综合资源评分。

### 27.4 预算继承

可以采用：

```text
Global Budget
      |
      v
Workspace Budget
      |
      v
Evaluation Budget
      |
      v
Provider Budget
      |
      v
Execution Budget
```

### 27.5 不允许突破

低层级预算不能突破高层级限制。

例如：

Provider Budget 不能大于其所属 Evaluation 获得的资源预算。

### 27.6 预算调整

资源预算变化必须记录：

- Previous Profile。
- New Profile。
- Change Reason。
- Approved By。
- Effective Version。

### 27.7 Snapshot

对于需要复现的 Evaluation，应记录实际使用的 Resource Profile Version。

---

## 28. Performance Test Profile 与数据集

### 28.1 测试 Profile

性能测试需要独立管理工作负载定义。

建议支持：

- BROWSER_LIGHT。
- BROWSER_MEDIUM。
- BROWSER_HEAVY。
- EVIDENCE_HEAVY。
- MEASUREMENT_HEAVY。
- AI_HEAVY。
- DASHBOARD_HEAVY。
- MIXED_WORKLOAD。

### 28.2 Profile 定义

每种 Profile 必须明确：

- 页面数量。
- 页面复杂度。
- Task 数量。
- Metric 集合。
- Evidence 数量。
- Artifact Size Distribution。
- Provider Mix。
- Concurrency。
- Execution Duration。

### 28.3 Golden Workload Dataset

建立固定的性能测试样本集。

应覆盖不同页面类型、任务复杂度和 Evidence 负载。

### 28.4 数据集版本

性能测试数据集必须独立版本化。

页面结构或测量内容变化时，应评估是否影响历史性能基线可比性。

### 28.5 合成数据

可以使用合成数据扩大测试规模。

但必须区分：

- Synthetic Workload。
- Realistic Workload。
- Production-derived Sanitized Workload。

### 28.6 代表性

不能仅根据大量简单页面的数据结果推断复杂企业应用的容量。

### 28.7 隐私与安全

真实数据集必须进行必要脱敏。

生产数据的使用需要符合组织授权和保留政策。

---

## 29. Performance Test Report

### 29.1 报告目标

所有正式性能测试必须输出可复查报告。

### 29.2 报告内容

至少包括：

1. Test ID。
2. Test Version。
3. Source Revision。
4. Product Version。
5. Environment。
6. Hardware Profile。
7. Runtime Version。
8. Browser Version。
9. Workload Profile。
10. Test Duration。
11. Concurrency。
12. Throughput。
13. Latency Distribution。
14. CPU。
15. Memory。
16. Storage。
17. Network。
18. Failure Rate。
19. Queue Metrics。
20. Bottleneck Analysis。
21. Comparison Baseline。
22. Regression Assessment。
23. Known Limitations。

### 29.3 结果解释

报告必须区分：

- Observed Result。
- Estimated Capacity。
- Theoretical Capacity。
- Validated Capacity。

### 29.4 最大容量

只有通过实际测试验证的规模，才能标记为 Validated Capacity。

不能将单次理论估算值写成已验证的系统容量。

### 29.5 性能回归

必须说明：

- 是否存在回归。
- 影响范围。
- 证据。
- 变化来源。
- 是否阻断发布。
- 后续处理。

### 29.6 测试可复现性

报告应保留测试运行配置、工作负载和必要的资源指标。

### 29.7 数据完整性

测试报告中的任务数量必须与真实执行状态一致。

不能只统计成功任务而隐藏失败和超时数量。

---

## 30. CI/CD 性能门禁

### 30.1 门禁分级

建议采用：

- P0：快速性能 Smoke Test。
- P1：关键性能基准。
- P2：较完整的负载测试。
- P3：长期压力和 Endurance Test。

### 30.2 Pull Request

PR 阶段优先执行：

- 小规模性能 Smoke Test。
- 核心算法 Benchmark。
- 关键序列化测试。
- 内存异常检查。
- 执行耗时基线比较。

### 30.3 Main Branch

主分支可以增加：

- Browser Concurrency Test。
- Evidence Processing Test。
- Dashboard Query Test。
- Extension Execution Test。

### 30.4 Nightly

定期执行：

- Load Test。
- Stress Test。
- Mixed Workload。
- 长期资源趋势。
- 关键性能回归。

### 30.5 Release Gate

正式发布前应验证：

- 核心性能基线。
- Browser Resource Budget。
- Evidence Throughput。
- Dashboard Performance。
- AI Concurrency。
- 关键压力场景。

### 30.6 阻断策略

性能回归的门禁必须结合：

- 变化幅度。
- 测试稳定性。
- 用户影响。
- 资源影响。
- 业务重要性。

不能将所有细小波动都设成阻断发布的硬门禁。

### 30.7 测试环境

性能门禁必须记录执行环境。

环境资源差异过大时，应使用适当的比较策略。

### 30.8 Performance Report Artifact

CI 必须保存性能结果和比较报告，以支持长期趋势分析。

---

## 31. 容量预警与运行治理

### 31.1 运行监控

正式部署应持续监控：

- Queue Depth。
- Queue Wait Time。
- Active Browser。
- Active Evaluation。
- Memory。
- CPU。
- Storage。
- Database。
- Error Rate。
- Provider Rate Limit。

### 31.2 预警等级

建议使用：

- NORMAL。
- WARNING。
- CRITICAL。
- EXHAUSTED。

### 31.3 WARNING

表示资源正在接近预警阈值。

可以采取限流和容量扩展准备。

### 31.4 CRITICAL

表示可能影响服务质量。

应考虑暂停低优先级任务或降低并发。

### 31.5 EXHAUSTED

表示某个资源无法继续安全提供服务。

应拒绝相关新任务，并明确报告原因。

### 31.6 自动伸缩

未来多节点部署可以考虑自动扩缩容。

自动伸缩必须考虑：

- 启动时间。
- Browser 初始化成本。
- 资源冷启动。
- 队列增长。
- 最低资源预留。
- Provider 限制。

不能只根据 CPU 利用率增加实例。

### 31.7 容量耗尽保护

应支持：

- Admission Control。
- Queue Limit。
- Per-Workspace Quota。
- Browser Limit。
- Storage Limit。
- Provider Limit。

### 31.8 服务降级

降级必须明确展示影响。

不能因为系统压力自动关闭必要 Measurement 而仍然生成完整评价分数。

### 31.9 恢复策略

当资源恢复后，应逐步恢复接收任务，避免瞬间释放积压造成二次冲击。

### 31.10 运行事件

资源耗尽和严重性能事件应形成可审计的运行事件。

---

## 32. Package 与架构实施边界

### 32.1 架构原则

性能机制必须遵循 UXQ-IMP-03-01。

不能为了性能优化直接把所有任务调度代码集中进 Core。

### 32.2 Package 职责

建议保持：

| Package / Module         | 性能相关职责                |
| ------------------------ | --------------------------- |
| `@uxq/core`              | 轻量基础类型，不承担调度    |
| `@uxq/measurement`       | 测量协议和结果边界          |
| `@uxq/browser`           | 浏览器生命周期与资源控制    |
| `@uxq/evidence`          | Evidence 生命周期和存储抽象 |
| `@uxq/execution`         | Evaluation 编排和并发调度   |
| `@uxq/diagnostic`        | 诊断领域逻辑                |
| AI Runtime               | 模型请求调度和 Token Budget |
| `@uxq/reporting`         | 报告数据和渲染              |
| Dashboard Query Services | 查询优化和 Read Model       |

### 32.3 Scheduler 边界

Task Scheduler 可以作为 Execution Runtime 的内部模块。

当调度能力需要被多个独立应用共享，且已经形成稳定契约时，再评估是否独立 Package。

### 32.4 Resource Manager

Resource Manager 应负责资源预算和分配。

不应将资源监控与所有领域业务逻辑混合。

### 32.5 Evidence Storage Adapter

存储实现属于基础设施。

Evidence Domain 通过稳定接口访问存储能力。

### 32.6 Performance Monitoring

性能监控可以作为共享基础设施，但业务统计语义仍应由所属领域定义。

### 32.7 防止架构退化

性能优化过程中新增的跨包依赖，必须经过 UXQ-IMP-03-01 的架构审查。

---

## 33. 实施分阶段计划

### Phase 1：性能基线与可观测性

交付：

- Performance Metric Catalog。
- Evaluation Stage Timing。
- Resource Monitoring。
- Browser Metrics。
- Provider Metrics。
- Performance Baseline。
- Performance Report。

完成标准：

能够准确定位一次 Evaluation 的执行耗时和主要资源消耗。

### Phase 2：并发与资源控制

交付：

- Evaluation Concurrency Limit。
- Task Scheduler。
- Queue Backpressure。
- Browser Pool。
- Provider Concurrency。
- Cancellation。
- Timeout。
- Retry Budget。

完成标准：

系统可以在配置资源预算下稳定执行多任务，不会无限增长队列和资源占用。

### Phase 3：Evidence 与数据容量

交付：

- Artifact Size Policy。
- Evidence Storage Adapter。
- Streaming。
- Temporary Storage Lifecycle。
- Database Capacity Monitoring。
- Dashboard Projection Optimization。
- Retention Policy Integration。

完成标准：

Evidence 数量增长和历史数据增长不会导致所有主要查询和执行操作失去可用性。

### Phase 4：AI 与扩展资源治理

交付：

- AI Request Queue。
- Provider Rate Limit。
- Token Budget。
- Extension Resource Profile。
- Extension Execution Timeout。
- Provider Circuit Breaker。
- AI Capacity Monitoring。

完成标准：

AI 和第三方扩展不会无约束地占用核心执行资源。

### Phase 5：规模化测试

交付：

- Golden Workload Dataset。
- Load Test。
- Stress Test。
- Spike Test。
- Endurance Test。
- Mixed Workload。
- Capacity Planning Model。

完成标准：

系统在预期负载下达到性能目标，并能够在超过容量时安全降级。

### Phase 6：持续性能治理

交付：

- Performance Regression Gate。
- Capacity Alert。
- Resource Dashboard。
- Performance Trend。
- Scaling Strategy。
- Release Performance Report。

完成标准：

性能和容量能够持续监测、比较和治理。

---

## 34. 实施优先级

### P0：基础可观测性

1. Evaluation Stage Timing。
2. Browser Resource Monitoring。
3. Memory Monitoring。
4. Queue Metrics。
5. Evidence Storage Metrics。
6. Performance Baseline。

### P1：并发控制

1. Evaluation Concurrency。
2. Browser Pool。
3. Provider Concurrency。
4. Timeout and Cancellation。
5. Backpressure。
6. Resource Budget。

### P2：规模化保障

1. Evidence Storage Capacity。
2. Database Capacity。
3. Dashboard Query Performance。
4. AI Provider Capacity。
5. Extension Resource Governance。
6. Load and Stress Tests。

### P3：长期治理

1. Spike Testing。
2. Endurance Testing。
3. Performance Regression Gate。
4. Capacity Planning。
5. Horizontal Scaling。
6. Operational Dashboard。

### 34.1 实施边界

首期不建议直接建设分布式执行集群。

首先应当在当前运行形态下验证：

- 资源使用可观测。
- 并发可控制。
- 任务可取消。
- 失败可恢复。
- Evidence 可持续保存。
- 长期运行无明显资源泄漏。

当单节点的实际容量瓶颈已经被数据证明，再引入多节点调度和分布式执行。

---

## 35. 最终验收标准

| 编号    | 验收项                   | 验收要求                                   |
| ------- | ------------------------ | ------------------------------------------ |
| PERF-01 | Performance Architecture | 性能组件边界明确                           |
| PERF-02 | Stage Timing             | Evaluation 各阶段耗时可观测                |
| PERF-03 | Throughput               | 有效吞吐量定义明确                         |
| PERF-04 | Concurrent Evaluation    | 并发评价受到治理                           |
| PERF-05 | Task Scheduling          | 任务排队和调度状态完整                     |
| PERF-06 | Backpressure             | 下游压力可以向上游传播                     |
| PERF-07 | Cancellation             | 取消信号能够传递                           |
| PERF-08 | Timeout                  | 各阶段具有明确超时                         |
| PERF-09 | Retry Budget             | 重试具有上限和幂等保障                     |
| PERF-10 | Browser Pool             | 浏览器生命周期受控                         |
| PERF-11 | Browser Isolation        | Context 与 Evaluation 数据隔离             |
| PERF-12 | Browser Recycling        | 长期运行支持浏览器回收                     |
| PERF-13 | CPU Management           | CPU 密集型任务不会无约束阻塞 Event Loop    |
| PERF-14 | Memory Management        | 大型数据处理和内存释放可验证               |
| PERF-15 | Resource Isolation       | 单个任务或 Provider 故障不会无条件影响全局 |
| PERF-16 | Network and I/O          | 网络和 I/O 资源具有监控及限制              |
| PERF-17 | Evidence Storage         | Artifact 容量、大小和保留策略明确          |
| PERF-18 | Database Capacity        | 数据库容量和查询性能可监测                 |
| PERF-19 | Dashboard Performance    | 高频查询具有明确性能目标                   |
| PERF-20 | AI Capacity              | 模型请求和 Token 使用具有预算              |
| PERF-21 | Extension Capacity       | Provider 资源使用受到约束                  |
| PERF-22 | Observability            | Metrics、Logs、Traces 能够关联             |
| PERF-23 | Performance SLO          | 目标按工作负载分级定义                     |
| PERF-24 | Capacity Planning        | 能够估算计算与存储需求                     |
| PERF-25 | Load Testing             | 稳态负载通过验证                           |
| PERF-26 | Stress Testing           | 超限时具有受控失败能力                     |
| PERF-27 | Spike Testing            | 突发负载后可以恢复                         |
| PERF-28 | Endurance Testing        | 长期运行无不可接受的累积性资源增长         |
| PERF-29 | Performance Regression   | 性能变化能够检测和比较                     |
| PERF-30 | Scalability Validation   | 多 Worker 和规模化场景得到验证             |
| PERF-31 | Mixed Workload           | 混合工作负载下关键服务仍可用               |
| PERF-32 | Resource Budget          | 各层资源预算明确                           |
| PERF-33 | Data Integrity           | 性能优化不破坏评价和证据数据               |
| PERF-34 | Golden Workload          | 性能基准数据集具有版本管理                 |
| PERF-35 | CI/CD Gate               | 关键性能回归具备自动化门禁                 |

上述验收项必须通过实际压力测试、持续运行测试、资源监控和测试报告证明。

仅能在小规模开发环境中成功执行 Evaluation，不代表系统具备规模化运行能力。

---

## 36. 最终规范要求

UXQ Performance and Capacity Management 必须遵循：

1. 性能指标必须区分吞吐量、延迟、资源和成功率。
2. Evaluation 阶段耗时必须能够独立观测。
3. 任务提交数量不能代替有效完成数量。
4. 并发评价、浏览器、页面、Provider 和 AI 请求必须分别管理。
5. 任务调度必须具有有限队列和明确背压。
6. 任务取消和超时必须能够传播。
7. 重试必须有预算和幂等策略。
8. Browser Process、Context 和 Page 生命周期必须受到治理。
9. 不同 Evaluation 的认证和状态必须适当隔离。
10. Browser 复用不能改变评价上下文。
11. CPU 密集型任务不得无约束阻塞 Event Loop。
12. 大型数据必须考虑流式处理和内存上限。
13. 长期执行必须具备资源泄漏检测能力。
14. Extension 必须具有资源预算。
15. 不可信扩展必须具有适当隔离。
16. Evidence Metadata 与大型 Artifact 应合理分离。
17. Artifact 必须具有大小、保留和存储策略。
18. Evidence 去重不得破坏 Evidence Identity 和 Provenance。
19. 数据库连接和查询必须具有容量控制。
20. Dashboard 不得将原始 Evidence 全量加载到浏览器进行统计。
21. AI Provider 必须具有请求、并发和 Token Budget。
22. 外部 Provider 限速不能导致无限制重试。
23. 性能观测必须能够关联 Evaluation、Task 和 Provider。
24. 性能日志不得无条件收集敏感业务数据。
25. SLO 必须根据工作负载和部署形态制定。
26. 理论容量不能冒充已验证容量。
27. Load、Stress、Spike 和 Endurance Test 必须分别覆盖。
28. 混合工作负载必须接受性能验证。
29. 性能回归比较必须使用兼容的测试环境和工作负载。
30. 性能优化不得破坏 Measurement Validity。
31. 性能优化不得丢失 Evidence。
32. 性能优化不得改变未经批准的 Scoring Semantics。
33. 资源超限时必须安全拒绝、限流或降级。
34. 恢复后必须避免积压任务引发二次资源冲击。
35. 性能和容量治理必须纳入 CI/CD 与正式发布流程。

### 最终目标

建立一套具有明确性能架构、可控并发执行、资源隔离、证据容量管理、性能回归和规模化验证能力的 UXQ Performance and Capacity Framework。

使 UXQ 能够科学回答：

- 一次 Evaluation 的时间主要消耗在哪里？
- 哪类任务构成当前系统瓶颈？
- 当前并发能力是多少？
- 浏览器数量增长会产生多大资源影响？
- 如何防止某个 Provider 占用全部执行资源？
- 系统如何处理任务积压？
- Evidence 增长会带来多大存储压力？
- Dashboard 如何支撑持续增长的历史数据？
- AI Provider 受限时如何维持其他评价能力？
- Extension 如何获得合理的执行资源预算？
- 系统超出容量时如何安全降级？
- 长时间执行是否存在内存或文件资源泄漏？
- 新版本是否产生性能回归？
- 在预计规模下需要多少计算、存储和网络容量？
- 当前系统的实际可验证容量是多少？
- 如何保证性能优化没有破坏测量和证据可信度？

**最终目标：让 UXQ 从能够执行单次 UX 评价的工具，演进为能够持续承载多任务、多浏览器、多 Provider、多 Evidence 和多用户工作负载的质量评价平台，在资源受控、结果可信和数据完整的前提下实现可预测的性能、稳定运行与规模化扩展。**

---

**文档结束**
