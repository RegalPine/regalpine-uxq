import { access } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import traceability from '../../docs/implementation/traceability.json';

// 此测试只检查追溯记录完整性；最终验收仍须人工核对每条条件与实际行为证据。
describe('全目标追溯清单', () => {
  it('覆盖改进规范全部 UXQ-IMP 任务及里程碑', () => {
    const ids = traceability.items.map((item) => item.requirementId);
    // 至少包含 M0.1 + UXQ-IMP-001~012
    expect(ids).toContain('M0.1');
    for (let n = 1; n <= 12; n++) {
      expect(ids, `缺少 UXQ-IMP-${String(n).padStart(3, '0')}`).toContain(
        `UXQ-IMP-${String(n).padStart(3, '0')}`,
      );
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('每项具有可执行验收条件，已实现项的目标和测试必须存在', async () => {
    const statuses = [
      'UNVERIFIED',
      'NOT_IMPLEMENTED',
      'IN_PROGRESS',
      'IMPLEMENTED_UNVERIFIED',
      'VERIFIED',
      'DEFERRED',
      'REJECTED',
    ];
    await access(traceability.decisionFile);
    for (const item of traceability.items) {
      expect(statuses, `${item.requirementId} status`).toContain(item.status);
      expect(item.ownerRole.length).toBeGreaterThan(0);
      expect(item.sourceSection.length).toBeGreaterThan(0);
      expect(item.implementationTargets.length).toBeGreaterThan(0);
      expect(item.acceptanceCriteria.length).toBeGreaterThan(0);
      if (['IMPLEMENTED_UNVERIFIED', 'VERIFIED'].includes(item.status)) {
        expect(item.testTargets.length, item.requirementId).toBeGreaterThan(0);
        for (const target of [
          ...item.implementationTargets,
          ...item.schemaTargets,
          ...item.testTargets,
        ]) {
          await expect(access(target), `${item.requirementId}: ${target}`).resolves.toBeUndefined();
        }
      }
      if (item.status === 'VERIFIED') {
        expect(item.evidenceRefs.length, '完成状态不得只有文字声明').toBeGreaterThan(0);
        for (const evidence of item.evidenceRefs) await access(evidence);
      }
    }
  });

  it('Phase 1 改进任务 (UXQ-IMP-001~005) 至少为 IMPLEMENTED_UNVERIFIED', () => {
    for (let n = 1; n <= 5; n++) {
      const id = `UXQ-IMP-${String(n).padStart(3, '0')}`;
      const item = traceability.items.find((i) => i.requirementId === id)!;
      expect(
        ['IMPLEMENTED_UNVERIFIED', 'VERIFIED'],
        `${id} should be at least IMPLEMENTED_UNVERIFIED`,
      ).toContain(item.status);
    }
  });
});
