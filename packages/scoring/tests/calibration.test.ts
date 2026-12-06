/**
 * 评分校准测试（UXQ-IMP-02-05 / 计划 2.5）。
 */
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SCORE_BANDS,
  DEFAULT_CALIBRATION_PROFILE,
  classifyScoreBand,
  validateCalibrationProfile,
  calibrationDigest,
  percentileRank,
  assessThreshold,
  assessCalibrationComparability,
  assertSameCalibration,
  type CalibrationProfile,
} from '../src/calibration.js';

const NOW = '2026-01-01T00:00:00Z';

function profile(overrides: Partial<CalibrationProfile> = {}): CalibrationProfile {
  return { ...DEFAULT_CALIBRATION_PROFILE, ...overrides };
}

// ─── 2.5-A 分数尺度 ─────────────────────────────────────
describe('2.5-A 统一分数尺度', () => {
  it('将分数分类到对应分数带', () => {
    expect(classifyScoreBand(95).name).toBe('EXCELLENT');
    expect(classifyScoreBand(80).name).toBe('GOOD');
    expect(classifyScoreBand(65).name).toBe('FAIR');
    expect(classifyScoreBand(50).name).toBe('POOR');
    expect(classifyScoreBand(20).name).toBe('CRITICAL');
  });

  it('边界分数含下界', () => {
    expect(classifyScoreBand(90).name).toBe('EXCELLENT');
    expect(classifyScoreBand(75).name).toBe('GOOD');
    expect(classifyScoreBand(0).name).toBe('CRITICAL');
    expect(classifyScoreBand(100).name).toBe('EXCELLENT');
  });

  it('拒绝越界分数', () => {
    expect(() => classifyScoreBand(101)).toThrow();
    expect(() => classifyScoreBand(-1)).toThrow();
    expect(() => classifyScoreBand(Number.NaN)).toThrow();
  });

  it('默认分数带从 0 覆盖到 100 且严格递减无缺口', () => {
    const mins = [...DEFAULT_SCORE_BANDS].map((b) => b.min);
    expect(Math.min(...mins)).toBe(0);
    for (let i = 1; i < mins.length; i++) {
      expect(mins[i - 1]!).toBeGreaterThan(mins[i]!);
    }
  });
});

// ─── 2.5-B 校准档案 ─────────────────────────────────────
describe('2.5-B 校准档案数据模型', () => {
  it('默认档案自洽', () => {
    expect(() => validateCalibrationProfile(DEFAULT_CALIBRATION_PROFILE)).not.toThrow();
  });

  it('缺少版本或依据时报错', () => {
    expect(() => validateCalibrationProfile(profile({ version: '  ' }))).toThrow();
    expect(() => validateCalibrationProfile(profile({ rationale: '' }))).toThrow();
  });

  it('PASS 阈值不高于 WARN 时报错', () => {
    expect(() =>
      validateCalibrationProfile(profile({ thresholds: { pass: 60, warn: 75 } })),
    ).toThrow();
  });

  it('分数带存在缺口（最低档不从 0 起）时报错', () => {
    expect(() =>
      validateCalibrationProfile(profile({ bands: [{ name: 'GOOD', min: 75, meaning: 'x' }] })),
    ).toThrow();
  });

  it('可配置自定义尺度并生成稳定摘要', () => {
    const p = profile({ version: '2.0.0' });
    expect(calibrationDigest(p)).not.toBe(calibrationDigest(DEFAULT_CALIBRATION_PROFILE));
    expect(calibrationDigest(p)).toBe(calibrationDigest(profile({ version: '2.0.0' })));
  });
});

// ─── 2.5-C 百分位排名 ───────────────────────────────────
describe('2.5-C 基准分布百分位', () => {
  const distribution = { sampleSize: 5, samples: [40, 60, 70, 80, 90] };

  it('最高分接近 100 百分位', () => {
    expect(percentileRank(95, distribution)).toBeGreaterThan(90);
  });

  it('最低分接近 0 百分位', () => {
    expect(percentileRank(10, distribution)).toBe(0);
  });

  it('中位数附近约为中间百分位', () => {
    const r = percentileRank(70, distribution);
    expect(r).toBeGreaterThanOrEqual(40);
    expect(r).toBeLessThanOrEqual(70);
  });

  it('空分布返回 0', () => {
    expect(percentileRank(50, { sampleSize: 0, samples: [] })).toBe(0);
  });
});

// ─── 2.5-D 阈值判定 ─────────────────────────────────────
describe('2.5-D 阈值判定 PASS/WARN/FAIL', () => {
  it('按默认阈值判定级别', () => {
    expect(assessThreshold(80).level).toBe('PASS');
    expect(assessThreshold(70).level).toBe('WARN');
    expect(assessThreshold(50).level).toBe('FAIL');
  });

  it('判定结果包含分数带与可解释依据', () => {
    const r = assessThreshold(92);
    expect(r.band.name).toBe('EXCELLENT');
    expect(r.reason).toContain('PASS');
    expect(r.calibrationVersion).toBe(DEFAULT_CALIBRATION_PROFILE.version);
  });

  it('自定义阈值改变判定边界', () => {
    const strict = profile({ thresholds: { pass: 90, warn: 75 } });
    expect(assessThreshold(85, strict).level).toBe('WARN');
    expect(assessThreshold(85).level).toBe('PASS');
  });
});

// ─── 2.5-E 版本可比性护栏 ───────────────────────────────
describe('2.5-E 评分版本独立标识', () => {
  it('相同版本可比较', () => {
    const r = assessCalibrationComparability(
      DEFAULT_CALIBRATION_PROFILE,
      DEFAULT_CALIBRATION_PROFILE,
    );
    expect(r.comparable).toBe(true);
    expect(r.sameVersion).toBe(true);
  });

  it('不同版本不可比较并给出说明', () => {
    const r = assessCalibrationComparability(
      DEFAULT_CALIBRATION_PROFILE,
      profile({ version: '2.0.0' }),
    );
    expect(r.comparable).toBe(false);
    expect(r.caveats.join(' ')).toContain('不可直接比较');
  });

  it('同版本但阈值内容变化仍判定不可比较', () => {
    const changed = profile({ thresholds: { pass: 85, warn: 70 } });
    const r = assessCalibrationComparability(DEFAULT_CALIBRATION_PROFILE, changed);
    expect(r.comparable).toBe(false);
  });

  it('assertSameCalibration 跨版本抛错', () => {
    expect(() =>
      assertSameCalibration(DEFAULT_CALIBRATION_PROFILE, DEFAULT_CALIBRATION_PROFILE),
    ).not.toThrow();
    expect(() =>
      assertSameCalibration(DEFAULT_CALIBRATION_PROFILE, profile({ version: '9.9.9' })),
    ).toThrow();
  });
});

// 保证 NOW 常量参与构造路径的类型检查（校准档案 createdAt 字段）。
describe('档案时间戳', () => {
  it('可携带创建时间', () => {
    expect(profile({ createdAt: NOW }).createdAt).toBe(NOW);
  });
});
