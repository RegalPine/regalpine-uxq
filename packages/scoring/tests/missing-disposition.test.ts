/**
 * 缺失数据策略测试（UXQ-IMP-01-03 §4.2、§5）
 *
 * 覆盖：
 * - classifyMissing / classifyScoreMissing 六种状态映射
 * - IMPUTE_WITH_METHOD 显式拒绝
 * - 非 MEASURED 不产生数值分数、EXCLUDED 保留在分母
 * - aggregateDimension 结构化 limitations 标签替代中文子串匹配
 */

import { describe, expect, it } from 'vitest';
import type {
  MeasurementStatus,
  MetricResult,
  ScoringPolicy,
  ScoreResult,
  ScoreBinding,
} from '@uxq/contracts';
import {
  classifyMissing,
  classifyScoreMissing,
  scoreLimitationTag,
  hasImputedLimitation,
  IMPUTED_TAG,
  MISSING_TAG_PREFIX,
} from '../src/missing.js';
import { aggregateDimension, scoreMetric } from '../src/index.js';

// --- 纯函数：状态映射 ---

describe('classifyMissing（MeasurementStatus → 语义标签）', () => {
  const cases: [MeasurementStatus, string, boolean][] = [
    ['MEASURED', 'MEASURED', false],
    ['NOT_EVALUATED', 'NOT_MEASURED', true],
    ['EXECUTION_FAILED', 'MEASUREMENT_FAILED', true],
    ['INSUFFICIENT_EVIDENCE', 'MEASUREMENT_FAILED', true],
    ['NOT_APPLICABLE', 'NOT_APPLICABLE', true],
    ['INVALID', 'INVALID', true],
  ];
  it.each(cases)('%s → %s（excludedFromScoring=%s）', (status, label, excluded) => {
    const d = classifyMissing(status);
    expect(d.semanticLabel).toBe(label);
    expect(d.excludedFromScoring).toBe(excluded);
  });
});

describe('classifyScoreMissing / scoreLimitationTag', () => {
  it('NOT_SCORED → MISSING:NOT_APPLICABLE', () => {
    expect(classifyScoreMissing('NOT_SCORED').semanticLabel).toBe('NOT_APPLICABLE');
    expect(scoreLimitationTag('NOT_SCORED')).toBe(`${MISSING_TAG_PREFIX}NOT_APPLICABLE`);
  });
  it('INSUFFICIENT_INPUTS → MISSING:NOT_MEASURED', () => {
    expect(scoreLimitationTag('INSUFFICIENT_INPUTS')).toBe(`${MISSING_TAG_PREFIX}NOT_MEASURED`);
  });
  it('CALCULATION_FAILED → MISSING:MEASUREMENT_FAILED', () => {
    expect(scoreLimitationTag('CALCULATION_FAILED')).toBe(
      `${MISSING_TAG_PREFIX}MEASUREMENT_FAILED`,
    );
  });
});

describe('hasImputedLimitation', () => {
  it('识别结构化插补标记', () => {
    expect(hasImputedLimitation([IMPUTED_TAG])).toBe(true);
    expect(hasImputedLimitation([`${IMPUTED_TAG}:mean`])).toBe(true);
  });
  it('中文子串与缺失标签不触发（回归脆弱的 includes 判定）', () => {
    expect(hasImputedLimitation(['存在插补分数'])).toBe(false);
    expect(hasImputedLimitation([`${MISSING_TAG_PREFIX}NOT_MEASURED`])).toBe(false);
    expect(hasImputedLimitation([])).toBe(false);
  });
});

// --- scoreMetric：非 MEASURED 不补零不近似 ---

