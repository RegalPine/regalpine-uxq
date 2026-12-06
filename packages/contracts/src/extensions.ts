/**
 * UXQ 评价能力扩展机制（UXQ-IMP-03-02 / 计划 3.2）。
 *
 * 提供运行时的 Capability/Provider 注册表，使新指标、规则、证据采集器
 * 可以通过注册接入，而不改动内核：
 * - 3.2-A Metric Provider 扩展接口
 * - 3.2-B Rule Provider 扩展接口
 * - 3.2-C Evidence Collector 扩展接口
 * - 3.2-D Capability Registry 机制（运行时发现可用能力）
 * - 3.2-E 扩展生命周期管理（注册 → 激活 → 弃用 → 退役，含版本与兼容性声明）
 *
 * 该模块刻意只依赖 core/contracts，位于分层架构的基础层，
 * 使任意上层包都能复用同一注册表进行组合。
 */

import { invariant } from '@uxq/core';
import type {
  EvidenceSource,
  Id,
  MetricDefinition,
  RuleDefinition,
  Text,
  Timestamp,
  Version,
} from './generated.js';

/** 扩展类型。 */
export type ExtensionKind =
  'METRIC_PROVIDER' | 'RULE_PROVIDER' | 'EVIDENCE_COLLECTOR' | 'CAPABILITY';

/** 扩展生命周期状态。 */
export type ExtensionLifecycle = 'REGISTERED' | 'ACTIVE' | 'DEPRECATED' | 'RETIRED';

const KINDS: readonly ExtensionKind[] = [
  'METRIC_PROVIDER',
  'RULE_PROVIDER',
  'EVIDENCE_COLLECTOR',
  'CAPABILITY',
];

/** 合法的状态转换（3.2-E）。 */
const LIFECYCLE_TRANSITIONS: Readonly<Record<ExtensionLifecycle, readonly ExtensionLifecycle[]>> = {
  REGISTERED: ['ACTIVE', 'RETIRED'],
  ACTIVE: ['DEPRECATED', 'RETIRED'],
  DEPRECATED: ['ACTIVE', 'RETIRED'],
  RETIRED: [],
};

/** 扩展声明的元数据。 */
export interface ExtensionDescriptor {
  readonly id: Id;
  readonly kind: ExtensionKind;
  readonly name: Text;
  readonly version: Version;
  /** 由谁实现（内置或第三方标识）。 */
  readonly implementedBy?: Text;
  /** 需要运行环境具备的能力标签，全部满足才可激活/发现。 */
  readonly requiresCapabilities?: readonly Text[];
  /** 兼容声明，形如 `schema:1.0.0`、`engine:>=0.1.0`。 */
  readonly compatible?: readonly Text[];
}

/** 注册表中的一条记录。 */
export interface RegisteredExtension<T = unknown> {
  readonly descriptor: ExtensionDescriptor;
  readonly lifecycle: ExtensionLifecycle;
  readonly instance?: T;
  readonly registeredAt: Timestamp;
  readonly updatedAt: Timestamp;
}

/** 激活/发现时可用的运行环境上下文。 */
export interface ExtensionContext {
  readonly availableCapabilities?: readonly Text[];
  readonly schemaVersion?: Version;
}

/** 校验描述符合法性并归一化。 */
export function validateExtensionDescriptor(descriptor: ExtensionDescriptor): void {
  invariant(descriptor.id.trim().length > 0, 'EXTENSION_ID', '扩展必须有非空 id');
  invariant(descriptor.name.trim().length > 0, 'EXTENSION_NAME', '扩展必须有非空名称');
  invariant(KINDS.includes(descriptor.kind), 'EXTENSION_KIND', `未知扩展类型：${descriptor.kind}`);
  invariant(
    /^\d+\.\d+\.\d+/.test(descriptor.version),
    'EXTENSION_VERSION',
    `扩展版本需为语义化 x.y.z：${descriptor.version}`,
  );
  invariant(
    new Set(descriptor.requiresCapabilities ?? []).size ===
      (descriptor.requiresCapabilities?.length ?? 0),
    'EXTENSION_CAPABILITIES',
    'requiresCapabilities 不得重复',
  );
}

