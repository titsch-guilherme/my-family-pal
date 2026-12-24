// @vitest-environment jsdom
// RF-SAU-EXECUCAO-015 — Treino em andamento à vista nas telas principais (cartão "Continuar", SessionBar).
import { parseRuntimeConfig } from '@mfp/web-config';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, configure, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GUILHERME, MARINA, NOW, THEO } from '../src/adapters/outbound/fake-household.ts';
import { forgetEndedSessions } from '../src/application/session-use-cases.ts';
import { createFakeWorkouts, type FakeWorkouts } from '../src/di/local-adapters.local.ts';
import { WorkoutsDependenciesProvider } from '../src/di/workouts-dependencies.tsx';
import workoutsModule from '../src/module.tsx';

let where = '';
function Where() {
  const { pathname, search } = useLocation();
  where = `${pathname}${search}`;
  return null;
}

/** The card as the shell draws it over a main screen of another module. */
async function renderBar(variant: string | null, path = '/home', edit?: (fake: FakeWorkouts) => void) {
  document.documentElement.lang = 'pt-BR';
  forgetEndedSessions();
  const fake = createFakeWorkouts(variant);
  edit?.(fake);
  const reads = vi.spyOn(fake.session, 'getSessionProgress');
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  await runtime.session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <WorkoutsDependenciesProvider gateways={fake}>
        <MemoryRouter initialEntries={[path]}>
          <Where />
          {workoutsModule.aboveNavigation}
        </MemoryRouter>
      </WorkoutsDependenciesProvider>
    </WebRuntimeProvider>,
  );
  return { fake, reads };
}
const card = () => screen.findByRole('link', { name: /Continuar$/ });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// The card counts once a second, which is also how long `waitFor` and `findBy…` wait by default: on a busy machine they
// gave up first. Same time as the screen tests (harness.tsx).
configure({ asyncUtilTimeout: 5_000 });

describe('RF-SAU-EXECUCAO-015', () => {
  it('[RF-SAU-EXECUCAO-015] C01 Cartão Continuar', async () => {
    await renderBar('treinoEmAndamento');
    const bar = await card();
    expect(bar.textContent).toBe('Puxar 112:04 · Exercício 3 de 7Continuar');
    fireEvent.click(bar);
    expect(where).toBe('/workouts/session');
  });

  it('[RF-SAU-EXECUCAO-015] C02 Onde não aparece: em Treinos, na execução e no resumo', async () => {
    for (const path of ['/workouts', '/workouts/session', '/workouts/session/summary']) {
      const { reads } = await renderBar('treinoEmAndamento', path);
      await act(async () => {});
      expect(screen.queryByRole('link')).toBeNull();
      expect(reads).not.toHaveBeenCalled();
      cleanup();
    }
  });

  it('[RF-SAU-EXECUCAO-015] C02 sem treino em andamento não há cartão', async () => {
    const { reads } = await renderBar(null);
    await waitFor(() => expect(reads.mock.calls.map(([id]) => id)).toEqual([GUILHERME, THEO]));
    await act(async () => {});
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-015] C03 Descanso correndo', async () => {
    const { fake } = await renderBar('treinoDescanso');
    const bar = await card();
    expect(bar.className).toContain('mfp-session-bar--rest');
    expect(bar.textContent).toContain('Descanso 0:45 · Exercício 3 de 7');
    // The time goes on without opening the workout, and the workout's own comes back when the rest ends.
    fake.state.household.now = NOW + 10_000;
    await waitFor(() => expect(bar.textContent).toContain('Descanso 0:35'));
    fake.state.household.now = NOW + 46_000;
    await waitFor(() => expect(bar.textContent).toContain('12:50 · Exercício 3 de 7'));
  });

  it('[RF-SAU-EXECUCAO-015] C03 com só o descanso pausado, o cartão mostra o tempo do treino, que segue correndo', async () => {
    await renderBar('treinoDescanso', '/home', (fake) => {
      const s = fake.state.session.sessions.get(GUILHERME)!;
      fake.state.session.sessions.set(GUILHERME, { ...s, rest: { ...s.rest!, paused: { leftMs: 45_000, by: 'rest' } } });
    });
    const bar = await card();
    expect(bar.className).not.toContain('mfp-session-bar--rest');
    expect(bar.textContent).toContain('12:04 · Exercício 3 de 7');
  });

  it('[RF-SAU-EXECUCAO-015] C04 Pausado', async () => {
    await renderBar('treinoPausado');
    const bar = await card();
    expect(bar.className).toContain('mfp-session-bar--paused');
    expect(bar.textContent).toContain('Pausado · 12:04 · Exercício 3 de 7');
    expect(bar.getAttribute('aria-label')).toBe('Treino pausado: Puxar 1, 12 minutos, exercício 3 de 7. Continuar');
  });

  it('[RF-SAU-EXECUCAO-015] C06 Sessão de outro membro', async () => {
    await renderBar('treinoDoTheo');
    const bar = await card();
    expect(bar.textContent).toContain('Theo · Corpo todo A');
    fireEvent.click(bar);
    expect(where).toBe(`/workouts/session?member=${THEO}`);
  });

  it('[RF-SAU-EXECUCAO-015] C06 o próprio treino vem antes do treino do dependente', async () => {
    const theo = createFakeWorkouts('treinoDoTheo').state.session.sessions.get(THEO)!;
    await renderBar('treinoEmAndamento', '/home', (fake) => void fake.state.session.sessions.set(THEO, theo));
    expect((await card()).textContent).toContain('Puxar 1');
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('[RF-SAU-EXECUCAO-015] C06 o treino do dependente que outra pessoa conduz não aparece', async () => {
    const { reads } = await renderBar('treinoDoTheo', '/home', (fake) => {
      const s = fake.state.session.sessions.get(THEO)!;
      fake.state.session.sessions.set(THEO, { ...s, recordedBy: MARINA });
    });
    await waitFor(() => expect(reads).toHaveBeenCalledTimes(2));
    await act(async () => {});
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('[RF-SAU-EXECUCAO-015] C07 Leitor de tela', async () => {
    await renderBar('treinoEmAndamento');
    const bar = await card();
    expect(bar.getAttribute('aria-label')).toBe('Treino em andamento: Puxar 1, 12 minutos, exercício 3 de 7. Continuar');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
