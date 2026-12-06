import { describe, expect, it } from 'vitest';
import type { Timestamp } from '@uxq/core';
import type { ExtensionDescriptor, MetricDefinition, MetricProvider } from '@uxq/contracts';
import {
  ExtensionRegistry,
  isExtensionCompatible,
  registerProvider,
  validateExtensionDescriptor,
} from '../src/index.js';

const now = '2026-01-01T00:00:00Z' as Timestamp;
const desc = (over: Partial<ExtensionDescriptor> = {}): ExtensionDescriptor => ({
  id: 'ext-metric-a',
  kind: 'METRIC_PROVIDER',
  name: '指标提供者 A',
  version: '1.0.0',
  ...over,
});

describe('扩展描述符校验（3.2-E）', () => {
  it('拒绝空 id / 非法版本 / 未知类型', () => {
    expect(() => validateExtensionDescriptor(desc({ id: '  ' }))).toThrow();
    expect(() => validateExtensionDescriptor(desc({ version: 'v1' }))).toThrow();
    expect(() =>
      validateExtensionDescriptor(desc({ kind: 'BOGUS' as ExtensionDescriptor['kind'] })),
    ).toThrow();
    expect(() => validateExtensionDescriptor(desc())).not.toThrow();
  });
});

describe('注册表发现与生命周期（3.2-D/E）', () => {
  it('注册后未激活不可被发现，激活后可发现', () => {
    const registry = new ExtensionRegistry();
    registry.register(desc(), { run: () => 1 }, now);
    expect(registry.discover('METRIC_PROVIDER')).toHaveLength(0);
    registry.transition('ext-metric-a', 'ACTIVE', now);
    expect(registry.discover('METRIC_PROVIDER').map((r) => r.descriptor.id)).toEqual([
      'ext-metric-a',
    ]);
  });
  it('重复 id 被拒绝', () => {
    const registry = new ExtensionRegistry();
    registry.register(desc(), {}, now);
    expect(() => registry.register(desc(), {}, now)).toThrow('扩展已存在');
  });
  it('缺少所需能力时激活被拒绝', () => {
    const registry = new ExtensionRegistry();
    registry.register(desc({ requiresCapabilities: ['DOM_CAPTURE'] }), {}, now);
    expect(() =>
      registry.transition('ext-metric-a', 'ACTIVE', now, { availableCapabilities: [] }),
    ).toThrow('无法激活');
    registry.transition('ext-metric-a', 'ACTIVE', now, { availableCapabilities: ['DOM_CAPTURE'] });
    expect(registry.get('ext-metric-a')!.lifecycle).toBe('ACTIVE');
  });
  it('Schema 不兼容时不可发现', () => {
    const registry = new ExtensionRegistry();
    registry.register(desc({ compatible: ['schema:1.0.0'] }), {}, now);
    registry.transition('ext-metric-a', 'ACTIVE', now, { schemaVersion: '1.0.0' });
    expect(registry.discover('METRIC_PROVIDER', { schemaVersion: '2.0.0' })).toHaveLength(0);
    expect(registry.discover('METRIC_PROVIDER', { schemaVersion: '1.0.0' })).toHaveLength(1);
  });
  it('非法生命周期转换被拒绝，退役后不再可发现', () => {
    const registry = new ExtensionRegistry();
    registry.register(desc(), {}, now);
    expect(() => registry.transition('ext-metric-a', 'DEPRECATED', now)).toThrow(
      '非法生命周期转换',
    );
    registry.transition('ext-metric-a', 'ACTIVE', now);
    registry.transition('ext-metric-a', 'DEPRECATED', now);
    registry.transition('ext-metric-a', 'RETIRED', now);
    expect(() => registry.transition('ext-metric-a', 'ACTIVE', now)).toThrow('非法生命周期转换');
    expect(registry.discover('METRIC_PROVIDER')).toHaveLength(0);
  });
});

describe('兼容性判定（3.2-D）', () => {
  it('列出不满足的能力与 Schema 原因', () => {
    const result = isExtensionCompatible(
      desc({ requiresCapabilities: ['X'], compatible: ['schema:1.0.0'] }),
      {
        availableCapabilities: [],
        schemaVersion: '1.0.0',
      },
    );
    expect(result.ok).toBe(false);
    expect(result.reasons.join()).toContain('缺少能力：X');
  });
});

describe('第三方 Provider 集成流程（3.2-A/F）', () => {
  it('模拟第三方注册指标提供者并完成发现与调用', () => {
    const registry = new ExtensionRegistry();
    const provider: MetricProvider = {
      descriptor: desc({ id: 'vendor.metric', requiresCapabilities: ['CUSTOM_METRIC'] }),
      supports: (definition: MetricDefinition) => definition.metricType === 'CALC',
    };
    registerProvider(registry, provider, now);
    registry.transition('vendor.metric', 'ACTIVE', now, {
      availableCapabilities: ['CUSTOM_METRIC'],
    });

    const found = registry.discover('METRIC_PROVIDER', {
      availableCapabilities: ['CUSTOM_METRIC'],
    });
    expect(found).toHaveLength(1);
    const resolved = found[0]!.instance as MetricProvider;
    const calc = { metricType: 'CALC' } as MetricDefinition;
    const obs = { metricType: 'OBS' } as MetricDefinition;
    expect(resolved.supports(calc)).toBe(true);
    expect(resolved.supports(obs)).toBe(false);
  });
});
