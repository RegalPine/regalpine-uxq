import { describe, expect, it } from 'vitest';
import type { Timestamp } from '@uxq/core';
import {
  PromptRegistry,
  annotateAiFinding,
  assertAiDoesNotAlterMeasurements,
  confirmAiFinding,
  linkImprovement,
} from '../src/index.js';

const now = '2026-01-01T00:00:00Z' as Timestamp;

describe('AI 参与边界（3.3-A）', () => {
  it('AI 不得改写确定性测量值', () => {
    const deterministic = [{ metricId: 'm1', value: 42 }];
    expect(() =>
      assertAiDoesNotAlterMeasurements([{ metricId: 'm1', value: 99 }], deterministic),
    ).toThrow('AI 不得修改确定性测量结果');
  });
  it('一致值与新增补充指标允许', () => {
    const deterministic = [{ metricId: 'm1', value: 42 }];
    expect(() =>
      assertAiDoesNotAlterMeasurements([{ metricId: 'm1', value: 42 }], deterministic),
    ).not.toThrow();
    expect(() =>
      assertAiDoesNotAlterMeasurements([{ metricId: 'm2', value: 7 }], deterministic),
    ).not.toThrow();
  });
});

describe('AI 输出标注与来源区分（3.3-B/C）', () => {
  it('标注必须含推理依据与证据，默认人工未确认', () => {
    const finding = annotateAiFinding('f-1', {
      inferenceBasis: '多处对比度不足且集中在首屏',
      evidenceIds: ['ev-1', 'ev-2'],
      confidence: 'MEDIUM',
      promptVersion: 'diag-2026-01',
    });
    expect(finding.origin).toBe('AI_ASSISTED');
    expect(finding.annotation?.humanConfirmation).toBe('UNREVIEWED');
    expect(finding.annotation?.evidenceIds).toEqual(['ev-1', 'ev-2']);
    expect(() =>
      annotateAiFinding('f-2', {
        inferenceBasis: '',
        evidenceIds: ['e'],
        confidence: 'LOW',
        promptVersion: 'p',
      }),
    ).toThrow();
    expect(() =>
      annotateAiFinding('f-2', {
        inferenceBasis: 'x',
        evidenceIds: [],
        confidence: 'LOW',
        promptVersion: 'p',
      }),
    ).toThrow();
  });
  it('确认前为 UNREVIEWED，确认后写入决定', () => {
    const finding = annotateAiFinding('f-1', {
      inferenceBasis: 'x',
      evidenceIds: ['e'],
      confidence: 'HIGH',
      promptVersion: 'p',
    });
    expect(confirmAiFinding(finding, 'ACCEPTED').annotation?.humanConfirmation).toBe('ACCEPTED');
    expect(() =>
      confirmAiFinding({ findingId: 'd-1', origin: 'DETERMINISTIC' }, 'REJECTED'),
    ).toThrow('仅 AI 辅助');
  });
});

describe('改进建议关联（3.3-D）', () => {
  it('必须关联目标 Finding 与证据', () => {
    expect(() =>
      linkImprovement({ targetFindingId: '', evidenceIds: ['e'], description: '提高对比度', now }),
    ).toThrow('目标 Finding');
    expect(() =>
      linkImprovement({ targetFindingId: 'f-1', evidenceIds: [], description: 'x', now }),
    ).toThrow('关联证据');
  });
  it('可关联根因与验证形成闭环', () => {
    const suggestion = linkImprovement({
      targetFindingId: 'f-1',
      evidenceIds: ['ev-1'],
      description: '为首屏文本提高对比度至 4.5:1',
      rootCauseHypothesisId: 'rc-1',
      verificationResultId: 'vr-1',
      now,
    });
    expect(suggestion.targetFindingId).toBe('f-1');
    expect(suggestion.rootCauseHypothesisId).toBe('rc-1');
    expect(suggestion.verificationResultId).toBe('vr-1');
  });
});

describe('Prompt 版本管理与效果评估（3.3-E）', () => {
  it('注册即激活，重复版本拒绝，退役清除激活版本', () => {
    const registry = new PromptRegistry();
    registry.register('诊断提示词 v1', '1.0.0', now);
    expect(registry.current()).toBe('1.0.0');
    expect(() => registry.register('dup', '1.0.0', now)).toThrow('已存在');
    registry.retire('1.0.0');
    expect(registry.current()).toBeUndefined();
    expect(registry.get('1.0.0')!.status).toBe('RETIRED');
  });
  it('采纳率基于人工确认样本', () => {
    const registry = new PromptRegistry();
    expect(
      registry.acceptanceRate({ promptVersion: '1.0.0', generated: 10, accepted: 6, rejected: 4 }),
    ).toBeCloseTo(0.6);
    expect(
      registry.acceptanceRate({ promptVersion: '1.0.0', generated: 0, accepted: 0, rejected: 0 }),
    ).toBe(0);
  });
});