function binding(metricId: string): ScoreBinding {
  return { metricId, dimensionId: 'D01', normalization: 'NONE', weight: 1 } as ScoreBinding;
}
function metric(id: string, status: MeasurementStatus, value?: unknown): MetricResult {
  return {
    id,
    schemaVersion: '1.0.0',
    createdAt: '2026-01-01T00:00:00Z',
    runId: 'run-1',
    metricId: `def-${id}`,
    dimensionId: 'D01',
    status,
    value,
  } as unknown as MetricResult;
}
const policy = { id: 'p', version: '1.0.0' } as ScoringPolicy;
const NOW = '2026-01-01T00:00:00Z';

describe('scoreMetric 缺失语义', () => {
  it('MEASURED 数值 → SCORED', () => {
    const r = scoreMetric(policy, binding('m1'), metric('mr1', 'MEASURED', 42), 'run-1', NOW);
    expect(r.status).toBe('SCORED');
  });
  it('NOT_EVALUATED → 非 SCORED 且无数值', () => {
    const r = scoreMetric(policy, binding('m1'), metric('mr1', 'NOT_EVALUATED'), 'run-1', NOW);
    expect(r.status).not.toBe('SCORED');
    expect(r.status === 'SCORED' ? r.value : undefined).toBeUndefined();
    expect(r.status !== 'SCORED' ? r.reason : undefined).toBeTruthy();
  });
  it('NOT_APPLICABLE → NOT_SCORED', () => {
    const r = scoreMetric(policy, binding('m1'), metric('mr1', 'NOT_APPLICABLE'), 'run-1', NOW);
    expect(r.status).toBe('NOT_SCORED');
  });
});

// --- aggregateDimension：结构化 limitations 标签 + 分母保留 ---

function makePolicy(missingPolicy: ScoringPolicy['missingPolicy']): ScoringPolicy {
  return {
    id: 'policy-test',
    schemaVersion: '1.0.0',
    createdAt: NOW,
    version: '1.0.0',
    status: 'ACTIVE',
    bindings: [
      { metricId: 'm1', dimensionId: 'D01', normalization: { method: 'NONE' }, weight: 1 },
      { metricId: 'm2', dimensionId: 'D01', normalization: { method: 'NONE' }, weight: 1 },
    ],
    dimensions: [{ dimensionId: 'D01', weight: 1, minimumCoverage: 0 }],
    missingPolicy,
    minimumCoverage: 0,
    allowPartial: true,
    criticalRuleIds: [],
    riskSeverities: [],
    rationale: 'test',
  } as unknown as ScoringPolicy;
}
function score(id: string, status: ScoreResult['status']): ScoreResult {
  return {
    id,
    schemaVersion: '1.0.0',
    createdAt: NOW,
    runId: 'run-1',
    metricResultId: `mr-${id}`,
    metricId: id,
    policyId: 'p',
    policyVersion: '1.0.0',
    weight: 1,
    calculatedAt: NOW,
    status,
    ...(status === 'SCORED' ? { value: 80 } : {}),
  } as ScoreResult;
}

describe('aggregateDimension 缺失披露', () => {
  it('被排除评分写入结构化 MISSING 标签', () => {
    const result = aggregateDimension(
      makePolicy('EXCLUDE_WITH_DISCLOSURE'),
      'D01',
      [score('m1', 'SCORED'), score('m2', 'INSUFFICIENT_INPUTS')],
      'run-1',
      NOW,
    );
    expect(result.limitations).toEqual([`${MISSING_TAG_PREFIX}NOT_MEASURED`]);
    expect(result.excludedMetricIds).toEqual(['m2']);
    // EXCLUDED 保留在分母：applicable=2, measured=1 → ratio=0.5
    expect(result.coverage.applicable).toBe(2);
    expect(result.coverage.ratio).toBeCloseTo(0.5);
  });

  it('IMPUTE_WITH_METHOD 显式拒绝（尚未实现）', () => {
    const p = makePolicy('IMPUTE_WITH_METHOD');
    expect(() => aggregateDimension(p, 'D01', [score('m1', 'SCORED')], 'run-1', NOW)).toThrowError(
      /UNSUPPORTED_MISSING_POLICY|插补/,
    );
  });
});
