// CloudWatch RUM no web-runtime (ADR-0012, ADR-0014).
import { parseRuntimeConfig } from '@mfp/web-config';
import type { RumClientLike } from '@mfp/web-telemetry';
import { describe, expect, it, vi } from 'vitest';
import { RUM_EXCLUDED_URLS, rumClientConfig, type RumClientOptions } from '@mfp/web-telemetry/rum';
import { createWebRuntime } from '../src/index.ts';

const rumConfig = parseRuntimeConfig({
  environment: 'dev',
  // dev is an AWS environment: Cognito only (ADR-0067).
  auth: { mode: 'cognito', domain: 'https://auth.example.com', clientId: 'client', redirectPath: '/app/auth/callback', logoutPath: '/app/', scopes: ['openid'] },
  telemetry: { sink: 'rum', sampleRate: 0.5, rum: { applicationId: 'app-monitor-id', region: 'us-east-1' } },
});

const fakeClient = () => {
  const calls: Array<[string, ...unknown[]]> = [];
  const client: RumClientLike = {
    recordEvent: (type, data) => void calls.push(['event', type, data]),
    recordError: (error) => void calls.push(['error', (error as Error).message]),
    recordPageView: (page) => void calls.push(['page', page]),
  };
  return { client, calls };
};

describe('RUM', () => {
  it('cria o cliente com o app monitor do config.json e repassa o que foi registrado antes de ele carregar', async () => {
    const { client, calls } = fakeClient();
    let options: RumClientOptions | undefined;
    const factory = vi.fn(async (o: RumClientOptions) => ((options = o), client));
    const runtime = createWebRuntime(rumConfig, { app: 'web-app', origin: 'https://dev.my-family-pal.com', version: '1.2.3', rumClientFactory: factory });
    runtime.telemetry.pageView('/invite/*');
    runtime.telemetry.event('remote.load_failed', { remote: 'family' });
    await vi.waitFor(() => expect(calls).toHaveLength(2));
    expect(options).toEqual({ applicationId: 'app-monitor-id', version: '1.2.3', region: 'us-east-1', sessionSampleRate: 0.5 });
    expect(calls[0]).toEqual(['page', '/invite/*']);
    expect(calls[1]).toEqual(['event', 'mfp.remote.load_failed', { app: 'web-app', environment: 'dev', remote: 'family' }]);
  });

  it('se o SDK não carregar, a telemetria vira no-op sem derrubar o app', async () => {
    const runtime = createWebRuntime(rumConfig, { app: 'web-app', origin: 'https://dev.my-family-pal.com', rumClientFactory: () => Promise.reject(new Error('blocked')) });
    expect(() => runtime.telemetry.event('x')).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    expect(() => runtime.telemetry.error(new Error('y'))).not.toThrow();
  });

  it('configura o SDK sem cookies, sem X-Ray, sem page view automático e sem URLs com token', () => {
    const config = rumClientConfig({ applicationId: 'a', version: 'v', region: 'us-east-1', sessionSampleRate: 0.1 });
    expect(config).toMatchObject({
      allowCookies: false,
      enableXRay: false,
      signing: false,
      disableAutoPageView: true,
      endpoint: 'https://dataplane.rum.us-east-1.amazonaws.com',
    });
    expect(JSON.stringify(config.telemetries)).not.toContain('replay');
    for (const url of [
      '/api/family/v1/queries/GetInvitePreview?token=abc',
      'https://dev.my-family-pal.com/invite/abc123',
      'https://mfp-dev-auth.auth.us-east-1.amazoncognito.com/oauth2/token',
      '/app/auth/callback?code=xyz&state=1',
    ]) {
      expect(RUM_EXCLUDED_URLS.some((re) => re.test(url))).toBe(true);
    }
    expect(RUM_EXCLUDED_URLS.some((re) => re.test('/api/family/v1/queries/ListFamilyMembers'))).toBe(false);
  });
});
