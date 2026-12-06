/**
 * 版本发布与兼容性治理门禁（UXQ-IMP-03-05 / 计划 3.5-B、3.5-D、3.5-E + 3.6-A）。
 *
 * 以文本/JSON 方式读取工件，验证发布治理的实际落地，而非仅停留在文档声明：
 * - 3.5-B：CHANGELOG 遵循 Keep a Changelog，[Unreleased] 存在且版本头为语义化版本，
 *          至少包含一个结构化分类小节。
 * - 3.5-D：release.yml 存在，发布前执行阻断门禁，制品关联 Git SHA 并创建 Release。
 * - 3.5-E：versioning.md 存在，声明多层版本策略与兼容性矩阵。
 * - 3.6-A：performance-baseline.json 已提交且结构合法，含关键路径基线目标。
 */

import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const changelog = await readFile(resolve(root, 'CHANGELOG.md'), 'utf8');
const release = await readFile(resolve(root, '.github/workflows/release.yml'), 'utf8');
const versioningDoc = await readFile(resolve(root, 'docs/architecture/versioning.md'), 'utf8');
const baseline = JSON.parse(
  await readFile(resolve(root, 'docs/implementation/performance-baseline.json'), 'utf8'),
) as {
  updatedAt: string;
  tolerance: number;
  targets: Record<string, Record<string, number>>;
};

describe('CHANGELOG 规范化（3.5-B）', () => {
  it('声明遵循 Keep a Changelog 与语义化版本', () => {
    expect(changelog).toContain('Keep a Changelog');
    expect(changelog).toContain('语义化版本');
  });
  it('存在 [Unreleased] 段落', () => {
    expect(changelog).toMatch(/^## \[Unreleased\]/m);
  });
  it('每个版本头都是 [x.y.z] 语义化版本（允许带日期）', () => {
    const headers = [...changelog.matchAll(/^## \[([^\]]+)\]/gm)].map((m) => m[1]!);
    expect(headers.length).toBeGreaterThan(0);
    for (const h of headers) {
      expect(h === 'Unreleased' || /^\d+\.\d+\.\d+$/.test(h), `非法版本头：${h}`).toBe(true);
    }
  });
  it('至少包含一个 Keep a Changelog 标准分类小节', () => {
    const categories = ['### 新增', '### 变更', '### 废弃', '### 移除', '### 修复'];
    expect(categories.some((c) => changelog.includes(c))).toBe(true);
  });
  it('变更记录关联改进规范编号', () => {
    expect(changelog).toMatch(/UXQ-IMP-0\d/);
  });
});

describe('发布流程自动化（3.5-D）', () => {
  it('由 tag 或手动触发发布', () => {
    expect(release).toMatch(/tags:\s*\n\s+-\s*'?v\*'?/);
    expect(release).toContain('workflow_dispatch');
  });
  it('发布前执行阻断门禁', () => {
    for (const gate of ['contracts:check', 'typecheck', 'vitest run', 'pnpm build']) {
      expect(release, `发布未执行门禁：${gate}`).toContain(gate);
    }
  });
  it('制品关联 Git SHA 来源', () => {
    expect(release).toContain('GITHUB_SHA');
    expect(release).toMatch(/gitSha/);
    expect(release).toContain('release-info.json');
  });
  it('产出可交付制品并创建 Release', () => {
    expect(release).toMatch(/tar -czf/);
    expect(release).toContain('action-gh-release');
  });
});

describe('兼容性矩阵文档（3.5-E）', () => {
  it('声明多层版本策略', () => {
    for (const layer of ['product', 'schema', 'contract', 'scoring', 'metric']) {
      expect(versioningDoc, `缺少版本层：${layer}`).toContain(`\`${layer}\``);
    }
  });
  it('包含兼容性矩阵表格', () => {
    expect(versioningDoc).toContain('兼容性矩阵');
    expect(versioningDoc).toMatch(/\|.*Host Runtime.*兼容状态.*\|/);
  });
  it('描述制品与 Git SHA 关联的发布自动化', () => {
    expect(versioningDoc).toContain('release.yml');
    expect(versioningDoc).toMatch(/Git SHA/);
  });
});

describe('关键路径性能基线数据（3.6-A）', () => {
  it('基线文件包含采集时间与容差', () => {
    expect(typeof baseline.updatedAt).toBe('string');
    expect(baseline.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(baseline.tolerance).toBeGreaterThan(1);
  });
  it('覆盖单次评价与并发关键路径目标', () => {
    expect(baseline.targets['resourceGuard.evaluate']).toBeDefined();
    expect(baseline.targets['concurrency.isolated']).toBeDefined();
    expect(baseline.targets['resourceGuard.evaluate']!.maxP95Ms).toBeGreaterThan(0);
    expect(baseline.targets['concurrency.isolated']!.maxDurationMs).toBeGreaterThan(0);
  });
});
