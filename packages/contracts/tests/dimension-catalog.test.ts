/**
 * Dimension Catalog 一致性治理测试
 *
 * 规范依据：UXQ-IMP-01-01 §11.3–11.4、§2.4
 * 目标：确保 catalog、DIMENSION_NAMES、schema 枚举三者一致，
 *       防止再次出现"第二套映射表"或"16 维断言"回潮。
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DIMENSION_CATALOG,
  DIMENSION_NAMES,
  getDimension,
  listDimensions,
  dimensionName,
} from '../src/index.js';
import { contractEnum } from '../src/index.js';
import type { DimensionId } from '../src/index.js';

const ALL_DIMENSION_IDS: DimensionId[] = ['D01', 'D02', 'D03', 'D04', 'D05', 'D06'];

describe('Dimension Catalog 一致性', () => {
  it('catalog 包含且仅包含六个计分维度', () => {
    expect(DIMENSION_CATALOG.size).toBe(6);
    for (const id of ALL_DIMENSION_IDS) {
      expect(DIMENSION_CATALOG.has(id)).toBe(true);
    }
  });

  it('DIMENSION_NAMES 与 catalog title 逐项一致', () => {
    for (const [id, descriptor] of DIMENSION_CATALOG) {
      expect(DIMENSION_NAMES[id]).toBe(descriptor.title);
    }
  });

  it('dimensionName() 返回与 catalog 一致的名称', () => {
    for (const id of ALL_DIMENSION_IDS) {
      expect(dimensionName(id)).toBe(DIMENSION_CATALOG.get(id)!.title);
    }
  });

  it('不存在第七个维度 ID（冻结基线）', () => {
    const schemaEnum = contractEnum('DimensionId');
    expect(schemaEnum).toHaveLength(6);
    expect([...schemaEnum].sort()).toEqual([...ALL_DIMENSION_IDS].sort());
  });

  it('每项必须有非空 goal 和 applicability', () => {
    for (const [, descriptor] of DIMENSION_CATALOG) {
      expect(descriptor.goal).toBeTruthy();
      expect(descriptor.applicability).toBeTruthy();
      expect(descriptor.description).toBeTruthy();
      expect(descriptor.maturity).toBe('STABLE');
    }
  });

  it('每项 title 唯一，无重复', () => {
    const titles = listDimensions().map((d) => d.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('每项 code 与 id 一致', () => {
    for (const [, descriptor] of DIMENSION_CATALOG) {
      expect(descriptor.code).toBe(descriptor.id);
    }
  });

  it('getDimension 对有效 ID 返回描述符，无效返回 undefined', () => {
    expect(getDimension('D01')).toBeDefined();
    expect(getDimension('D99' as DimensionId)).toBeUndefined();
  });

  it('README 不包含"16 个维度"断言', () => {
    const readmePath = resolve(import.meta.dirname, '../../../README.md');
    const content = readFileSync(readmePath, 'utf-8');
    expect(content).not.toMatch(/16\s*个维度/);
  });
});
