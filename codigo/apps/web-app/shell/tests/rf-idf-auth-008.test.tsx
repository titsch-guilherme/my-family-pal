// @vitest-environment jsdom
// RF-IDF-AUTH-008: signing out takes the family's data off this browser (RN-IDF-AUTH-007, ADR-0038, DIV-2120).
import type { SessionProvider } from '@mfp/web-auth';
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { useSessionProvider } from '@mfp/web-auth/react';
import { parseRuntimeConfig } from '@mfp/web-config';
import type { ConsentStore } from '@mfp/web-consent';
import type { ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Navigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/app/App.tsx';
import { createRemoteRegistry } from '../src/remotes/remote-registry.ts';

const KEPT_BY_THE_BROWSER = { 'mfp.onboarding.seen': '{"v":1}', 'other-site': '1' };

beforeEach(() => {
  document.documentElement.lang = 'pt-BR';
  localStorage.clear();
  sessionStorage.clear();
  sessionStorage.setItem('mfp.recipes.draft.new', '{"name":"Bolo"}');
  localStorage.setItem('mfp.workouts.session.s1', '{"revision":3}');
  localStorage.setItem('mfp.tasks.filter', '"mine"');
  for (const [key, value] of Object.entries(KEPT_BY_THE_BROWSER)) localStorage.setItem(key, value);
});
afterEach(cleanup);

/** A screen of a module: signs out with the session it gets from the shell, as "Sair da conta" does. */
function Profile() {
  const session = useSessionProvider();
  return <button onClick={() => void session.signOut().catch(() => undefined)}>Sair da conta</button>;
}

const modules: Partial<Record<ModuleId, FeatureModule>> = {
  account: { id: 'account', title: 'Conta', routes: [{ path: 'account', children: [{ path: 'start', element: <Navigate to="/home" replace /> }] }], navItems: [] },
  home: { id: 'home', title: 'Início', routes: [{ path: 'home', children: [{ index: true, element: <Profile /> }] }], navItems: [] },
};

async function open(session: SessionProvider) {
  window.history.replaceState(null, '', '/app/home');
  await session.initialize();
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } }), {
    app: 'web-app',
    origin: 'http://localhost',
    session,
    fetch: async () => Response.json({ dismissedNotices: [] }),
  });
  runtime.queryClient.setQueryData(['members'], { names: ['Marina', 'Lia'] });
  const registry = createRemoteRegistry({ loader: { load: async (id) => modules[id] }, configured: ['account', 'home'] });
  await registry.preloadAll();
  const consentStore = { read: () => ({ analytics: false }), write: () => undefined } as unknown as ConsentStore;
  render(
    <WebRuntimeProvider runtime={runtime}>
      <App registry={registry} basePath="/app/" locale="pt-BR" consentStore={consentStore} />
    </WebRuntimeProvider>,
  );
  return runtime;
}

const signOut = async () => fireEvent.click(await screen.findByRole('button', { name: 'Sair da conta' }));

describe('[RF-IDF-AUTH-008] Sair da conta', () => {
  it('[RF-IDF-AUTH-008] C01 Sair da conta: a conta seguinte, na mesma aba, não acha o que a anterior guardou', async () => {
    const runtime = await open(createDevSessionProvider());
    await signOut();

    await waitFor(() => expect(Object.keys(sessionStorage)).toEqual([]));
    // What says nothing about the family stays.
    expect({ ...localStorage }).toEqual(KEPT_BY_THE_BROWSER);
    expect(runtime.queryClient.getQueryData(['members'])).toBeUndefined();
    expect(runtime.session.getSnapshot().status).toBe('anonymous');
  });

  it('[RF-IDF-AUTH-008] C01 Sair da conta: apaga mesmo quando a saída falha no meio', async () => {
    const dev = createDevSessionProvider();
    await open({ ...dev, signOut: () => dev.signOut().then(() => Promise.reject(new Error('offline'))) });
    await signOut();
    await waitFor(() => expect(Object.keys(sessionStorage)).toEqual([]));
  });

  it('[RF-IDF-AUTH-008] C01 Sair da conta: a sessão que só terminou não apaga o rascunho de quem volta', async () => {
    const dev = createDevSessionProvider();
    await open(dev);
    await screen.findByRole('button', { name: 'Sair da conta' });
    await dev.signOut(); // the session ends without anyone asking to sign out, as when it expires
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Sair da conta' })).toBeNull());
    expect(sessionStorage.getItem('mfp.recipes.draft.new')).toBe('{"name":"Bolo"}');
  });
});
