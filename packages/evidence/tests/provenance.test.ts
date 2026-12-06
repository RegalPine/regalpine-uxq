import { describe, expect, it } from 'vitest';
import type {
  DimensionResult,
  EvaluationResult,
  Evidence,
  EvidenceLink,
  MetricResult,
  ScoreResult,
} from '@uxq/contracts';
import {
  evidenceForSubject,
  explainEvaluation,
  resolveProvenance,
  subjectsForEvidence,
  traceScoreResult,
} from '../src/index.js';

const now = '2026-01-01T00:00:00Z';
function ev(partial: Partial<Evidence> & { id: string }): Evidence {
  return {
    runId: 'run-1',
    sourceCategory: 'E1',
    materialType: 'DOM',
    sourceMethod: 'queryDom',
    lifecycle: 'VALIDATED',
    validity: 'VALID',
    summary: '证据',
    derivedFromIds: [],
    observedAt: now,
    privacy: {
      classification: 'INTERNAL',
      redacted: false,
      allowedPurposes: ['EVALUATION'],
      retentionUntil: '2026-02-01T00:00:00Z',
    },
    limitations: [],
    schemaVersion: '1.0.0',
    createdAt: now,
    ...partial,
  } as Evidence;
}

describe('Provenance 数据模型（2.3-B）', () => {
  it('单一原始证据带工件即形成完整链', () => {
    const origin = ev({
      id: 'ev-1',
      artifact: { path: 'a.png', digest: 'd', bytes: 10, mediaType: 'image/png' },
    });
    const chain = resolveProvenance('ev-1', [origin]);
    expect(chain.complete).toBe(true);
    expect(chain.originEvidenceIds).toEqual(['ev-1']);
    expect(chain.stages.at(-1)?.kind).toBe('ARTIFACT');
  });
  it('派生链回溯到原始来源并区分阶段', () => {
    const universe = [
      ev({ id: 'raw', stepId: 'capture', materialType: 'DOM' }),
      ev({
        id: 'mid',
        derivedFromIds: ['raw'],
        materialType: 'OBSERVATION',
        sourceMethod: 'extract',
      }),
      ev({
        id: 'leaf',
        derivedFromIds: ['mid'],
        materialType: 'RULE_CHECK',
        artifact: { path: 'r.json', digest: 'x', bytes: 3, mediaType: 'application/json' },
      }),
    ];
    const chain = resolveProvenance('leaf', universe);
    expect(chain.originEvidenceIds).toEqual(['raw']);
    expect(chain.stages.map((s) => s.kind)).toEqual(['COLLECTION', 'TRANSFORMATION', 'ARTIFACT']);
    expect(chain.complete).toBe(true);
  });
  it('悬空派生引用导致链不完整', () => {
    const chain = resolveProvenance('leaf', [
      ev({ id: 'leaf', derivedFromIds: ['missing'], content: { value: 1 } }),
    ]);
    expect(chain.complete).toBe(false);
    expect(chain.issues.join()).toContain('派生来源缺失');
  });
  it('派生循环被检测且不死循环', () => {
    const universe = [
      ev({ id: 'a', derivedFromIds: ['b'] }),
      ev({ id: 'b', derivedFromIds: ['a'] }),
    ];
    const chain = resolveProvenance('a', universe);
    expect(chain.issues.join()).toContain('循环');
    expect(chain.complete).toBe(false);
  });
});

describe('Evidence ↔ Metric ↔ Finding 关联（2.3-C）', () => {
  const links: EvidenceLink[] = [
    {
      evidenceId: 'ev-1',
      subjectId: 'metric-1',
      subjectType: 'MetricResult',
      relation: 'SUPPORTS',
      purpose: '支撑测量',
    },
    {
      evidenceId: 'ev-1',
      subjectId: 'finding-1',
      subjectType: 'Finding',
      relation: 'SUPPORTS',
      purpose: '支撑缺陷',
    },
    {
      evidenceId: 'ev-2',
      subjectId: 'metric-1',
      subjectType: 'MetricResult',
      relation: 'CONTEXTUALIZES',
      purpose: '背景',
    },
  ];
  it('按主体检索证据', () => {
    expect(evidenceForSubject(links, 'metric-1', 'MetricResult').sort()).toEqual(['ev-1', 'ev-2']);
    expect(evidenceForSubject(links, 'finding-1')).toEqual(['ev-1']);
  });
  it('反向检索证据支撑的主体', () => {
    const subjects = subjectsForEvidence(links, 'ev-1');
    expect(subjects.map((s) => s.subjectType).sort()).toEqual(['Finding', 'MetricResult']);
  });
});

describe('评分可解释追溯链 Overall→Dimension→Metric→Measurement→Evidence（2.3-E）', () => {
  const evidence = [
    ev({ id: 'ev-1', artifact: { path: 'p.png', digest: 'd', bytes: 1, mediaType: 'image/png' } }),
  ];
  const metric: MetricResult = {
    id: 'mr-1',
    metricId: 'm-1',
    evidenceIds: ['ev-1'],
    status: 'MEASURED',
    value: 42,
  } as unknown as MetricResult;
  const score: ScoreResult = {
    id: 'sc-1',
    metricId: 'm-1',
    metricResultId: 'mr-1',
  } as unknown as ScoreResult;
  const dimension: DimensionResult = {
    id: 'dr-1',
    dimensionId: 'D02',
    scoreResultIds: ['sc-1'],
  } as unknown as DimensionResult;
  const evaluation: EvaluationResult = {
    id: 'er-1',
    dimensionResultIds: ['dr-1'],
    overallScore: 80,
  } as unknown as EvaluationResult;
  const input = {
    evaluation,
    dimensions: [dimension],
    scores: [score],
    metrics: [metric],
    evidence,
  };

  it('完整链路从总体可追到证据', () => {
    const result = explainEvaluation(input);
    expect(result.complete).toBe(true);
    expect(result.overall.childIds).toEqual(['dr-1']);
    expect(result.evidenceIds).toEqual(['ev-1']);
    expect(result.perDimension['dr-1']!.nodes.some((n) => n.level === 'MEASUREMENT')).toBe(true);
    expect(result.perDimension['dr-1']!.nodes.some((n) => n.level === 'EVIDENCE')).toBe(true);
  });
  it('维度引用缺失评分导致不完整', () => {
    const broken = {
      ...input,
      scores: [],
      dimensions: [{ ...dimension, scoreResultIds: ['sc-x'] } as DimensionResult],
    };
    const result = explainEvaluation(broken);
    expect(result.complete).toBe(false);
    expect(result.gaps.join()).toContain('缺失评分');
  });
  it('测量已得却无证据时子链不完整', () => {
    const noEv: MetricResult = {
      id: 'mr-2',
      metricId: 'm-2',
      evidenceIds: [],
      status: 'MEASURED',
      value: 1,
    } as unknown as MetricResult;
    const chain = traceScoreResult(
      { id: 'sc-2', metricId: 'm-2', metricResultId: 'mr-2' } as unknown as ScoreResult,
      { metrics: [noEv], evidence },
    );
    expect(chain.complete).toBe(false);
    expect(chain.gaps.join()).toContain('无可追溯证据');
  });
  it('评分缺少对应测量记录被记为断链', () => {
    const chain = traceScoreResult(
      { id: 'sc-9', metricId: 'm-9', metricResultId: 'ghost' } as unknown as ScoreResult,
      { metrics: [metric], evidence },
    );
    expect(chain.complete).toBe(false);
    expect(chain.gaps.join()).toContain('MetricResult');
  });
});
