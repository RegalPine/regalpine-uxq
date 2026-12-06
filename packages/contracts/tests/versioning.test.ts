import { describe, expect, it } from 'vitest';
import type { ContractShape, VersionManifest } from '@uxq/contracts';
import {
  classifyRelease,
  compareVersionManifests,
  compareVersions,
  diffContractShape,
  validateVersionManifest,
} from '../src/index.js';

const manifest = (over: Partial<VersionManifest> = {}): VersionManifest => ({
  product: '0.1.0',
  schema: '1.0.0',
  contract: '1.0.0',
  scoring: '1.0.0',
  metric: '1.0.0',
  ...over,
});

describe('多层版本策略（3.5-A）', () => {
  it('独立版本层需全部合法', () => {
    expect(() => validateVersionManifest(manifest())).not.toThrow();
    expect(() => validateVersionManifest(manifest({ scoring: 'v1' }))).toThrow('版本层');
    expect(() => validateVersionManifest(manifest({ metric: '' }))).toThrow('版本层');
  });
  it('各层可独立演进互不影响', () => {
    const next = manifest({ scoring: '1.1.0', metric: '2.0.0' });
    const { changed, incompatible } = compareVersionManifests(manifest(), next);
    expect(Object.keys(changed).sort()).toEqual(['metric', 'scoring']);
    expect(incompatible).toBe(false);
  });
  it('schema/contract 变更标记为潜在不兼容', () => {
    expect(compareVersionManifests(manifest(), manifest({ schema: '2.0.0' })).incompatible).toBe(
      true,
    );
  });
});

describe('语义化版本比较', () => {
  it('按主/次/补丁顺序比较，忽略预发布后缀', () => {
    expect(compareVersions('1.0.0', '1.0.1')).toBe(-1);
    expect(compareVersions('2.0.0', '1.9.9')).toBe(1);
    expect(compareVersions('1.2.3', '1.2.3-rc1')).toBe(0);
    expect(compareVersions('1.2.3', '1.2.3')).toBe(0);
  });
});

describe('契约形状 Breaking Change 检测（3.5-C）', () => {
  const base: ContractShape = {
    name: 'MetricDefinition',
    fields: {
      id: { required: true, type: 'string' },
      unit: { required: false, type: 'string' },
      direction: {
        required: true,
        type: 'enum',
        enumValues: ['HIGHER_IS_BETTER', 'LOWER_IS_BETTER'],
      },
    },
  };
  it('无变化 → BACKWARD_COMPATIBLE', () => {
    expect(diffContractShape(base, base).level).toBe('BACKWARD_COMPATIBLE');
  });
  it('新增可选字段向后兼容', () => {
    const next: ContractShape = {
      ...base,
      fields: { ...base.fields, limit: { required: false, type: 'number' } },
    };
    const result = diffContractShape(base, next);
    expect(result.level).toBe('BACKWARD_COMPATIBLE');
    expect(result.changes[0]!.kind).toBe('FIELD_ADDED_OPTIONAL');
  });
  it('移除字段/新增必填/可选转必填均为 BREAKING', () => {
    const removed = { ...base, fields: { id: base.fields.id!, direction: base.fields.direction! } };
    expect(diffContractShape(base, removed).level).toBe('BREAKING');
    const addedReq: ContractShape = {
      ...base,
      fields: { ...base.fields, source: { required: true, type: 'string' } },
    };
    expect(diffContractShape(base, addedReq).level).toBe('BREAKING');
    const becameReq: ContractShape = {
      ...base,
      fields: { ...base.fields, unit: { required: true, type: 'string' } },
    };
    expect(diffContractShape(base, becameReq).level).toBe('BREAKING');
  });
  it('类型变化 BREAKING，枚举增值 BEHAVIORAL，枚举删值 BREAKING', () => {
    const typeChanged: ContractShape = {
      ...base,
      fields: { ...base.fields, unit: { required: false, type: 'number' } },
    };
    expect(diffContractShape(base, typeChanged).level).toBe('BREAKING');
    const enumAdded: ContractShape = {
      ...base,
      fields: {
        ...base.fields,
        direction: {
          required: true,
          type: 'enum',
          enumValues: ['HIGHER_IS_BETTER', 'LOWER_IS_BETTER', 'TARGET_RANGE'],
        },
      },
    };
    expect(diffContractShape(base, enumAdded).level).toBe('BEHAVIORAL_CHANGE');
    const enumRemoved: ContractShape = {
      ...base,
      fields: {
        ...base.fields,
        direction: { required: true, type: 'enum', enumValues: ['HIGHER_IS_BETTER'] },
      },
    };
    expect(diffContractShape(base, enumRemoved).level).toBe('BREAKING');
  });
});

describe('发布号建议（3.5-E）', () => {
  it('变更级别映射到 MAJOR/MINOR/PATCH', () => {
    expect(classifyRelease('BREAKING')).toBe('MAJOR');
    expect(classifyRelease('BEHAVIORAL_CHANGE')).toBe('MINOR');
    expect(classifyRelease('BACKWARD_COMPATIBLE')).toBe('PATCH');
  });
});