/** 判断扩展的兼容声明在给定上下文下是否满足。 */
export function isExtensionCompatible(
  descriptor: ExtensionDescriptor,
  ctx: ExtensionContext,
): {
  ok: boolean;
  reasons: Text[];
} {
  const reasons: Text[] = [];
  const available = new Set(ctx.availableCapabilities ?? []);
  for (const required of descriptor.requiresCapabilities ?? []) {
    if (!available.has(required)) reasons.push(`缺少能力：${required}`);
  }
  for (const compat of descriptor.compatible ?? []) {
    if (
      compat.startsWith('schema:') &&
      ctx.schemaVersion &&
      compat !== `schema:${ctx.schemaVersion}`
    ) {
      reasons.push(`Schema 不兼容：声明 ${compat}`);
    }
  }
  return { ok: reasons.length === 0, reasons };
}

/** 运行时扩展注册表（3.2-D）。 */
export class ExtensionRegistry {
  private readonly items = new Map<Id, RegisteredExtension>();

  /** 注册扩展；重复 id 或非法声明被拒绝（3.2-E）。 */
  register<T>(
    descriptor: ExtensionDescriptor,
    instance: T,
    now: Timestamp,
  ): RegisteredExtension<T> {
    validateExtensionDescriptor(descriptor);
    invariant(!this.items.has(descriptor.id), 'EXTENSION_EXISTS', `扩展已存在：${descriptor.id}`);
    const record: RegisteredExtension<T> = {
      descriptor,
      lifecycle: 'REGISTERED',
      instance,
      registeredAt: now,
      updatedAt: now,
    };
    this.items.set(descriptor.id, record as RegisteredExtension);
    return record;
  }

  get(id: Id): RegisteredExtension | undefined {
    return this.items.get(id);
  }

  /** 生命周期迁移；非法转换与兼容性不满足都被拒绝。 */
  transition(
    id: Id,
    to: ExtensionLifecycle,
    now: Timestamp,
    ctx: ExtensionContext = {},
  ): RegisteredExtension {
    const record = this.items.get(id);
    invariant(record, 'EXTENSION_NOT_FOUND', `扩展不存在：${id}`);
    invariant(
      LIFECYCLE_TRANSITIONS[record.lifecycle].includes(to),
      'EXTENSION_TRANSITION',
      `非法生命周期转换：${record.lifecycle} → ${to}`,
    );
    if (to === 'ACTIVE') {
      const { ok, reasons } = isExtensionCompatible(record.descriptor, ctx);
      invariant(ok, 'EXTENSION_INCOMPATIBLE', `扩展不兼容，无法激活：${reasons.join('；')}`);
    }
    const updated: RegisteredExtension = { ...record, lifecycle: to, updatedAt: now };
    this.items.set(id, updated);
    return updated;
  }

  /** 运行时发现可用能力（3.2-D）：仅返回 ACTIVE 且兼容的记录。 */
  discover(kind?: ExtensionKind, ctx: ExtensionContext = {}): RegisteredExtension[] {
    const result: RegisteredExtension[] = [];
    for (const record of this.items.values()) {
      if (record.lifecycle !== 'ACTIVE') continue;
      if (kind && record.descriptor.kind !== kind) continue;
      if (!isExtensionCompatible(record.descriptor, ctx).ok) continue;
      result.push(record);
    }
    return result.sort((a, b) => a.descriptor.id.localeCompare(b.descriptor.id));
  }

  list(): RegisteredExtension[] {
    return [...this.items.values()];
  }
}

// ─── 类型化 Provider 接口（3.2-A/B/C）───────────────────────

/** 指标提供者：声明可计算哪些 MetricDefinition（3.2-A）。 */
export interface MetricProvider {
  readonly descriptor: ExtensionDescriptor;
  supports(definition: MetricDefinition): boolean;
}

/** 规则提供者：声明可评估哪些 RuleDefinition（3.2-B）。 */
export interface RuleProvider {
  readonly descriptor: ExtensionDescriptor;
  supports?(rule: RuleDefinition): boolean;
}

/** 证据采集器：声明可采集哪些证据来源类别（3.2-C）。 */
export interface EvidenceCollector {
  readonly descriptor: ExtensionDescriptor;
  canCollect(sourceCategory: EvidenceSource): boolean;
}

/** 便捷注册辅助：校验 provider 描述符与实例的一致性后写入注册表。 */
export function registerProvider<T extends { descriptor: ExtensionDescriptor }>(
  registry: ExtensionRegistry,
  provider: T,
  now: Timestamp,
): RegisteredExtension<T> {
  return registry.register(provider.descriptor, provider, now);
}
