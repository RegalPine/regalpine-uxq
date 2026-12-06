/**
 * UX Metric 测量有效性（UXQ-IMP-02-04 / 计划 2.4）。
 *
 * - 2.4-A 操作性定义完整性
 * - 2.4-B 测量类型分类（Automated / Expert / Research / Behavioral）
 * - 2.4-C 有效性元数据（可靠性依据、基准来源、适用限制）
 * - 2.4-D 代理指标标记与构念效度说明（不将代理指标等同完整 UX 构念）
 */

import type { MetricDefinition } from '@uxq/contracts';

/** 测量类型（采集途径）分类。 */
export type MeasurementCategory = 'AUTOMATED' | 'EXPERT_REVIEW' | 'USER_RESEARCH' | 'BEHAVIORAL';

/** 指标有效性评估结果。 */
export interface MetricValidityAssessment {
  /** 是否具有完整的有效性声明（操作性定义 + 测量类型 + 关键元数据）。 */
  readonly complete: boolean;
  /** 缺失或不足的方面清单。 */
  readonly missing: readonly string[];
  /** 是否为代理指标。 */
  readonly proxy: boolean;
  /** 代理指标是否已给出构念效度说明。 */
  readonly constructValidityDisclosed: boolean;
  /** 推断或声明得到的测量类型分类。 */
  readonly category: MeasurementCategory;
  /** 面向报告的可读披露说明。 */
  readonly disclosure: string;
}

/**
 * 推断测量类型：优先使用显式 measurementApproach，
 * 否则依据 metricType 归类游戏（OBS/CALC/STRUCT/PROXY→自动，EXPERT→专家评审，SUBJECTIVE→用户研究）。
 */
export function measurementCategory(metric: MetricDefinition): MeasurementCategory {
  if (metric.measurementApproach) {
    return metric.measurementApproach;
  }
  switch (metric.metricType) {
    case 'EXPERT':
      return 'EXPERT_REVIEW';
    case 'SUBJECTIVE':
      return 'USER_RESEARCH';
    case 'OBS':
    case 'CALC':
    case 'STRUCT':
    case 'PROXY':
    default:
      return 'AUTOMATED';
  }
}

/** 是否为代理指标（以结构/行为代理近似难以直接测量的 UX 构念）。 */
export function isProxyMetric(metric: MetricDefinition): boolean {
  return metric.metricType === 'PROXY' || metric.validity?.isProxy === true;
}

/** 返回代理指标应有的构念效度披露；非代理指标返回 null。 */
export function constructValidityDisclosure(metric: MetricDefinition): string | null {
  if (!isProxyMetric(metric)) {
    return null;
  }
  const declared = metric.validity?.constructValidity;
  if (declared && declared.trim().length > 0) {
    return declared;
  }
  return `指标 ${metric.name} 为代理指标（${metric.metricType}），仅近似反映目标 UX 构念，不等同于该构念的完整测量。`;
}

/** 评估指标测量的有效性声明完整性。 */
export function assessMetricValidity(metric: MetricDefinition): MetricValidityAssessment {
  const missing: string[] = [];
  const category = measurementCategory(metric);
  const proxy = isProxyMetric(metric);

  // 2.4-A 操作性定义：明确"如何测量"，区别于面向人的描述。
  if (!metric.operationalDefinition || metric.operationalDefinition.trim().length === 0) {
    missing.push('缺少操作性定义（operationalDefinition）');
  }
  // 2.4-B 测量类型标注。
  if (!metric.measurementApproach) {
    missing.push('未显式标注测量类型（measurementApproach）');
  }
  // 2.4-C 有效性元数据。
  if (!metric.validity?.reliabilityBasis || metric.validity.reliabilityBasis.trim().length === 0) {
    missing.push('缺少可靠性依据（validity.reliabilityBasis）');
  }
  if (!metric.applicable) {
    missing.push('指标标记为不适用（applicable=false）');
  }

  // 2.4-D 代理指标必须给出构念效度说明。
  const disclosed = !proxy || (metric.validity?.constructValidity ?? '').trim().length > 0;
  if (proxy && !disclosed) {
    missing.push('代理指标缺少构念效度说明（validity.constructValidity）');
  }
  // 需要基准的指标应声明基准来源。
  if (metric.direction === 'TARGET_RANGE' && !metric.validity?.benchmarkSource) {
    missing.push('目标范围指标缺少基准来源（validity.benchmarkSource）');
  }

  const disclosureParts: string[] = [`测量类型：${category}`];
  if (proxy) {
    disclosureParts.push(`代理指标（构念效度：${disclosed ? '已说明' : '未说明'}）`);
  }
  if (metric.validity?.applicabilityLimits?.length) {
    disclosureParts.push(`适用限制：${metric.validity.applicabilityLimits.join('；')}`);
  }

  return {
    complete: missing.length === 0,
    missing,
    proxy,
    constructValidityDisclosed: disclosed,
    category,
    disclosure: disclosureParts.join('｜'),
  };
}
