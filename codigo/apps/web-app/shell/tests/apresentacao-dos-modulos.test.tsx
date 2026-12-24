// @vitest-environment jsdom
// When the module tour opens over the Home (09-onboarding, ADR-0091 item 6). The remote here only says that it opened.
import { createDevSessionProvider } from '@mfp/web-auth/local';
import { parseRuntimeConfig } from '@mfp/web-config';
import { publishWorkoutInProgress, type ModuleId } from '@mfp/web-navigation';
import type { FeatureModule } from '@mfp/web-navigation/react';
import { SEEN_KEY } from '@mfp/web-onboarding';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OnboardingHost } from '../src/onboarding/OnboardingHost.tsx';
import { RemoteRegistryProvider } from '../src/remotes/remote-context.tsx';
import { createRemoteRegistry } from '../src/remotes/remote-registry.ts';

const CONFIGURED: readonly ModuleId[] = ['home', 'account', 'family', 'menu', 'workouts', 'onboarding'];
const onboarding: FeatureModule = {
  id: 'onboarding',
  title: 'Conheça o app',
  routes: [],
  navItems: [],
  homeOverlay: ({ launched, onClose }) => (
    <div role="dialog" aria-label="Conheça o app">
      {launched.join()}
      <button type="button" onClick={onClose}>
        Pular
      </button>
    </div>
  ),
};

function Go({ to }: { readonly to: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => void navigate(to)}>
      ir para {to}
    </button>
  );
}

async function openApp(options: { path?: string; anonymous?: boolean; canOpen?: boolean; configured?: readonly ModuleId[]; load?: () => Promise<unknown> } = {}) {
  const load = vi.fn(options.load ?? (async () => onboarding));
  const registry = createRemoteRegistry({ loader: { load }, configured: options.configured ?? CONFIGURED });
  const session = createDevSessionProvider({ autoSignIn: !options.anonymous });
  await session.initialize();
  const runtime = createWebRuntime(parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' } }), {
    app: 'web-app',
    origin: 'http://localhost',
    session,
    fetch: async () => Response.json({}),
  });
  const tree = (canOpen: boolean) => (
    <WebRuntimeProvider runtime={runtime}>
      <RemoteRegistryProvider registry={registry}>
        <MemoryRouter initialEntries={[options.path ?? '/home']}>
          <OnboardingHost canOpen={canOpen} />
          <Go to="/home" />
          <Go to="/family" />
        </MemoryRouter>
      </RemoteRegistryProvider>
    </WebRuntimeProvider>
  );
  const view = render(tree(options.canOpen ?? true));
  await settle();
  return { load, setCanOpen: async (canOpen: boolean) => (view.rerender(tree(canOpen)), settle()) };
}
const LONG = 60_000;
const settle = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const workout = async (value: boolean) => {
  act(() => publishWorkoutInProgress(value));
  await settle();
};
const tour = () => screen.queryByRole('dialog');
const go = async (to: string) => {
  fireEvent.click(screen.getByRole('button', { name: `ir para ${to}` }));
  await settle();
};

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  publishWorkoutInProgress(null);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('quando a apresentação aparece', () => {
  it('[RF-ONB-MODULOS-007] C01 aberto por um link: a tela do link fica livre, e a apresentação aparece ao chegar ao Início', async () => {
    const { load } = await openApp({ path: '/family' });
    await workout(false);
    await settle(LONG);
    expect(load).not.toHaveBeenCalled();
    await go('/home');
    expect(tour()?.textContent).toContain('home,nutrition,health,family');
  });

  it('[RF-ONB-MODULOS-001] C02 quem entra por convite: nada entre o convite e a família, e a apresentação no primeiro Início', async () => {
    await openApp({ path: '/invite/abc' });
    await settle(LONG);
    expect(tour()).toBeNull();
    await go('/family');
    expect(tour()).toBeNull();
    await go('/home');
    await workout(false);
    expect(tour()).not.toBeNull();
  });

  it('[RF-ONB-MODULOS-001] C03 antes de entrar na conta não abre', async () => {
    const { load } = await openApp({ anonymous: true });
    await workout(false);
    await settle(LONG);
    expect(load).not.toHaveBeenCalled();
  });

  it('[RF-ONB-MODULOS-007] C02 com treino em andamento fica para a próxima abertura', async () => {
    const { load } = await openApp();
    await workout(true);
    expect(tour()).toBeNull();
    await workout(false);
    await settle(LONG);
    expect(load).not.toHaveBeenCalled();
    cleanup();
    await openApp();
    expect(tour()).not.toBeNull();
  });

  it('[RF-ONB-MODULOS-007] C02 com o Início lento, espera a resposta sobre o treino o tempo que for', async () => {
    const { load } = await openApp();
    await settle(LONG);
    expect(load).not.toHaveBeenCalled();
    await workout(true);
    await settle(LONG);
    expect(load).not.toHaveBeenCalled();
  });

  it('waits for the choice about cookies, whose notice sits over everything', async () => {
    const { setCanOpen } = await openApp({ canOpen: false });
    await workout(false);
    await settle(LONG);
    expect(tour()).toBeNull();
    await setCanOpen(true);
    expect(tour()).not.toBeNull();
  });
});

describe('o app abre mesmo sem a apresentação', () => {
  it.each([
    ['o conteúdo não chega', async () => Promise.reject(new Error('remote fora do ar'))],
    [
      'o conteúdo quebra ao desenhar',
      async (): Promise<FeatureModule> => ({
        ...onboarding,
        homeOverlay: () => {
          throw new Error('quebrou');
        },
      }),
    ],
  ])('%s: nada aparece, sem mensagem, e o registro não muda', async (_name, load) => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    await openApp({ load });
    await workout(false);
    expect(tour()).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'ir para /family' })).toBeTruthy();
    expect(localStorage.getItem(SEEN_KEY)).toBeNull();
    quiet.mockRestore();
  });

  it('does not open where the module is not published', async () => {
    const { load } = await openApp({ configured: ['home', 'family'] });
    await workout(false);
    await settle(LONG);
    expect(load).not.toHaveBeenCalled();
  });
});

describe('uma vez por abertura', () => {
  it('com tudo visto o conteúdo nem é baixado', async () => {
    localStorage.setItem(SEEN_KEY, JSON.stringify({ version: 1, seen: { family: 1, nutrition: 1, health: 1 } }));
    const { load } = await openApp();
    await workout(false);
    expect(load).not.toHaveBeenCalled();
  });

  it('[RF-ONB-MODULOS-007] C03 depois de fechada, sair do Início e voltar não a mostra de novo', async () => {
    await openApp();
    await workout(false);
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    expect(tour()).toBeNull();
    await go('/family');
    await go('/home');
    expect(tour()).toBeNull();
  });
});
