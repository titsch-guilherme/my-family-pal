// @vitest-environment jsdom
// RF-IDF-SENHA-003 C07: the invite, without a session, also offers the e-mail and password sign-in.
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { cleanup, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { renderFamily } from './harness.tsx';

afterEach(cleanup);
const TOKEN = 'token-pedro-0000000000000';

const openInvite = async (flag: boolean) => {
  const session = { ...createDevSessionProvider({ autoSignIn: false }), signInWithPassword: async () => undefined };
  await session.initialize();
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} }), {
    app: 'web-app',
    origin: 'http://localhost',
    session,
    fetch: async () => Response.json({ flags: { 'auth.password-sign-in.enabled': flag } }),
  });
  await renderFamily(`/invite/${TOKEN}`, { signedIn: false, runtime });
  await screen.findByRole('button', { name: 'Entrar com Google e aceitar' });
};

it('[RF-IDF-SENHA-003] C07 Entrar a partir do convite: leva à entrada, que volta para o aceite', async () => {
  await openInvite(true);
  const link = await screen.findByRole('link', { name: 'Entrar com e-mail e aceitar' });
  expect(link.getAttribute('href')).toBe(`/auth/sign-in?returnTo=${encodeURIComponent(`/invite/${TOKEN}?accept=1`)}`);
});

it('[RF-IDF-SENHA-009] C01 Toggle desligado: o convite só tem o Google', async () => {
  await openInvite(false);
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(screen.queryByRole('link', { name: 'Entrar com e-mail e aceitar' })).toBeNull();
});
