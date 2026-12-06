#!/usr/bin/env node
/**
 * UXQ Quality Dashboard 服务（UXQ-IMP-03-04 / 计划 3.4）。
 *
 * 一个零外部依赖的 Node HTTP 服务，把 CLI / Reporting 落盘的评价结果
 * （.uxq/runs/<id>/snapshots.json）与内置 demo 数据集统一投影为可交互面板：
 * - 3.4-B 质量总览：总体得分、覆盖率、维度得分、跨运行趋势、关键 Finding。
 * - 3.4-C Finding 治理：确认 / 驳回 / 关闭操作并持久化治理状态。
 * - 3.4-D 改进跟踪：目标 Finding → 根因 / 建议 / 验证 的闭环状态。
 * - 3.4-E 数据打通：直接读取执行链路的同一份评价快照。
 *
 * 仅使用 Node 内建模块，运行：node apps/dashboard/src/server.mjs
 */

import { createServer } from 'node:http';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** 向上查找仓库根（含 pnpm-workspace.yaml），据此定位 .uxq 存储与 public 目录。 */
function findRepoRoot(start) {
  let dir = start;
  for (let i = 0; i < 12; i++) {
    if (existsSync(path.join(dir, 'pnpm-workspace.yaml'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(start, '../../..');
}

const repoRoot = findRepoRoot(here);
const storeRoot = process.env.DASHBOARD_STORE_ROOT || path.join(repoRoot, '.uxq', 'runs');
const governanceRoot =
  process.env.DASHBOARD_GOVERNANCE_ROOT || path.join(repoRoot, '.uxq', 'dashboard', 'governance');
const publicDir = path.join(here, '..', 'public');
const demoFile = path.join(here, '..', 'data', 'demo-snapshot.json');
const port = Number(process.env.PORT || 8787);

const memoryGovernance = new Map();

function safeRunId(runId) {
  return /^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(runId);
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

/** 将一份 EvaluationSnapshot 归一化为面板所需视图（3.4-A 数据需求）。 */
function projectSnapshot(runId, source, snapshot) {
  const evaluation = snapshot.evaluation || {};
  const scores = snapshot.scores || [];
  const dimensions = snapshot.dimensions || [];
  const findings = snapshot.findings || [];
  const scored = scores.filter((s) => s.status === 'SCORED');
  const byMetric = new Map();
  for (const s of scored) {
    if (typeof s.value === 'number') byMetric.set(s.metricId, s);
  }
  const dimensionViews = dimensions.map((d) => ({
    dimensionId: d.dimensionId,
    status: d.status,
    weight: d.weight,
    coverage: d.coverage,
    excludedMetricIds: d.excludedMetricIds || [],
    limitations: d.limitations || [],
  }));
  return {
    runId,
    source,
    createdAt: evaluation.createdAt,
    evaluationStatus: evaluation.evaluationStatus,
    overallOutcome: evaluation.overallOutcome,
    overallScore: evaluation.overallScore,
    coverage: evaluation.coverage,
    scoredMetricCount: scored.length,
    metricScores: scored.map((s) => ({
      metricId: s.metricId,
      value: s.value,
      weight: s.weight,
      status: s.status,
    })),
    dimensions: dimensionViews,
    findings: findings.map((f) => ({
      id: f.id,
      title: f.title,
      type: f.type,
      severity: f.severity,
      priority: f.priority,
      confidence: f.confidence,
      lifecycle: f.lifecycle,
      problemKey: f.problemKey,
      rootCauseHypothesisIds: f.rootCauseHypothesisIds || [],
      recommendationIds: f.recommendationIds || [],
      verificationResultIds: f.verificationResultIds || [],
    })),
    byMetricCount: byMetric.size,
  };
}

async function loadDemo() {
  if (!existsSync(demoFile)) return null;
  const demo = await readJson(demoFile);
  return {
    runId: `demo-${demo.id}`,
    source: 'demo',
    view: projectSnapshot(`demo-${demo.id}`, 'demo', demo.snapshot),
  };
}

async function loadRealRuns() {
  if (!existsSync(storeRoot)) return [];
  const entries = await readdir(storeRoot, { withFileTypes: true });
  const runs = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || !safeRunId(entry.name)) continue;
    const snapshotFile = path.join(storeRoot, entry.name, 'snapshots.json');
    if (!existsSync(snapshotFile)) continue;
    try {
      const arr = await readJson(snapshotFile);
      const snapshot = Array.isArray(arr) ? arr[arr.length - 1] : arr;
      if (!snapshot || !snapshot.evaluation) continue;
      runs.push({
        runId: entry.name,
        source: 'uxq',
        view: projectSnapshot(entry.name, 'uxq', snapshot),
      });
    } catch {
      // 跳过无法解析的历史运行，不影响面板整体可用性。
    }
  }
  return runs;
}

async function allRuns() {
  const demo = await loadDemo();
  const real = await loadRealRuns();
  const map = new Map();
  if (demo) map.set(demo.runId, demo);
  for (const r of real) map.set(r.runId, r);
  return [...map.values()].sort((a, b) =>
    String(b.view.createdAt).localeCompare(String(a.view.createdAt)),
  );
}

async function findRun(runId) {
  const runs = await allRuns();
  return runs.find((r) => r.runId === runId);
}

async function governancePath(runId) {
  return path.join(governanceRoot, `${runId}.json`);
}

async function loadGovernance(runId) {
  if (memoryGovernance.has(runId)) return memoryGovernance.get(runId);
  const file = await governancePath(runId);
  if (existsSync(file)) {
    try {
      const data = await readJson(file);
      memoryGovernance.set(runId, data);
      return data;
    } catch {
      return {};
    }
  }
  return {};
}

async function saveGovernance(runId, data) {
  memoryGovernance.set(runId, data);
  try {
    await mkdir(governanceRoot, { recursive: true });
    await writeFile(await governancePath(runId), JSON.stringify(data, null, 2), 'utf8');
  } catch {
    // 落盘失败时保留内存状态，面板当次会话仍可用。
  }
}

const DECISION_TRANSITION = {
  CONFIRM: 'CONFIRMED',
  REJECT: 'INVALID',
  CLOSE: 'CLOSED',
};

async function applyDecision(runId, findingId, decision, note) {
  if (!DECISION_TRANSITION[decision]) {
    return { error: '未知治理动作，仅支持 CONFIRM / REJECT / CLOSE' };
  }
  const run = await findRun(runId);
  if (!run) return { error: '运行不存在' };
  const finding = run.view.findings.find((f) => f.id === findingId);
  if (!finding) return { error: 'Finding 不存在' };
  const governance = await loadGovernance(runId);
  const record = {
    findingId,
    decision,
    lifecycle: DECISION_TRANSITION[decision],
    note: note || '',
    updatedAt: new Date().toISOString(),
  };
  governance[findingId] = record;
  await saveGovernance(runId, governance);
  return { record };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) req.destroy();
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
  });
}

