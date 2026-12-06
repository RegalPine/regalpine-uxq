/**
 * Evidence Provenance 与评分可解释追溯链（UXQ-IMP-02-03 / 计划 2.3-A、2.3-B、2.3-C、2.3-E）。
 *
 * - 2.3-B Provenance 数据模型：source → collection → transformation → artifact，
 *   依据 Evidence.derivedFromIds 递归回溯，证据可追溯到原始来源。
 * - 2.3-C Evidence ↔ Metric ↔ Finding 关联链：基于 EvidenceLink 双向解析。
 * - 2.3-E 评分可解释性：Overall → Dimension → Metric → Measurement → Evidence 完整链路。
 */

import { digest } from '@uxq/core';
import type {
  ArtifactReference,
  DimensionResult,
  EvaluationResult,
  Evidence,
  EvidenceLink,
  Id,
  MetricResult,
  ScoreResult,
  Text,
  Timestamp,
} from '@uxq/contracts';

/** 证据来源链的阶段类型（source → collection → transformation → artifact）。 */
export type ProvenanceStageKind = 'SOURCE' | 'COLLECTION' | 'TRANSFORMATION' | 'ARTIFACT';

/** 单个来源阶段。 */
export interface ProvenanceStage {
  readonly kind: ProvenanceStageKind;
  readonly evidenceId: Id;
  readonly method: Text;
  readonly observedAt: Timestamp;
  readonly artifact?: ArtifactReference;
}

/** 一条完整的证据来源链。 */
export interface ProvenanceChain {
  readonly targetEvidenceId: Id;
  /** 递归回溯到的原始来源（derivedFromIds 为空的根节点）。 */
  readonly originEvidenceIds: readonly Id[];
  /** 由原始来源到目标的有序阶段。 */
  readonly stages: readonly ProvenanceStage[];
  readonly hasArtifact: boolean;
  /** 链条是否完整（来源可解析、无环、可落到工件或内联内容）。 */
  readonly complete: boolean;
  readonly issues: readonly Text[];
  readonly chainDigest: Text;
}

/** 按 id 建立证据索引，重复 id 以后者为准。 */
function indexEvidence(evidence: readonly Evidence[]): Map<Id, Evidence> {
  const map = new Map<Id, Evidence>();
  for (const item of evidence) map.set(item.id, item);
  return map;
}

/**
 * 回溯一条证据的完整来源链（2.3-B）。
 * 采用有环保护的深度遍历收集所有祖先，再从原始来源向目标排序，
 * 无法解析的派生引用与循环都记入 issues。
 */
export function resolveProvenance(targetId: Id, evidence: readonly Evidence[]): ProvenanceChain {
  const byId = indexEvidence(evidence);
  const issues: Text[] = [];
  const target = byId.get(targetId);
  if (!target) {
    return {
      targetEvidenceId: targetId,
      originEvidenceIds: [],
      stages: [],
      hasArtifact: false,
      complete: false,
      issues: [`目标证据不存在：${targetId}`],
      chainDigest: digest({ targetId, missing: true }),
    };
  }

  // 深度遍历收集祖先，检测环与悬空引用。
  const ancestors = new Set<Id>();
  const origins: Id[] = [];
  const seen = new Set<Id>();
  const stack: { id: Id; path: Set<Id> }[] = [{ id: targetId, path: new Set([targetId]) }];
  while (stack.length > 0) {
    const current = stack.pop() as { id: Id; path: Set<Id> };
    const node = byId.get(current.id);
    if (!node) {
      if (current.id !== targetId) issues.push(`派生来源缺失：${current.id}`);
      continue;
    }
    if (!seen.has(current.id)) {
      seen.add(current.id);
      if (current.id !== targetId) ancestors.add(current.id);
      if (node.derivedFromIds.length === 0 && current.id !== targetId) origins.push(current.id);
    }
    for (const parent of node.derivedFromIds) {
      if (current.path.has(parent)) {
        issues.push(`证据派生存在循环：${parent}`);
        continue;
      }
      stack.push({ id: parent, path: new Set([...current.path, parent]) });
    }
  }
  // 目标本身若无派生来源，则它自身即原始来源。
  if (target.derivedFromIds.length === 0) origins.push(targetId);

  // 组织阶段：原始来源→（中间派生）→目标。
  const ordered: Evidence[] = [];
  for (const id of origins) {
    const node = byId.get(id);
    if (node) ordered.push(node);
  }
  const intermediates = [...ancestors]
    .filter((id) => !origins.includes(id))
    .map((id) => byId.get(id))
    .filter((node): node is Evidence => Boolean(node));
  ordered.push(...intermediates, target);

  const stages: ProvenanceStage[] = ordered.map((node, index) => {
    const isOrigin = origins.includes(node.id);
    const isTarget = node.id === targetId && index === ordered.length - 1;
    let kind: ProvenanceStageKind;
    if (isTarget && node.artifact) kind = 'ARTIFACT';
    else if (isOrigin) kind = node.stepId || node.attemptId ? 'COLLECTION' : 'SOURCE';
    else kind = 'TRANSFORMATION';
    const stage: ProvenanceStage = {
      kind,
      evidenceId: node.id,
      method: node.sourceMethod,
      observedAt: node.observedAt,
    };
    if (node.artifact) return { ...stage, artifact: node.artifact };
    return stage;
  });

  const hasArtifact = Boolean(target.artifact);
  const dangling = issues.some(
    (issue) => issue.startsWith('派生来源缺失') || issue.startsWith('证据派生存在循环'),
  );
  const complete = !dangling && (hasArtifact || target.content !== undefined);
  if (!complete && !dangling) issues.push('目标证据既无工件引用也无内联内容，来源链不可核验');

  return {
    targetEvidenceId: targetId,
    originEvidenceIds: [...new Set(origins)],
    stages,
    hasArtifact,
    complete,
    issues,
    chainDigest: digest(stages.map((s) => s.evidenceId)),
  };
}

