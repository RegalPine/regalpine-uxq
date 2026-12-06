/**
 * UXQ Dimension Catalog — 评价维度目录的唯一机器可读来源。
 *
 * 规范依据：UXQ-IMP-01-01 §11.3–11.4
 * 设计约束：六维（D01–D06）为计分维度，是冻结基线。
 * 新增维度或子维度必须经过 ADR 评审。
 */

import type { DimensionId } from './generated.js';

/** 维度描述符——比 DIMENSION_NAMES 更丰富的结构化定义。 */
export interface DimensionDescriptor {
  /** 维度 ID，与 DimensionId 枚举一致。 */
  readonly id: DimensionId;
  /** 简短代码标签（用于 CLI 和报告）。 */
  readonly code: DimensionId;
  /** 中文正式名称。 */
  readonly title: string;
  /** 一句话说明此维度评价什么。 */
  readonly description: string;
  /** 评价目标（为什么需要这个维度）。 */
  readonly goal: string;
  /** 适用范围说明。 */
  readonly applicability: string;
  /** 成熟度：STABLE / EXPERIMENTAL / DEFERRED。 */
  readonly maturity: 'STABLE' | 'EXPERIMENTAL' | 'DEFERRED';
  /** 同义别名列表，用于模糊匹配。 */
  readonly aliases: readonly string[];
}

/** 六维完整定义（不可变常量）。 */
const DIMENSIONS: readonly DimensionDescriptor[] = [
  {
    id: 'D01',
    code: 'D01',
    title: '任务有效性',
    description: '评价用户能否成功完成目标任务，包括完成率、错误率和任务放弃率。',
    goal: '衡量产品帮助用户达成目标的核心能力。',
    applicability: '适用于任何存在明确用户任务的产品或功能界面。',
    maturity: 'STABLE',
    aliases: ['任务完成', 'task completion', 'task effectiveness'],
  },
  {
    id: 'D02',
    code: 'D02',
    title: '操作效率',
    description: '评价完成任务所需的交互成本，包括操作时间、步骤数和点击次数。',
    goal: '衡量用户付出代价与达成目标之间的效率比。',
    applicability: '适用于存在可量化交互路径的操作场景。',
    maturity: 'STABLE',
    aliases: ['效率', 'efficiency', 'operation efficiency'],
  },
  {
    id: 'D03',
    code: 'D03',
    title: '可理解性与认知支持',
    description: '评价界面的信息架构、导航、标签和反馈是否降低用户认知负荷。',
    goal: '衡量界面是否帮助用户理解当前状态和可选操作。',
    applicability: '适用于信息密度较高或需要学习成本的操作场景。',
    maturity: 'STABLE',
    aliases: ['认知负荷', 'understandability', 'cognitive support'],
  },
  {
    id: 'D04',
    code: 'D04',
    title: '可访问性与包容性',
    description: '评价产品是否满足无障碍标准（WCAG），确保不同能力的用户均可使用。',
    goal: '衡量产品对所有用户的可及性，包括残障用户。',
    applicability: '适用于所有面向公众的 Web 和应用程序。',
    maturity: 'STABLE',
    aliases: ['无障碍', 'accessibility', 'a11y', 'inclusive design'],
  },
  {
    id: 'D05',
    code: 'D05',
    title: '交互可靠性与错误恢复',
    description: '评价系统响应的一致性、错误预防能力以及用户从错误中恢复的难易程度。',
    goal: '衡量系统在异常情况下保护用户数据和提供恢复路径的能力。',
    applicability: '适用于存在状态变更、数据提交或破坏性操作的场景。',
    maturity: 'STABLE',
    aliases: ['容错', 'reliability', 'error recovery'],
  },
  {
    id: 'D06',
    code: 'D06',
    title: '主观体验',
    description: '评价用户对产品的满意度和偏好，包括美学感受、信任感和愉悦度。',
    goal: '衡量用户在理性和情感层面对产品的整体感知。',
    applicability: '适用于存在用户研究数据或满意度调查的场景。',
    maturity: 'STABLE',
    aliases: ['满意度', 'subjective experience', 'UX satisfaction'],
  },
] as const;

/** 维度目录——只读 Map，O(1) 查找。 */
export const DIMENSION_CATALOG: ReadonlyMap<DimensionId, DimensionDescriptor> = new Map(
  DIMENSIONS.map((d) => [d.id, d]),
);

/** 按 ID 获取维度描述符。 */
export function getDimension(id: DimensionId): DimensionDescriptor | undefined {
  return DIMENSION_CATALOG.get(id);
}

/** 列出所有维度描述符（按 ID 顺序）。 */
export function listDimensions(): readonly DimensionDescriptor[] {
  return DIMENSIONS;
}

/** 从 catalog 派生的名称映射（兼容旧 DIMENSION_NAMES 接口）。 */
export const DIMENSION_NAMES_FROM_CATALOG: Readonly<Record<DimensionId, string>> = Object.freeze(
  Object.fromEntries(DIMENSIONS.map((d) => [d.id, d.title])) as Record<DimensionId, string>,
);
