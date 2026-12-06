/**
 * 版本发布与兼容性治理（UXQ-IMP-03-05 / 计划 3.5）。
 *
 * - 3.5-A 多层版本策略：product/schema/contract/scoring/metric 各自独立演进。
 * - 3.5-C Breaking Change 检测：对契约形状做 diff，自动识别不兼容变更。
 * - 3.5-E 兼容性判定：依据变更级别建议发布号（MAJOR/MINOR/PATCH）。
 *
 * 本模块纯数据、无 IO，位于 contracts 基础层，供 CLI 发布流程与治理测试复用。
 */

import { invariant } from '@uxq/core';
import type { Id, Text, Version } from './generated.js';

/** 独立演进的版本层（3.5-A）。 */
export interface VersionManifest {
  readonly product: Version;
  readonly schema: Version;
  readonly contract: Version;
  readonly scoring: Version;
  readonly metric: Version;
}

const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;

/** 校验多层版本清单，每层都必须是独立且合法的语义化版本。 */
export function validateVersionManifest(manifest: VersionManifest): void {
  for (const [layer, value] of Object.entries(manifest)) {
    invariant(SEMVER.test(value), 'VERSION_LAYER', `版本层 ${layer} 非法：${value}`);
  }
}

/** 比较两个语义化版本，返回 -1/0/1（预发布/构建后缀忽略）。 */
export function compareVersions(a: Version, b: Version): -1 | 0 | 1 {
  const pa = a.split(/[+-]/)[0]!.split('.').map(Number);
  const pb = b.split(/[+-]/)[0]!.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff > 0) return 1;
    if (diff < 0) return -1;
  }
  return 0;
}

/** 变更兼容性级别（对齐工程规范的 BREAKING / BEHAVIORAL / BACKWARD 分类）。 */
export type ChangeLevel = 'BACKWARD_COMPATIBLE' | 'BEHAVIORAL_CHANGE' | 'BREAKING';

/** 单个契约字段形状。 */
export interface FieldShape {
  readonly required: boolean;
  readonly type: Text;
  readonly enumValues?: readonly Text[];
}

/** 契约形状描述（可序列化的最小 diff 单元）。 */
export interface ContractShape {
  readonly name: Id;
  readonly fields: Readonly<Record<string, FieldShape>>;
}

/** 一处具体变更。 */
export interface ShapeChange {
  readonly field: Text;
  readonly kind:
    | 'FIELD_REMOVED'
    | 'FIELD_ADDED_REQUIRED'
    | 'FIELD_ADDED_OPTIONAL'
    | 'FIELD_BECAME_REQUIRED'
    | 'FIELD_BECAME_OPTIONAL'
    | 'TYPE_CHANGED'
    | 'ENUM_VALUE_REMOVED'
    | 'ENUM_VALUE_ADDED';
  readonly level: ChangeLevel;
  readonly detail: Text;
}

/**
 * 3.5-C：比较两个契约形状，输出变更集与总体兼容性级别。
 * - 删除字段 / 新增必填 / 变为必填 / 类型变化 / 枚举删值 → BREAKING
 * - 枚举增值 / 变为可选 → BEHAVIORAL_CHANGE
 * - 新增可选字段 / 无变化 → BACKWARD_COMPATIBLE
 */
export function diffContractShape(
  prev: ContractShape,
  next: ContractShape,
): { level: ChangeLevel; changes: ShapeChange[] } {
  invariant(prev.name === next.name, 'SHAPE_NAME', '只能比较同名契约');
  const changes: ShapeChange[] = [];
  const prevKeys = new Set(Object.keys(prev.fields));
  const nextKeys = new Set(Object.keys(next.fields));

  for (const key of prevKeys) {
    const before = prev.fields[key]!;
    if (!nextKeys.has(key)) {
      changes.push({ field: key, kind: 'FIELD_REMOVED', level: 'BREAKING', detail: '字段被移除' });
      continue;
    }
    const after = next.fields[key]!;
    if (before.type !== after.type) {
      changes.push({
        field: key,
        kind: 'TYPE_CHANGED',
        level: 'BREAKING',
        detail: `${before.type} → ${after.type}`,
      });
    }
    if (!before.required && after.required) {
      changes.push({
        field: key,
        kind: 'FIELD_BECAME_REQUIRED',
        level: 'BREAKING',
        detail: '可选变为必填',
      });
    }
    if (before.required && !after.required) {
      changes.push({
        field: key,
        kind: 'FIELD_BECAME_OPTIONAL',
        level: 'BEHAVIORAL_CHANGE',
        detail: '必填放宽为可选',
      });
    }
    if (before.enumValues && after.enumValues) {
      const beforeSet = new Set(before.enumValues);
      const afterSet = new Set(after.enumValues);
      for (const value of beforeSet) {
        if (!afterSet.has(value)) {
          changes.push({
            field: key,
            kind: 'ENUM_VALUE_REMOVED',
            level: 'BREAKING',
            detail: `枚举删除 ${value}`,
          });
        }
      }
      for (const value of afterSet) {
        if (!beforeSet.has(value)) {
          changes.push({
            field: key,
            kind: 'ENUM_VALUE_ADDED',
            level: 'BEHAVIORAL_CHANGE',
            detail: `枚举新增 ${value}`,
          });
        }
      }
    }
  }

  for (const key of nextKeys) {
    if (prevKeys.has(key)) continue;
    const after = next.fields[key]!;
    changes.push(
      after.required
        ? { field: key, kind: 'FIELD_ADDED_REQUIRED', level: 'BREAKING', detail: '新增必填字段' }
        : {
            field: key,
            kind: 'FIELD_ADDED_OPTIONAL',
            level: 'BACKWARD_COMPATIBLE',
            detail: '新增可选字段',
          },
    );
  }

  const level: ChangeLevel = changes.some((c) => c.level === 'BREAKING')
    ? 'BREAKING'
    : changes.some((c) => c.level === 'BEHAVIORAL_CHANGE')
      ? 'BEHAVIORAL_CHANGE'
      : 'BACKWARD_COMPATIBLE';
  return { level, changes };
}

export type ReleaseKind = 'MAJOR' | 'MINOR' | 'PATCH';

/** 3.5-E：依据变更级别建议发布号。 */
export function classifyRelease(level: ChangeLevel): ReleaseKind {
  if (level === 'BREAKING') return 'MAJOR';
  if (level === 'BEHAVIORAL_CHANGE') return 'MINOR';
  return 'PATCH';
}

/**
 * 3.5-E：比较两个版本清单，产出兼容性矩阵条目——
 * 任一独立版本层发生变化都单独记录，供发布说明引用。
 */
export function compareVersionManifests(
  prev: VersionManifest,
  next: VersionManifest,
): {
  readonly changed: Partial<Record<keyof VersionManifest, { prev: Version; next: Version }>>;
  readonly incompatible: boolean;
} {
  const changed: Partial<Record<keyof VersionManifest, { prev: Version; next: Version }>> = {};
  let incompatible = false;
  for (const key of Object.keys(prev) as (keyof VersionManifest)[]) {
    if (prev[key] !== next[key]) {
      changed[key] = { prev: prev[key], next: next[key] };
      // product/schema/contract 版本变化视为潜在不兼容，需人工确认。
      if (key === 'schema' || key === 'contract') incompatible = true;
    }
  }
  return { changed, incompatible };
}