async function serveStatic(res, urlPath) {
  const file = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const target = path.join(publicDir, file);
  if (!target.startsWith(publicDir) || !existsSync(target)) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const content = await readFile(target);
  const type = file.endsWith('.html')
    ? 'text/html; charset=utf-8'
    : file.endsWith('.css')
      ? 'text/css; charset=utf-8'
      : file.endsWith('.js')
        ? 'text/javascript; charset=utf-8'
        : 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  res.end(content);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://localhost:${port}`);
    const segments = url.pathname.split('/').filter(Boolean);

    if (segments[0] === 'api') {
      if (req.method === 'GET' && segments.length === 2 && segments[1] === 'runs') {
        const runs = await allRuns();
        sendJson(res, 200, {
          storeRoot: existsSync(storeRoot) ? storeRoot : null,
          count: runs.length,
          runs: runs.map((r) => r.view),
        });
        return;
      }
      if (segments[1] === 'runs' && safeRunId(segments[2] || '')) {
        const runId = segments[2];
        if (req.method === 'GET' && segments.length === 3) {
          const run = await findRun(runId);
          if (!run) {
            sendJson(res, 404, { error: '运行不存在' });
            return;
          }
          const governance = await loadGovernance(runId);
          sendJson(res, 200, { view: run.view, governance });
          return;
        }
        if (
          req.method === 'POST' &&
          segments[3] === 'findings' &&
          segments[4] &&
          safeRunId(segments[4])
        ) {
          const body = await readBody(req);
          const result = await applyDecision(runId, segments[4], body.decision, body.note);
          if (result.error) {
            sendJson(res, 400, { error: result.error });
            return;
          }
          sendJson(res, 200, result);
          return;
        }
      }
      sendJson(res, 404, { error: '未知接口' });
      return;
    }

    if (req.method === 'GET') {
      if (url.pathname === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }
      await serveStatic(res, url.pathname);
      return;
    }
    res.writeHead(405, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Method Not Allowed');
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : '内部错误' });
  }
});

server.listen(port, () => {
  console.log(`UXQ Dashboard 已启动： http://localhost:${port}`);
  console.log(
    `评价数据源： ${existsSync(storeRoot) ? storeRoot : '(未发现 .uxq/runs，仅用 demo 数据集)'}`,
  );
});
