# UXQ Quality Dashboard（UXQ-IMP-03-04 / 计划 3.4）

零外部依赖的本地 Web 面板，把 CLI / Reporting 落盘的同一份评价结果投影为可交互的质量治理界面。

## 运行

```bash
node apps/dashboard/src/server.mjs
# 打开 http://localhost:8787
```

可选环境变量：

- `PORT`：监听端口，默认 `8787`。
- `DASHBOARD_STORE_ROOT`：评价存储根目录，默认仓库内 `.uxq/runs`。

## 3.4-A 数据需求分析

面板消费执行链路已持久化的 `EvaluationSnapshot`（`.uxq/runs/<runId>/snapshots.json`），
展示对象与来源：

| 展示对象                            | 数据来源                                                                         | 交互流程         |
| ----------------------------------- | -------------------------------------------------------------------------------- | ---------------- |
| 总体得分 / 结论 / 评价状态 / 覆盖率 | `snapshot.evaluation`                                                            | 顶部下拉切换运行 |
| 维度得分与覆盖                      | `snapshot.dimensions`（`status`/`coverage`/`weight`/`excludedMetricIds`）        | 维度卡片         |
| 关键 Finding                        | `snapshot.findings`（`severity`/`priority`/`confidence`/`lifecycle`）            | 过滤 + 治理操作  |
| 跨运行趋势                          | 多个运行的 `overallScore`                                                        | 趋势柱状图       |
| 改进闭环                            | `finding.rootCauseHypothesisIds` / `recommendationIds` / `verificationResultIds` | 改进跟踪表       |

若 `.uxq/runs` 不存在，面板回退到内置 `data/demo-snapshot.json`，保证独立可用。

## 面板与子任务对应

- **3.4-B 质量总览**：总体得分、结论、覆盖率、维度得分卡片、跨运行趋势、关键 Finding 计数。
- **3.4-C Finding 治理流程**：对每条 Finding 提供「确认 / 驳回 / 关闭」，状态持久化到
  `.uxq/dashboard/governance/<runId>.json`（落盘失败时保留会话内存状态）。
- **3.4-D 改进跟踪面板**：展示 Finding → 根因 / 建议 / 验证 的闭环状态（待补充 / 治理中 / 已闭环）。
- **3.4-E 数据打通**：直接读取 CLI / Reporting 生成的同一份 `EvaluationSnapshot`，不复制、不重算评分。

## HTTP 接口

- `GET /api/runs`：运行列表（demo + 真实运行合并去重）。
- `GET /api/runs/:runId`：单个运行的投影视图与治理状态。
- `POST /api/runs/:runId/findings/:findingId`：body `{ "decision": "CONFIRM|REJECT|CLOSE", "note": "..." }`，
  写入治理决定并返回记录。

## 约束

- 面板只做展示与治理状态记录，不重新计算确定性测量或评分（与 UXQ-IMP-03-03 AI 边界一致）。
- 生命周期映射：`CONFIRM→CONFIRMED`、`REJECT→INVALID`、`CLOSE→CLOSED`。