/** Evidence ↔ 主体（Metric/Finding 等）关联解析（2.3-C）。 */
export function evidenceForSubject(
  links: readonly EvidenceLink[],
  subjectId: Id,
  subjectType?: EvidenceLink['subjectType'],
): Id[] {
  return links
    .filter(
      (link) => link.subjectId === subjectId && (!subjectType || link.subjectType === subjectType),
    )
    .map((link) => link.evidenceId);
}

/** 反向：某证据支撑的主体集合（2.3-C）。 */
export function subjectsForEvidence(
  links: readonly EvidenceLink[],
  evidenceId: Id,
): { subjectId: Id; subjectType: EvidenceLink['subjectType'] }[] {
  return links
    .filter((link) => link.evidenceId === evidenceId)
    .map((link) => ({ subjectId: link.subjectId, subjectType: link.subjectType }));
}

/** 追溯层级。 */
export type TraceLevel = 'OVERALL' | 'DIMENSION' | 'METRIC' | 'MEASUREMENT' | 'EVIDENCE';

/** 追溯节点。 */
export interface TraceNode {
  readonly level: TraceLevel;
  readonly id: Id;
  readonly label: Text;
  readonly childIds: readonly Id[];
}

/** 单条评分到证据的链路结果。 */
export interface TraceChain {
  readonly nodes: readonly TraceNode[];
  readonly evidenceIds: readonly Id[];
  readonly provenance: readonly ProvenanceChain[];
  readonly complete: boolean;
  readonly gaps: readonly Text[];
}

export interface EvaluationTraceInput {
  readonly evaluation: EvaluationResult;
  readonly dimensions: readonly DimensionResult[];
  readonly scores: readonly ScoreResult[];
  readonly metrics: readonly MetricResult[];
  readonly evidence: readonly Evidence[];
}

/**
 * 从单个 ScoreResult 追溯到 Measurement 与 Evidence（2.3-E 子链）。
 */
