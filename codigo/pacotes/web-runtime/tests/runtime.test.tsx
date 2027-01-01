// @vitest-environment jsdom
import { useQuery } from '@tanstack/react-query';
import { parseRuntimeConfig } from '@mfp/web-config';
import { useConfig } from '@mfp/web-config/react';
import { HttpError, query } from '@mfp/web-networking';
import { useHttpClient } from '@mfp/web-networking/react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultQueryClient, createWebRuntime } from '../src/index.ts';
import { WebRuntimeProvider } from '../src/react/index.tsx';
import { usePasswordSignInEnabled } from '../src/react/password-sign-in.ts';

afterEach(cleanup);

const devConfig = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, apiBaseUrl: 'http://localhost:9999' });

describe('createWebRuntime', () => {
  it('binds the dev session to the API HTTP client', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ items: [] }));
    const runtime = createWebRuntime(devConfig, { app: 'web-app', origin: 'http://localhost:3000', fetch: fetchMock });
    await runtime.session.initialize();
    await query(runtime.http.api, { service: 'family', name: 'ListFamilyMembers' });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe('http://localhost:9999/api/family/v1/queries/ListFamilyMembers');
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer dev-access-token');
  });

  it('usa Cognito quando configurado', () => {
    const config = parseRuntimeConfig({
      environment: 'dev',
      auth: {
        mode: 'cognito',
        domain: 'https://auth.dev.my-family-pal.com',
        clientId: 'c',
        redirectPath: '/app/auth/callback',
        logoutPath: '/app/',
        scopes: ['openid'],
      },
    });
    const runtime = createWebRuntime(config, { app: 'web-app', origin: 'https://dev.my-family-pal.com' });
    expect(runtime.session.getSnapshot().status).toBe('unknown');
  });

  it('does not retry queries with a 4xx error', () => {
    const client = createDefaultQueryClient();
    const retry = client.getDefaultOptions().queries?.retry as (n: number, e: unknown) => boolean;
    const forbidden = new HttpError({ kind: 'http', status: 403, correlationId: 'c' });
    const unavailable = new HttpError({ kind: 'http', status: 503, correlationId: 'c' });
    expect(retry(0, forbidden)).toBe(false);
    expect(retry(0, unavailable)).toBe(true);
    expect(retry(2, unavailable)).toBe(false);
  });
});

function Probe() {
  const config = useConfig();
  const http = useHttpClient();
  const { data } = useQuery({ queryKey: ['probe'], queryFn: () => query<{ n: number }>(http, { service: 'family', name: 'Probe' }) });
  return (
    <p>
      {config.environment}:{data?.n ?? '…'}
    </p>
  );
}

describe('WebRuntimeProvider', () => {
  it('disponibiliza config, cliente HTTP e QueryClient', async () => {
    const runtime = createWebRuntime(devConfig, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({ n: 7 }) });
    render(
      <WebRuntimeProvider runtime={runtime}>
        <Probe />
      </WebRuntimeProvider>,
    );
    expect(await screen.findByText('local:7')).toBeTruthy();
  });
});

function PasswordSignIn() {
  return <p>{String(usePasswordSignInEnabled())}</p>;
}

describe('the session could not be renewed now (DIV-2786)', () => {
  it('[RF-IDF-AUTH-006] C01 the public flags are still read, without a token', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ flags: { 'auth.password-sign-in.enabled': true } }));
    const auth = { mode: 'cognito', domain: 'https://auth.dev.my-family-pal.com', clientId: 'c', redirectPath: '/app/auth/callback', logoutPath: '/app/', scopes: ['openid'], tokenHandlerPath: '/api/auth/v1' };
    const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'dev', auth }), { app: 'web-app', origin: 'http://localhost', fetch: fetchMock });
    vi.spyOn(runtime.session, 'getAccessToken').mockRejectedValue(new Error('not renewed'));
    render(
      <WebRuntimeProvider runtime={runtime}>
        <PasswordSignIn />
      </WebRuntimeProvider>,
    );
    expect(await screen.findByText('true')).toBeTruthy();
    const flags = fetchMock.mock.calls.find(([url]) => String(url).endsWith('/GetFeatureFlags'))!;
    expect(new Headers(flags[1]?.headers).has('authorization')).toBe(false);
    await expect(query(runtime.http.api, { service: 'family', name: 'GetMyContext' })).rejects.toMatchObject({ kind: 'network' });
  });
});
