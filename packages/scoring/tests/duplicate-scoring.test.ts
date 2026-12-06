/**
 * 重复计分防护测试（UXQ-IMP-01-04 §10、§18.8）
 *
 * 验证 L1~L4 各层的正/反用例，确保 L3 不再是空壳。
 */

import { describe, expect, it } from 'vitest';
import type { ScoringPolicy, MetricResult, DimensionResult, ScoreBinding } from '@uxq/contracts';
import { checkDuplicateScoring } from '../src/index.js';

function makeBinding(metricId: string, overrides?: Partial<ScoreBinding>): ScoreBinding {
  return {
    metricId,
    weight: 1,
    normalization: 'NONE',
    ...overrides,
  } as ScoreBinding;
}

function makeMetricResult(
  metricId: string,
  dimensionId: string,
  observationIds: string[] = [],
): MetricResult {
  return {
    id: `mr-${metricId}`,
    schemaVersion: '1.0.0',
    createdAt: '2026-01-01T00:00:00Z',
    runId: 'run-1',
    metricId,
    metricVersion: '1.0.0',
    implementationVersion: '1.0.0',
    dimensionId,
    measuredAt: '2026-01-01T00:00:00Z',
    evidenceIds: [],
    observationIds,
    excludedSampleIds: [],
    sampleCount: 1,
    inputDigest: 'abc',
    status: 'MEASURED',
    value: 80,
  } as unknown as MetricResult;
}

function makeDimension(
  id: string,
  dimensionId: string,
  scoreResultIds: string[],
  excludedMetricIds: string[] = [],
): DimensionResult {
  return {
    id,
    schemaVersion: '1.0.0',
    createdAt: '2026-01-01T00:00:00Z',
    runId: 'run-1',
    dimensionId,
    scoreResultIds,
    excludedMetricIds,
    coverage: { planned: 1, applicable: 1, measured: 1, scored: 1, ratio: 1 },
    weight: 1,
    limitations: [],
    status: 'SCORED',
    value: 80,
  } as DimensionResult;
}

function makePolicy(bindings: ScoreBinding[], dimensions: string[]): ScoringPolicy {
  return {
    id: 'p1',
    schemaVersion: '1.0.0',
    createdAt: '2026-01-01T00:00:00Z',
    version: '1.0.0',
    status: 'ACTIVE',
    bindings,
    dimensions: dimensions.map((d) => ({ dimensionId: d, weight: 1, minimumCoverage: 0 })),
    missingPolicy: 'EXCLUDE_WITH_DISCLOSURE',
    minimumCoverage: 0,
    allowPartial: true,
    criticalRuleIds: [],
    riskSeverities: [],
    rationale: 'test',
  } as unknown as ScoringPolicy;
}

describe('checkDuplicateScoring', () => {
  describe('L1: 同一 metricId 重复绑定', () => {
    it('重复绑定报告 issue', () => {
      const policy = makePolicy([makeBinding('m1'), makeBinding('m1')], ['D01']);
      const issues = checkDuplicateScoring(policy, [makeMetricResult('m1', 'D01')], []);
      const l1 = issues.filter((i) => i.layer === 1);
      expect(l1.length).toBeGreaterThan(0);
    });
    it('无重复不报告', () => {
      const policy = makePolicy([makeBinding('m1'), makeBinding('m2')], ['D01']);
      const issues = checkDuplicateScoring(policy, [], []);
      expect(issues.filter((i) => i.layer === 1)).toHaveLength(0);
    });
  });

  describe('L2: 共享观测', () => {
    it('异组共享观测报告 issue', () => {
      const policy = makePolicy([makeBinding('m1'), makeBinding('m2')], ['D01']);
      const metrics = [
        makeMetricResult('m1', 'D01', ['obs-1']),
        makeMetricResult('m2', 'D01', ['obs-1']),
      ];
      const issues = checkDuplicateScoring(policy, metrics, []);
      const l2 = issues.filter((i) => i.layer === 2);
      expect(l2.length).toBeGreaterThan(0);
    });
    it('同 countingGroup 豁免', () => {
      const policy = makePolicy(
        [
          makeBinding('m1', { countingGroup: 'g1' } as never),
          makeBinding('m2', { countingGroup: 'g1' } as never),
        ],
        ['D01'],
      );
      const metrics = [
        makeMetricResult('m1', 'D01', ['obs-1']),
        makeMetricResult('m2', 'D01', ['obs-1']),
      ];
      const issues = checkDuplicateScoring(policy, metrics, []);
      const l2 = issues.filter((i) => i.layer === 2);
      expect(l2).toHaveLength(0);
    });
  });

  describe('L3: 同一 ScoreResult 被多维度引用', () => {
    it('跨维度重复报告 issue', () => {
      const policy = makePolicy([makeBinding('m1')], ['D01', 'D02']);
      const dims = [
        makeDimension('d1', 'D01', ['score-abc']),
        makeDimension('d2', 'D02', ['score-abc']),
      ];
      const issues = checkDuplicateScoring(policy, [makeMetricResult('m1', 'D01')], dims);
      const l3 = issues.filter((i) => i.layer === 3);
      expect(l3.length).toBeGreaterThan(0);
      expect(l3[0]?.description).toContain('score-abc');
    });
    it('正常各维度独立 score 不报告', () => {
      const policy = makePolicy([makeBinding('m1'), makeBinding('m2')], ['D01', 'D02']);
      const dims = [
        makeDimension('d1', 'D01', ['score-1']),
        makeDimension('d2', 'D02', ['score-2']),
      ];
      const metrics = [makeMetricResult('m1', 'D01'), makeMetricResult('m2', 'D02')];
      const issues = checkDuplicateScoring(policy, metrics, dims);
      const l3 = issues.filter((i) => i.layer === 3);
      expect(l3).toHaveLength(0);
    });
  });

  describe('L4: 指标维度未出现在结果中', () => {
    it('维度缺失报告 issue', () => {
      const policy = makePolicy([makeBinding('m1')], ['D01']);
      const metrics = [makeMetricResult('m1', 'D99')]; // D99 不在 policy.dimensions 中
      const dims = [makeDimension('d1', 'D01', [])];
      const issues = checkDuplicateScoring(policy, metrics, dims);
      const l4 = issues.filter((i) => i.layer === 4);
      expect(l4.length).toBeGreaterThan(0);
    });
    it('维度匹配不报告', () => {
      const policy = makePolicy([makeBinding('m1')], ['D01']);
      const metrics = [makeMetricResult('m1', 'D01')];
      const dims = [makeDimension('d1', 'D01', ['score-1'])];
      const issues = checkDuplicateScoring(policy, metrics, dims);
      const l4 = issues.filter((i) => i.layer === 4);
      expect(l4).toHaveLength(0);
    });
  });

  describe('正常路径（golden 场景等价）', () => {
    it('正常单维度双指标不触发任何新层', () => {
      const policy = makePolicy([makeBinding('m1'), makeBinding('m2')], ['D02']);
      const metrics = [
        makeMetricResult('m1', 'D02', ['obs-1']),
        makeMetricResult('m2', 'D02', ['obs-2']),
      ];
      const dims = [makeDimension('d1', 'D02', ['s1', 's2'])];
      const issues = checkDuplicateScoring(policy, metrics, dims);
      expect(issues).toHaveLength(0);
    });
  });
});
