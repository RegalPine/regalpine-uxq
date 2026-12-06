import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { conditions: ['development'] },
  test: {
    include: [
      'packages/*/tests/**/*.test.ts',
      'integrations/*/tests/**/*.test.ts',
      'tests/**/*.test.ts',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'tests/e2e/**', // E2E 测试由 Playwright 执行
      'tests/browser/**', // 浏览器测试由 Playwright 执行
      'tests/governance/baseline.test.ts', // 依赖尚未存在的 docs/spec、docs/architecture，标记 BLOCKED，暂不纳入 CI
    ],
    testTimeout: 15000,
    restoreMocks: true,
  },
});
