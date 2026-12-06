/**
 * 评分校准（UXQ-IMP-02-05 / 计划 2.5）。
 *
 * 提供统一分数尺度（2.5-A）、可配置可版本化的校准档案（2.5-B）、
 * 百分位分布分析（2.5-C）、阈值判定（2.5-D）与版本可比性护栏（2.5-E）。
 * 纯函数模块，不依赖具体指标实现，可被 scoring / reporting / regression 复用。
 */

import { invariant, digest } from '@uxq/core';

// ─── 2.5-A：统一分数尺度与分数带 ──────────────────────────

/** 分数带名称（0–100 统一解释尺度上的分段）。 */
export type ScoreBandName = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';

/** 单个分数带：下界（含）与该段的业务含义说明。 */
export interface ScoreBand {
  readonly name: ScoreBandName;
  /** 下界（含），0–100；带区间为 [min, 下一档 min)。 */
  readonly min: number;
  /** 该分数段的业务解释。 */
  readonly meaning: string;
}

/** 默认分数带，按 min 从高到低排列；覆盖 0–100 全区间。 */
export const DEFAULT_SCORE_BANDS: readonly ScoreBand[] = [
  { name: 'EXCELLENT', min: 90, meaning: '优秀：无明显可用性问题' },
  { name: 'GOOD', min: 75, meaning: '良好：仅存在少量非阻断问题' },
  { name: 'FAIR', min: 60, meaning: '一般：存在需要改进的问题' },
  { name: 'POOR', min: 40, meaning: '较差：存在显著影响体验的问题' },
  { name: 'CRITICAL', min: 0, meaning: '严重：存在阻断性缺陷' },
];

/** 断言分数落在 0–100 合法区间。 */
function assertScoreRange(score: number): void {
  invariant(
    Number.isFinite(score) && score >= 0 && score <= 100,
    'SCORE_RANGE',
    `分数必须在 0–100 之间，实际为 ${score}`,
  );
}

/** 将 0–100 分数分类到分数带。 */
export function classifyScoreBand(
  score: number,
  bands: readonly ScoreBand[] = DEFAULT_SCORE_BANDS,
): ScoreBand {
  assertScoreRange(score);
  const sorted = [...bands].sort((a, b) => b.min - a.min);
  const matched = sorted.find((band) => score >= band.min);
  return matched ?? sorted[sorted.length - 1]!;
}

// ─── 2.5-B：校准档案数据模型 ──────────────────────────────

/** 门禁判定级别。 */
export type GateLevel = 'PASS' | 'WARN' | 'FAIL';

/** PASS/WARN/FAIL 边界（业务阈值）。 */
export interface Thresholds {
  /** 达到或超过该分数判为 PASS。 */
  readonly pass: number;
  /** 达到或超过该分数判为 WARN，低于判为 FAIL。 */
  readonly warn: number;
}

/** 基准分布统计（用于百分位排名）。 */
export interface BenchmarkDistribution {
  readonly sampleSize: number;
  /** 已升序排序的基准分数样本。 */
  readonly samples: readonly number[];
}

/** 可配置、可版本化的评分校准档案。 */
export interface CalibrationProfile {
  readonly id: string;
  /** 独立版本号；不同版本的分数与门禁结果不得直接比较（2.5-E）。 */
  readonly version: string;
  readonly name: string;
  readonly scale: { readonly min: number; readonly max: number };
  readonly bands: readonly ScoreBand[];
  readonly thresholds: Thresholds;
  /** 阈值的业务依据说明，必须非空以保证阈值可解释。 */
  readonly rationale: string;
  readonly distribution?: BenchmarkDistribution;
  readonly createdAt: string;
}

/** 默认校准档案（无外部基准分布），供未显式配置时使用。 */
export const DEFAULT_CALIBRATION_PROFILE: CalibrationProfile = {
  id: 'calibration-default',
  version: '1.0.0',
  name: '默认评分校准',
  scale: { min: 0, max: 100 },
  bands: DEFAULT_SCORE_BANDS,
  thresholds: { pass: 75, warn: 60 },
  rationale: '默认边界：≥75 通过（良好及以上），≥60 警告（一般），<60 失败（较差/严重）。',
  createdAt: '2026-01-01T00:00:00Z',
};

