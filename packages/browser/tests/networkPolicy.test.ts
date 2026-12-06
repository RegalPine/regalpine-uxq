/**
 * 浏览器网络安全策略测试（UXQ-IMP-01-05 / RG-10 Browser Security）
 *
 * 直接对 assertBrowserUrl 做快速单元门禁，覆盖协议、凭据、origin、私网维度。
 * 不依赖真实浏览器，可纳入 offline 阻断链路。
 */

import { describe, expect, it } from 'vitest';
import type { ExecutionProfile } from '@uxq/contracts';
import { defaultProfile } from '@uxq/contracts';
import { assertBrowserUrl } from '@uxq/browser';

function profile(overrides?: Partial<ExecutionProfile>): ExecutionProfile {
  return { ...defaultProfile(), ...overrides };
}

describe('assertBrowserUrl 协议与凭据', () => {
  it('拒绝非 HTTP(S) 协议', async () => {
    await expect(
      assertBrowserUrl('file:///etc/passwd', profile({ allowedOrigins: ['file://'] })),
    ).rejects.toThrowError(/URL_PROTOCOL|仅支持/);
  });
  it('拒绝 URL 内嵌凭据', async () => {
    await expect(
      assertBrowserUrl(
        'https://user:pass@example.com',
        profile({ allowedOrigins: ['https://example.com'] }),
      ),
    ).rejects.toThrowError(/URL_CREDENTIALS|凭据/);
  });
});

describe('assertBrowserUrl origin 授权', () => {
  it('拒绝未授权 origin', async () => {
    await expect(
      assertBrowserUrl(
        'https://evil.example/',
        profile({ allowedOrigins: ['https://good.example'] }),
      ),
    ).rejects.toThrowError(/ORIGIN_DENIED|未授权/);
  });
  it('授权且公网 IP 放行', async () => {
    await expect(
      assertBrowserUrl(
        'https://93.184.216.34/',
        profile({ allowedOrigins: ['https://93.184.216.34'] }),
      ),
    ).resolves.toBeUndefined();
  });
});

describe('assertBrowserUrl 私网拒绝（SSRF 防护）', () => {
  const privateOrigins = [
    'http://127.0.0.1',
    'http://10.0.0.5',
    'http://192.168.1.1',
    'http://169.254.169.254',
  ];
  for (const origin of privateOrigins) {
    it(`默认拒绝私网 ${origin}`, async () => {
      await expect(
        assertBrowserUrl(`${origin}/`, profile({ allowedOrigins: [origin] })),
      ).rejects.toThrowError(/PRIVATE_NETWORK_DENIED|私网/);
    });
  }
  it('allowPrivateNetwork 显式授权后放行回环', async () => {
    await expect(
      assertBrowserUrl(
        'http://127.0.0.1/',
        profile({ allowedOrigins: ['http://127.0.0.1'], allowPrivateNetwork: true }),
      ),
    ).resolves.toBeUndefined();
  });
});
