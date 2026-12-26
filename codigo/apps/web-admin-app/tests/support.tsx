// The dashboard with a simulated management API: what the tests of the access and of the operators share.
import type { SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { expect } from 'vitest';
import type { AdminModuleRegistration } from '../src/app/admin-modules.ts';
import { AdminRoutes } from '../src/app/App.tsx';
import type { OperatorRole } from '../src/modules/operator-access/index.ts';

const HOUR = 60 * 60_000;

export const operator = (roles: readonly OperatorRole[], over: Record<string, unknown> = {}) =>
  Response.json({
    operator: { operatorId: 'op_1', name: 'Bia', email: 'bia@my-family-pal.com', roles, status: 'active', factors: { passkeys: 1, totp: true }, lastAccessAt: null, ...over },
    channel: 'web',
    recentPasskeyUntil: null,
    sessionExpiresAt: new Date(Date.now() + 8 * HOUR).toISOString(),
  });
export const problem = (status: number, code: string) => Response.json({ title: code, status, code }, { status, headers: { 'content-type': 'application/problem+json' } });

export type Answer = (url: string, init: RequestInit | undefined) => Response | Promise<Response>;

export async function open(path: string, answer: Answer, session: SessionProvider = createDevSessionProvider(), modules?: readonly AdminModuleRegistration[]) {
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } });
  const requests: string[] = [];
  const adminParams: unknown[] = [];
  const runtime = createWebRuntime(config, {
    app: 'web-admin-app',
    origin: 'http://localhost',
    session,
    fetch: async (input, init) => {
      requests.push(String(input));
      const params = new Headers(init?.headers).get('x-mfp-admin-params');
      if (params) adminParams.push(JSON.parse(Buffer.from(params, 'base64url').toString()));
      return answer(String(input), init);
    },
  });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  await session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <MemoryRouter initialEntries={[path]}>
        <AdminRoutes {...(modules ? { modules } : {})} />
      </MemoryRouter>
    </WebRuntimeProvider>,
  );
  return { session, requests, adminParams };
}

export const menu = async () => (await screen.findByRole('navigation', { name: 'Navegação do backoffice' })).textContent;

/** Contrast needs a real browser: it is measured on the design tokens. */
export async function expectAccessible() {
  const { violations } = await axe.run(document.body, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
  expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.html).join(' ')}`)).toEqual([]);
}