/** 校验校准档案的自洽性：尺度、分数带覆盖、阈值有序、版本与依据非空。 */
export function validateCalibrationProfile(profile: CalibrationProfile): void {
  invariant(profile.version.trim().length > 0, 'CALIBRATION_VERSION', '校准档案必须有版本号');
  invariant(profile.rationale.trim().length > 0, 'CALIBRATION_RATIONALE', '阈值必须有业务依据说明');
  invariant(
    profile.scale.min === 0 && profile.scale.max === 100,
    'CALIBRATION_SCALE',
    '统一分数尺度必须为 0–100',
  );
  invariant(profile.bands.length > 0, 'CALIBRATION_BANDS', '至少定义一个分数带');
  const sorted = [...profile.bands].sort((a, b) => b.min - a.min);
  invariant(
    sorted[0]!.min <= profile.scale.max,
    'CALIBRATION_TOP',
    '最高分数带下界不得超过尺度上限',
  );
  invariant(sorted[sorted.length - 1]!.min === 0, 'CALIBRATION_FLOOR', '最低分数带必须从 0 起覆盖');
  for (let i = 1; i < sorted.length; i++) {
    invariant(
      sorted[i - 1]!.min > sorted[i]!.min,
      'CALIBRATION_OVERLAP',
      '分数带下界必须严格递减，避免区间重叠或缺口',
    );
  }
  invariant(
    profile.thresholds.pass > profile.thresholds.warn,
    'CALIBRATION_THRESHOLDS',
    'PASS 阈值必须高于 WARN 阈值',
  );
  invariant(
    profile.thresholds.warn >= 0 && profile.thresholds.pass <= 100,
    'CALIBRATION_THRESHOLD_RANGE',
    '阈值必须落在 0–100 区间',
  );
  if (profile.distribution) {
    invariant(
      profile.distribution.samples.every((v, i, arr) => i === 0 || arr[i - 1]! <= v),
      'CALIBRATION_SAMPLES_ORDER',
      '基准样本必须升序排列',
    );
  }
}

/** 校准档案内容摘要，用于版本无关的一致性比较。 */
export function calibrationDigest(profile: CalibrationProfile): string {
  return digest({
    version: profile.version,
    scale: profile.scale,
    bands: profile.bands,
    thresholds: profile.thresholds,
  });
}

// ─── 2.5-C：百分位排名 ────────────────────────────────────

/** 计算分数在基准分布中的百分位（0–100，越大表示优于越多基准）。 */
export function percentileRank(score: number, distribution: BenchmarkDistribution): number {
  assertScoreRange(score);
  const { samples } = distribution;
  if (samples.length === 0) {
    return 0;
  }
  const below = samples.filter((v) => v < score).length;
  const equal = samples.filter((v) => v === score).length;
  // 经典百分位：低于的比例 + 等于比例的一半。
  const rank = (below + equal / 2) / samples.length;
  return Math.round(rank * 10000) / 100;
}

// ─── 2.5-D：阈值判定（PASS/WARN/FAIL 有业务依据）───────────

export interface ThresholdAssessment {
  readonly level: GateLevel;
  readonly band: ScoreBand;
  readonly score: number;
  readonly reason: string;
  readonly calibrationVersion: string;
}

/** 依据校准档案阈值判定分数级别，返回可解释的判定依据。 */
export function assessThreshold(
  score: number,
  profile: CalibrationProfile = DEFAULT_CALIBRATION_PROFILE,
): ThresholdAssessment {
  assertScoreRange(score);
  const band = classifyScoreBand(score, profile.bands);
  let level: GateLevel;
  if (score >= profile.thresholds.pass) {
    level = 'PASS';
  } else if (score >= profile.thresholds.warn) {
    level = 'WARN';
  } else {
    level = 'FAIL';
  }
  const reason =
    `分数 ${score} → ${level}（PASS≥${profile.thresholds.pass}, WARN≥${profile.thresholds.warn}），` +
    `分数带 ${band.name}：${band.meaning}`;
  return { level, band, score, reason, calibrationVersion: profile.version };
}

// ─── 2.5-E：版本可比性护栏 ────────────────────────────────

export interface CalibrationComparability {
  readonly comparable: boolean;
  readonly sameVersion: boolean;
  readonly caveats: string[];
}

/** 判定两次评分是否使用同一校准版本；版本不同则不可直接比较。 */
export function assessCalibrationComparability(
  baseline: CalibrationProfile,
  current: CalibrationProfile,
): CalibrationComparability {
  const caveats: string[] = [];
  const sameVersion = baseline.version === current.version;
  if (!sameVersion) {
    caveats.push(
      `校准版本不同（${baseline.version} vs ${current.version}），分数与门禁结果不可直接比较`,
    );
  }
  if (calibrationDigest(baseline) !== calibrationDigest(current)) {
    caveats.push('校准尺度/分数带/阈值内容存在差异，历史分数需按新口径重新解释');
  }
  return { comparable: caveats.length === 0, sameVersion, caveats };
}

/** 断言两个校准档案可比较，否则抛出错误（用于阻断跨版本比较）。 */
export function assertSameCalibration(
  baseline: CalibrationProfile,
  current: CalibrationProfile,
): void {
  const result = assessCalibrationComparability(baseline, current);
  invariant(
    result.comparable,
    'CALIBRATION_INCOMPARABLE',
    result.caveats.join('；') || '校准档案可比较',
  );
}
