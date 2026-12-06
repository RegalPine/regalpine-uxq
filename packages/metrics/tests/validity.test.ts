import { describe, expect, it } from 'vitest';
import { parseContract } from '@uxq/contracts';
import type { MetricDefinition } from '@uxq/contracts';
import type { Timestamp } from '@uxq/core';
import {
  assessMetricValidity,
  constructValidityDisclosure,
  isProxyMetric,
  measurementCategory,
} from '../src/index.js';

const now = '2026-01-01T00:00:00Z' as Timestamp;
/** 完整有效性声明的基础指标（自动化、lower-is-better）。 */
const base: MetricDefinition = {
  id: 'metric-1',
  schemaVersion: '1.0.0',
  createdAt: now,
  version: '1.0.0',
  implementationVersion: '1.0.0',
  name: '首次内容绘制',
  description: '页面渲染速度',
  dimensionId: 'D02',
  metricType: 'OBS',
  valueKind: 'NUMBER',
  direction: 'LOWER_IS_BETTER',
  sourceKey: 'fcp',
  unit: 'ms',
  aggregation: 'P95',
  minimumSamples: 1,
  required: true,
  applicable: true,
  evidenceRequired: false,
  limitations: [],
  operationalDefinition: '取导航至首次内容绘制事件的时间戳差值，P95 聚合。',
  measurementApproach: 'AUTOMATED',
  validity: { reliabilityBasis: 'PerformanceObserver LCP/FCP 标准事件', applicabilityLimits: [] },
};

describe('测量类型分类（2.4-B）', () => {
  it('优先使用显式 measurementApproach', () => {
    expect(measurementCategory({ ...base, measurementApproach: 'BEHAVIORAL' })).toBe('BEHAVIORAL');
  });
  it('缺省依据 metricType 归类', () => {
    const { measurementApproach: _omit, ...noApproach } = base;
    expect(measurementCategory({ ...noApproach, metricType: 'EXPERT' })).toBe('EXPERT_REVIEW');
    expect(measurementCategory({ ...noApproach, metricType: 'SUBJECTIVE' })).toBe('USER_RESEARCH');
    expect(measurementCategory({ ...noApproach, metricType: 'OBS' })).toBe('AUTOMATED');
    expect(measurementCategory({ ...noApproach, metricType: 'PROXY' })).toBe('AUTOMATED');
  });
});

describe('代理指标标记与构念效度（2.4-D）', () => {
  it('PROXY 类型或 validity.isProxy 视为代理指标', () => {
    expect(isProxyMetric({ ...base, metricType: 'PROXY' })).toBe(true);
    expect(isProxyMetric({ ...base, validity: { ...base.validity, isProxy: true } })).toBe(true);
    expect(isProxyMetric(base)).toBe(false);
  });
  it('代理指标始终给出披露，缺省生成说明文本', () => {
    const proxy = { ...base, metricType: 'PROXY' as const };
    expect(constructValidityDisclosure(base)).toBeNull();
    const disclosed = constructValidityDisclosure({
      ...proxy,
      validity: { ...proxy.validity, constructValidity: '滚动深度近似参与度' },
    });
    expect(disclosed).toBe('滚动深度近似参与度');
    const auto = constructValidityDisclosure(proxy);
    expect(auto).toBeTruthy();
    expect(auto).toContain('代理指标');
  });
});

describe('有效性声明完整性评估（2.4-A/C）', () => {
  it('完整声明时判定为 complete', () => {
    const assessment = assessMetricValidity(base);
    expect(assessment.complete).toBe(true);
    expect(assessment.missing).toEqual([]);
    expect(assessment.category).toBe('AUTOMATED');
    expect(assessment.disclosure).toContain('测量类型：AUTOMATED');
  });
  it('缺少操作性定义/可靠性依据时列入缺失清单', () => {
    const { operationalDefinition: _o, measurementApproach: _m, ...partial } = base;
    const assessment = assessMetricValidity({ ...partial, validity: { reliabilityBasis: '' } });
    expect(assessment.complete).toBe(false);
    expect(assessment.missing.join()).toContain('操作性定义');
    expect(assessment.missing.join()).toContain('测量类型');
    expect(assessment.missing.join()).toContain('measurementApproach');
  });
  it('代理指标缺构念效度说明被判定不完整', () => {
    const { constructValidity: _c, ...validity } = base.validity ?? {};
    const proxy = { ...base, metricType: 'PROXY' as const, validity };
    const assessment = assessMetricValidity(proxy);
    expect(assessment.proxy).toBe(true);
    expect(assessment.constructValidityDisclosed).toBe(false);
    expect(assessment.missing.join()).toContain('构念效度');
  });
  it('TARGET_RANGE 缺基准来源被判定不完整', () => {
    const { benchmarkSource: _b, ...validity } = base.validity ?? {};
    const target = {
      ...base,
      direction: 'TARGET_RANGE' as const,
      minimum: 0,
      maximum: 100,
      validity,
    };
    const assessment = assessMetricValidity(target);
    expect(assessment.missing.join()).toContain('基准来源');
    const withBench = assessMetricValidity({
      ...target,
      validity: { ...validity, benchmarkSource: '行业 LCP 基准' },
    });
    expect(withBench.missing.join()).not.toContain('基准来源');
  });
  it('适用限制会体现在披露说明中', () => {
    const limited = {
      ...base,
      validity: { ...base.validity, applicabilityLimits: ['仅 SPA', '不含 SSR'] },
    };
    expect(assessMetricValidity(limited).disclosure).toContain('适用限制：仅 SPA；不含 SSR');
  });
});

describe('契约向后兼容（2.4-E）', () => {
  it('扩展字段为可选，旧定义仍可解析', () => {
    const { operationalDefinition: _od, measurementApproach: _ma, validity: _v, ...legacy } = base;
    expect(() => parseContract('MetricDefinition', legacy)).not.toThrow();
    expect(() => parseContract('MetricDefinition', base)).not.toThrow();
  });
});