export function traceScoreResult(
  score: ScoreResult,
  input: Pick<EvaluationTraceInput, 'metrics' | 'evidence'>,
): TraceChain {
  const gaps: Text[] = [];
  const metric = input.metrics.find((m) => m.id === score.metricResultId);
  if (!metric) {
    gaps.push(`评分 ${score.id} 缺少对应 MetricResult：${score.metricResultId}`);
    return {
      nodes: [{ level: 'METRIC', id: score.id, label: `Score ${score.metricId}`, childIds: [] }],
      evidenceIds: [],
      provenance: [],
      complete: false,
      gaps,
    };
  }
  const nodes: TraceNode[] = [
    { level: 'METRIC', id: score.id, label: `Score ${score.metricId}`, childIds: [metric.id] },
  ];
  nodes.push({
    level: 'MEASUREMENT',
    id: metric.id,
    label: `MetricResult ${metric.metricId}`,
    childIds: [...metric.evidenceIds],
  });
  const evidenceIds = metric.evidenceIds.filter((id) => input.evidence.some((e) => e.id === id));
  for (const id of metric.evidenceIds) {
    if (!input.evidence.some((e) => e.id === id))
      gaps.push(`测量 ${metric.id} 引用缺失证据：${id}`);
  }
  const provenance = evidenceIds.map((id) => resolveProvenance(id, input.evidence));
  const reachedEvidence = evidenceIds.length > 0;
  if (!reachedEvidence && metric.status === 'MEASURED') {
    gaps.push(`测量 ${metric.id} 已测得但无可追溯证据`);
  }
  for (const chain of provenance) if (!chain.complete) gaps.push(...chain.issues);
  nodes.push(
    ...evidenceIds.map((id) => ({
      level: 'EVIDENCE' as TraceLevel,
      id,
      label: `Evidence ${id}`,
      childIds: [] as Id[],
    })),
  );
  return {
    nodes,
    evidenceIds,
    provenance,
    complete: reachedEvidence && provenance.every((c) => c.complete),
    gaps,
  };
}

/**
 * 解释整个评价结果：Overall → Dimension → Metric → Measurement → Evidence（2.3-E）。
 * 任一维度、评分、测量到证据的断链都记录在 gaps 中，用于报告披露可解释性。
 */
export function explainEvaluation(input: EvaluationTraceInput): {
  readonly overall: TraceNode;
  readonly perDimension: Record<Id, TraceChain>;
  readonly evidenceIds: readonly Id[];
  readonly complete: boolean;
  readonly gaps: readonly Text[];
} {
  const gaps: Text[] = [];
  const scoreById = new Map(input.scores.map((s) => [s.id, s]));
  const dimensionById = new Map(input.dimensions.map((d) => [d.id, d]));
  const childIds: Id[] = [];
  const perDimension: Record<Id, TraceChain> = {};
  const allEvidence = new Set<Id>();

  for (const dimensionId of input.evaluation.dimensionResultIds) {
    const dimension = dimensionById.get(dimensionId);
    if (!dimension) {
      gaps.push(`总体结果引用缺失维度：${dimensionId}`);
      continue;
    }
    childIds.push(dimension.id);
    const chains: TraceChain[] = [];
    for (const scoreId of dimension.scoreResultIds) {
      const score = scoreById.get(scoreId);
      if (!score) {
        gaps.push(`维度 ${dimension.dimensionId} 引用缺失评分：${scoreId}`);
        continue;
      }
      chains.push(traceScoreResult(score, input));
    }
    const nodes: TraceNode[] = [
      {
        level: 'DIMENSION',
        id: dimension.id,
        label: `Dimension ${dimension.dimensionId}`,
        childIds: chains.flatMap((c) =>
          c.nodes.filter((n) => n.level === 'METRIC').map((n) => n.id),
        ),
      },
    ];
    for (const chain of chains) {
      nodes.push(...chain.nodes);
      for (const id of chain.evidenceIds) allEvidence.add(id);
      gaps.push(...chain.gaps);
    }
    perDimension[dimension.id] = {
      nodes,
      evidenceIds: [...new Set(chains.flatMap((c) => c.evidenceIds))],
      provenance: chains.flatMap((c) => c.provenance),
      complete: chains.length > 0 && chains.every((c) => c.complete),
      gaps: chains.flatMap((c) => c.gaps),
    };
  }

  const overall: TraceNode = {
    level: 'OVERALL',
    id: input.evaluation.id,
    label: `Overall ${input.evaluation.overallScore ?? 'N/A'}`,
    childIds,
  };
  const dimensionsOk =
    input.evaluation.dimensionResultIds.length > 0 &&
    childIds.length === input.evaluation.dimensionResultIds.length;
  return {
    overall,
    perDimension,
    evidenceIds: [...allEvidence],
    complete:
      dimensionsOk && gaps.length === 0 && Object.values(perDimension).every((d) => d.complete),
    gaps,
  };
}
