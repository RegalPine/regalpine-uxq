import type { MeasurementStatus } from '@uxq/contracts';

/**
 * 缺失数据的规范语义分类结果（UXQ-IMP-01-03 §4.2）。
 * 将实测状态映射到与实现解耦的语义标签，供披露与合格判定消费。
 */
export interface MissingDisposition {
  /** 规范语义标签：MEASURED / NOT_MEASURED / MEASUREMENT_FAILED / NOT_APPLICABLE / INVALID。 */
  readonly semanticLabel: string;
  /** 是否因缺失而不计入评分（保留在分母、不静默移出）。 */
  readonly excludedFromScoring: boolean;
}

/** 结构化缺失标签前缀，用于 DimensionResult.limitations 的机器可读标记。 */
export const MISSING_TAG_PREFIX = 'MISSING:';

/** 插补分数标记；当前不支持插补，仅作为合格判定的结构化探测位。 */
export const IMPUTED_TAG = 'IMPUTED';

const CLASSIFICATION: Readonly<Record<MeasurementStatus, MissingDisposition>> = {
  MEASURED: { semanticLabel: 'MEASURED', excludedFromScoring: false },
  NOT_EVALUATED: { semanticLabel: 'NOT_MEASURED', excludedFromScoring: true },
  EXECUTION_FAILED: { semanticLabel: 'MEASUREMENT_FAILED', excludedFromScoring: true },
  INSUFFICIENT_EVIDENCE: { semanticLabel: 'MEASUREMENT_FAILED', excludedFromScoring: true },
  NOT_APPLICABLE: { semanticLabel: 'NOT_APPLICABLE', excludedFromScoring: true },
  INVALID: { semanticLabel: 'INVALID', excludedFromScoring: true },
};

/** 将实测状态映射到规范语义分类（纯函数）。 */
export function classifyMissing(status: MeasurementStatus): MissingDisposition {
  return CLASSIFICATION[status];
}

/** 生成写入 DimensionResult.limitations 的结构化短标签，替代脆弱的中文子串匹配。 */
export function missingLimitationTag(status: MeasurementStatus): string {
  return `${MISSING_TAG_PREFIX}${classifyMissing(status).semanticLabel}`;
}

/** 判定 limitations 中是否存在结构化插补标记。 */
export function hasImputedLimitation(limitations: readonly string[]): boolean {
  return limitations.some((l) => l === IMPUTED_TAG || l.startsWith(`${IMPUTED_TAG}:`));
}

/** 评分结果中导致不计入评分的状态（ScoreValue 非 SCORED 分支）。 */
export type MissingScoreStatus = 'NOT_SCORED' | 'INSUFFICIENT_INPUTS' | 'CALCULATION_FAILED';

const SCORE_CLASSIFICATION: Readonly<Record<MissingScoreStatus, MissingDisposition>> = {
  NOT_SCORED: { semanticLabel: 'NOT_APPLICABLE', excludedFromScoring: true },
  INSUFFICIENT_INPUTS: { semanticLabel: 'NOT_MEASURED', excludedFromScoring: true },
  CALCULATION_FAILED: { semanticLabel: 'MEASUREMENT_FAILED', excludedFromScoring: true },
};

/** 将评分状态的缺失映射到规范语义分类（纯函数）。 */
export function classifyScoreMissing(status: MissingScoreStatus): MissingDisposition {
  return SCORE_CLASSIFICATION[status];
}

/** 生成维度 limitations 中描述单条被排除评分的结构化短标签。 */
export function scoreLimitationTag(status: MissingScoreStatus): string {
  return `${MISSING_TAG_PREFIX}${classifyScoreMissing(status).semanticLabel}`;
}
