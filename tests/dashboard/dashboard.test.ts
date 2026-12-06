/**
 * UXQ Quality Dashboard 集成冒烟测试（UXQ-IMP-03-04 / 计划 3.4）。
 *
 * 以子进程启动零依赖 HTTP 服务（隔离的临时存储根），验证：
 * - 运行列表接口返回 demo 数据集（3.4-E 数据打通）。
 * - 单运行投影包含维度 / Finding（3.4-B/C）。
 * - Finding 治理动作可写入并回读（3.4-C）。
 */

import { spawn } from 'node:child_process';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

interface FindingView {
  id: string;
}
interface RunView {
  runId: string;
  source: string;
  dimensions: unknown[];
  findings: FindingView[];
}
interface RunsResponse {
  count: number;
  runs: RunView[];
}
interface RunResponse {
  view: RunView;
  governance: Record<string, { decision: string; lifecycle: string }>;
}
interface DecisionResponse {
  record: { lifecycle: string };
}
interface ErrorResponse {
  error: string;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const serverFile = path.resolve(here, '../../apps/dashboard/src/server.mjs');
const port = 8790 + Math.floor(Math.random() * 50);
const base = `http://127.0.0.1:${port}`;

let child: ReturnType<typeof spawn> | undefined;

async function fetchJson<T>(url: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const res = await fetch(url, init);
  return { status: res.status, body: (await res.json()) as T };
}

async function waitForServer(deadlineMs = 8000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < deadlineMs) {
    try {
      const res = await fetch(`${base}/api/runs`);
      if (res.ok) return;
    } catch {
      // 服务尚未就绪，继续轮询。
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Dashboard 服务未在预期时间内就绪');
}

beforeAll(async () => {
  const storeRoot = await mkdtemp(path.join(tmpdir(), 'uxq-dash-store-'));
  const govRoot = await mkdtemp(path.join(tmpdir(), 'uxq-dash-gov-'));
  child = spawn(process.execPath, [serverFile], {
    env: {
      ...process.env,
      PORT: String(port),
      DASHBOARD_STORE_ROOT: storeRoot,
      DASHBOARD_GOVERNANCE_ROOT: govRoot,
    },
    stdio: 'ignore',
  });
  await waitForServer();
});

afterAll(() => {
  child?.kill();
});

async function demoRun(): Promise<RunView> {
  const list = await fetchJson<RunsResponse>(`${base}/api/runs`);
  const demo = list.body.runs.find((r) => r.source === 'demo');
  if (!demo) throw new Error('demo 数据集缺失');
  return demo;
}

describe('Dashboard HTTP 服务', () => {
  it('运行列表包含 demo 数据集', async () => {
    const { status, body } = await fetchJson<RunsResponse>(`${base}/api/runs`);
    expect(status).toBe(200);
    expect(body.count).toBeGreaterThanOrEqual(1);
    expect(body.runs.some((r) => r.source === 'demo')).toBe(true);
  });

  it('单运行投影包含维度与 Finding（3.4-B/C）', async () => {
    const demo = await demoRun();
    const { status, body } = await fetchJson<RunResponse>(
      `${base}/api/runs/${encodeURIComponent(demo.runId)}`,
    );
    expect(status).toBe(200);
    expect(body.view.dimensions.length).toBeGreaterThan(0);
    expect(body.view.findings.length).toBeGreaterThan(0);
    expect(body.governance).toEqual({});
  });

  it('Finding 治理动作可持久化并回读（3.4-C）', async () => {
    const demo = await demoRun();
    const run = await fetchJson<RunResponse>(`${base}/api/runs/${encodeURIComponent(demo.runId)}`);
    const findingId = run.body.view.findings[0]!.id;
    const post = await fetchJson<DecisionResponse>(
      `${base}/api/runs/${encodeURIComponent(demo.runId)}/findings/${findingId}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision: 'CONFIRM', note: '集成测试确认' }),
      },
    );
    expect(post.status).toBe(200);
    expect(post.body.record.lifecycle).toBe('CONFIRMED');

    const reread = await fetchJson<RunResponse>(
      `${base}/api/runs/${encodeURIComponent(demo.runId)}`,
    );
    expect(reread.body.governance[findingId]!.decision).toBe('CONFIRM');
  });

  it('拒绝未知治理动作与非法运行 ID', async () => {
    const demo = await demoRun();
    const run = await fetchJson<RunResponse>(`${base}/api/runs/${encodeURIComponent(demo.runId)}`);
    const findingId = run.body.view.findings[0]!.id;
    const bad = await fetchJson<ErrorResponse>(
      `${base}/api/runs/${encodeURIComponent(demo.runId)}/findings/${findingId}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ decision: 'MAYBE' }),
      },
    );
    expect(bad.status).toBe(400);
    const notFound = await fetchJson<ErrorResponse>(
      `${base}/api/runs/${encodeURIComponent('../evil')}`,
    );
    expect(notFound.status).toBeGreaterThanOrEqual(400);
  });
});
