/**
 * AI 辅助诊断与改进建议（UXQ-IMP-03-03 / 计划 3.3）。
 *
 * 明确 AI 的参与边界与可追溯标注，避免 AI 结论污染确定性测量：
 * - 3.3-A AI 参与范围边界：AI 不得修改确定性测量结果。
 * - 3.3-B AI 输出标注：推理依据、关联证据、置信度、人工确认状态。
 * - 3.3-C AI Finding 标记为 AI_ASSISTED 并与确定性 Finding 区分。
 * - 3.3-D 改进建议关联：目标 Finding + Evidence + Root Cause + Verification。
 * - 3.3-E Prompt 版本管理与效果评估。
 */

import { digest, invariant, newId } from '@uxq/core';
import type { Confidence, Id, Text, Timestamp } from '@uxq/contracts';

/** Finding 来源（3.3-C）。确定性事实与 AI 辅助结论必须区分。 */
export type FindingOrigin = 'DETERMINISTIC' | 'AI_ASSISTED' | 'EXPERT_REVIEW' | 'USER_RESEARCH';

/** 人工确认状态（3.3-B）。 */
export type HumanConfirmation = 'UNREVIEWED' | 'ACCEPTED' | 'REJECTED';

/** AI 辅助结论的结构化标注（3.3-B）。 */
export interface AiFindingAnnotation {
  readonly origin: 'AI_ASSISTED';
  readonly inferenceBasis: Text;
  readonly evidenceIds: readonly Id[];
  readonly confidence: Confidence;
  readonly humanConfirmation: HumanConfirmation;
  readonly promptVersion: Text;
}

/** 被 AI 辅助标记的 Finding 引用（3.3-C）。 */
export interface AiAssistedFinding {
  readonly findingId: Id;
  readonly origin: FindingOrigin;
  readonly annotation?: AiFindingAnnotation;
}

/** 确定性测量事实（不可被 AI 改写）。 */
export interface DeterministicMeasurement {
  readonly metricId: Id;
  readonly value: number | boolean | string;
}

/**
 * 3.3-A 边界：AI 只能补充解释，不得覆盖已有确定性测量值。
 * 若 AI 试图为同一 metricId 提供不同的确定值，则拒绝。
 */
export function assertAiDoesNotAlterMeasurements(
  proposed: readonly DeterministicMeasurement[],
  deterministic: readonly DeterministicMeasurement[],
): void {
  const known = new Map(deterministic.map((m) => [m.metricId, m]));
  for (const item of proposed) {
    const existing = known.get(item.metricId);
    invariant(
      !existing || existing.value === item.value,
      'AI_MEASUREMENT_OVERRIDE',
      `AI 不得修改确定性测量结果：${item.metricId}`,
    );
  }
}

/**
 * 3.3-B/C：构造带标注的 AI 辅助 Finding。
 * 默认人工确认状态为 UNREVIEWED，且必须给出推理依据与关联证据。
 */
export function annotateAiFinding(
  findingId: Id,
  params: {
    inferenceBasis: Text;
    evidenceIds: readonly Id[];
    confidence: Confidence;
    promptVersion: Text;
    humanConfirmation?: HumanConfirmation;
  },
): AiAssistedFinding {
  invariant(params.inferenceBasis.trim().length > 0, 'AI_BASIS', 'AI 结论必须说明推理依据');
  invariant(params.evidenceIds.length > 0, 'AI_EVIDENCE', 'AI 结论必须关联至少一条证据');
  return {
    findingId,
    origin: 'AI_ASSISTED',
    annotation: {
      origin: 'AI_ASSISTED',
      inferenceBasis: params.inferenceBasis,
      evidenceIds: [...params.evidenceIds],
      confidence: params.confidence,
      humanConfirmation: params.humanConfirmation ?? 'UNREVIEWED',
      promptVersion: params.promptVersion,
    },
  };
}

