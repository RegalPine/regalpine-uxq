/**
 * 维度级覆盖率阈值测试（UXQ-IMP-01-02 §20.3）
 *
 * 验证 effectiveMinimumCoverage = max(global, dimension) 在
 * shouldBlockAggregation 中正确生效。
 */

import { describe, expect, it } from 'vitest';
import type { ScoringPolicy, ScoreResult, DimensionId } from '@uxq/contracts';
import { effectiveMinimumCoverage, aggregateDimension } from '../src/index.js';

// --- effectiveMinimumCoverage 纯函数单元测试 ---

describe('effectiveMinimumCoverage', () => {
  it('global=0 / dim=0 → 0', () => {
    expect(effectiveMinimumCoverage(0, 0)).toBe(0);
  });
  it('global=0.8 / dim=0 → 0.8（全局更严）', () => {
    expect(effectiveMinimumCoverage(0.8, 0)).toBe(0.8);
  });
  it('global=0 / dim=0.8 → 0.8（维度更严）', () => {
    expect(effectiveMinimumCoverage(0, 0.8)).toBe(0.8);
  });
  it('global=0.5 / dim=0.8 → 0.8（维度更严）', () => {
    expect(effectiveMinimumCoverage(0.5, 0.8)).toBe(0.8);
  });
  it('global=0.8 / dim=0.5 → 0.8（全局更严）', () => {
    expect(effectiveMinimumCoverage(0.8, 0.5)).toBe(0.8);
  });
  it('undefined dim 阈值等同 0', () => {
    expect(effectiveMinimumCoverage(0.6, undefined)).toBe(0.6);
  });
});

// --- aggregateDimension 集成测试 ---

function makePolicy(globalMin: number, dimMin: number): ScoringPolicy {
  return {
    id: 'policy-test',
    schemaVersion: '1.0.0',
    createdAt: '2026-01-01T00:00:00Z',
    version: '1.0.0',
    status: 'ACTIVE',
    bindings: [
      { metricId: 'm1', dimensionId: 'D01', normalization: { method: 'NONE' }, weight: 1 },
      { metricId: 'm2', dimensionId: 'D01', normalization: { method: 'NONE' }, weight: 1 },
    ],
    dimensions: [{ dimensionId: 'D01', weight: 1, minimumCoverage: dimMin }],
    missingPolicy: 'EXCLUDE_WITH_DISCLOSURE',
    minimumCoverage: globalMin,
    allowPartial: true,
    criticalRuleIds: [],
    riskSeverities: [],
    rationale: 'test',
  } as unknown as ScoringPolicy;
}

function score(id: string, status: ScoreResult['status'], weight = 1): ScoreResult {
  return {
    id,
    schemaVersion: '1.0.0',
    createdAt: '2026-01-01T00:00:00Z',
    runId: 'run-1',
    metricResultId: `mr-${id}`,
    metricId: id,
    policyId: 'policy-test',
    policyVersion: '1.0.0',
    weight,
    calculatedAt: '2026-01-01T00:00:00Z',
    status,
    ...(status === 'SCORED' ? { value: 80 } : {}),
  } as ScoreResult;
}

describe('aggregateDimension 维度覆盖率阈值', () => {
  it('global=0 / dim=0 → ratio=0.5 不阻断', () => {
    const policy = makePolicy(0, 0);
    const scores = [score('m1', 'SCORED'), score('m2', 'INSUFFICIENT_INPUTS')];
    const result = aggregateDimension(policy, 'D01', scores, 'run-1', '2026-01-01T00:00:00Z');
    expect(result.status).toBe('SCORED');
  });

  it('global=0.8 / dim=0 / ratio=0.5 → 阻断（全局更严）', () => {
    const policy = makePolicy(0.8, 0);
    const scores = [score('m1', 'SCORED'), score('m2', 'INSUFFICIENT_INPUTS')];
    const result = aggregateDimension(policy, 'D01', scores, 'run-1', '2026-01-01T00:00:00Z');
    expect(result.status).toBe('INSUFFICIENT_INPUTS');
  });

  it('global=0 / dim=0.8 / ratio=0.5 → 阻断（维度更严）', () => {
    const policy = makePolicy(0, 0.8);
    const scores = [score('m1', 'SCORED'), score('m2', 'INSUFFICIENT_INPUTS')];
    const result = aggregateDimension(policy, 'D01', scores, 'run-1', '2026-01-01T00:00:00Z');
    expect(result.status).toBe('INSUFFICIENT_INPUTS');
  });

  it('global=0.5 / dim=0.8 / ratio=0.6 → 阻断（维度阈值 0.8 更严）', () => {
    const policy = makePolicy(0.5, 0.8);
    const scores = [
      score('m1', 'SCORED'),
      score('m2', 'SCORED'),
      score('m3', 'INSUFFICIENT_INPUTS'),
    ];
    // Add m3 binding
    policy.bindings.push({
      metricId: 'm3',
      dimensionId: 'D01',
      normalization: { method: 'NONE' },
      weight: 1,
    } as never);
    const result = aggregateDimension(policy, 'D01', scores, 'run-1', '2026-01-01T00:00:00Z');
    // ratio = 2/3 ≈ 0.667 < 0.8
    expect(result.status).toBe('INSUFFICIENT_INPUTS');
  });

  it('global=0.8 / dim=0.5 / ratio=0.9 → 阻断（全局阈值 0.8 适用）', () => {
    const policy = makePolicy(0.8, 0.5);
    const scores = [
      score('m1', 'SCORED'),
      score('m2', 'SCORED'),
      score('m3', 'INSUFFICIENT_INPUTS'),
    ];
    policy.bindings.push({
      metricId: 'm3',
      dimensionId: 'D01',
      normalization: { method: 'NONE' },
      weight: 1,
    } as never);
    const result = aggregateDimension(policy, 'D01', scores, 'run-1', '2026-01-01T00:00:00Z');
    // ratio = 2/3 ≈ 0.667 < 0.8 (global stricter)
    expect(result.status).toBe('INSUFFICIENT_INPUTS');
  });

  it('ratio 恰等于阈值 → 不阻断', () => {
    const policy = makePolicy(0.5, 0.5);
    const scores = [score('m1', 'SCORED'), score('m2', 'INSUFFICIENT_INPUTS')];
    const result = aggregateDimension(policy, 'D01', scores, 'run-1', '2026-01-01T00:00:00Z');
    // ratio = 1/2 = 0.5, threshold = max(0.5, 0.5) = 0.5 → NOT blocked (ratio >= threshold)
    expect(result.status).toBe('SCORED');
  });
});