/** 将 AI 辅助结论提升为已确认前，必须经过人工 ACCEPTED（3.3-B）。 */
export function confirmAiFinding(
  finding: AiAssistedFinding,
  decision: 'ACCEPTED' | 'REJECTED',
): AiAssistedFinding {
  invariant(finding.annotation, 'AI_ANNOTATION', '仅 AI 辅助 Finding 可确认');
  return { ...finding, annotation: { ...finding.annotation, humanConfirmation: decision } };
}

/** 改进建议关联（3.3-D）。 */
export interface ImprovementSuggestion {
  readonly id: Id;
  readonly targetFindingId: Id;
  readonly evidenceIds: readonly Id[];
  readonly rootCauseHypothesisId?: Id;
  readonly verificationResultId?: Id;
  readonly description: Text;
  readonly createdAt: Timestamp;
}

/** 创建可追溯的改进建议：必须关联目标 Finding 与证据（3.3-D）。 */
export function linkImprovement(params: {
  targetFindingId: Id;
  evidenceIds: readonly Id[];
  description: Text;
  rootCauseHypothesisId?: Id;
  verificationResultId?: Id;
  now: Timestamp;
}): ImprovementSuggestion {
  invariant(
    params.targetFindingId.trim().length > 0,
    'SUGGESTION_TARGET',
    '改进建议必须关联目标 Finding',
  );
  invariant(params.evidenceIds.length > 0, 'SUGGESTION_EVIDENCE', '改进建议必须关联证据');
  invariant(params.description.trim().length > 0, 'SUGGESTION_DESC', '改进建议必须有说明');
  const suggestion: ImprovementSuggestion = {
    id: newId('suggestion'),
    targetFindingId: params.targetFindingId,
    evidenceIds: [...params.evidenceIds],
    description: params.description,
    createdAt: params.now,
    ...(params.rootCauseHypothesisId
      ? { rootCauseHypothesisId: params.rootCauseHypothesisId }
      : {}),
    ...(params.verificationResultId ? { verificationResultId: params.verificationResultId } : {}),
  };
  return suggestion;
}

/** Prompt 版本记录（3.3-E）。 */
export interface PromptVersionRecord {
  readonly id: Id;
  readonly version: Text;
  readonly promptDigest: Text;
  readonly status: 'ACTIVE' | 'RETIRED';
  readonly createdAt: Timestamp;
}

/** Prompt 效果评估样本。 */
export interface PromptEffectSample {
  readonly promptVersion: Text;
  readonly generated: number;
  readonly accepted: number;
  readonly rejected: number;
}

/** Prompt 版本注册表与效果评估（3.3-E）。 */
export class PromptRegistry {
  private readonly records = new Map<Text, PromptVersionRecord>();
  private activeVersion: Text | undefined;

  register(promptText: Text, version: Text, now: Timestamp): PromptVersionRecord {
    invariant(!this.records.has(version), 'PROMPT_EXISTS', `Prompt 版本已存在：${version}`);
    const record: PromptVersionRecord = {
      id: newId('prompt'),
      version,
      promptDigest: digest(promptText),
      status: 'ACTIVE',
      createdAt: now,
    };
    this.records.set(version, record);
    this.activeVersion = version;
    return record;
  }

  retire(version: Text): PromptVersionRecord {
    const record = this.records.get(version);
    invariant(record, 'PROMPT_NOT_FOUND', `Prompt 版本不存在：${version}`);
    const retired: PromptVersionRecord = { ...record, status: 'RETIRED' };
    this.records.set(version, retired);
    if (this.activeVersion === version) this.activeVersion = undefined;
    return retired;
  }

  current(): Text | undefined {
    return this.activeVersion;
  }

  get(version: Text): PromptVersionRecord | undefined {
    return this.records.get(version);
  }

  /** 采纳率 = accepted / (accepted + rejected)，无样本时为 0。 */
  acceptanceRate(sample: PromptEffectSample): number {
    const reviewed = sample.accepted + sample.rejected;
    return reviewed === 0 ? 0 : sample.accepted / reviewed;
  }
}
