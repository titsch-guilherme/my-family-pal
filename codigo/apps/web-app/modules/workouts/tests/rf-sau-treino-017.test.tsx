// @vitest-environment jsdom
// RF-SAU-TREINO-017 — Tirar um treino do plano de treino.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GUILHERME, MARINA, NOW } from '../src/adapters/outbound/fake-household.ts';
import { recordFakeSession } from '../src/adapters/outbound/fake-library-gateway.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

const takeOut = async (title: string) => {
  fireEvent.click(await button('Ações do treino'));
  fireEvent.click(await button(/^Tirar do plano/));
  const d = within(await screen.findByRole('alertdialog', { name: title }));
  return d;
};

/** Someone goes to the library with a command on its way; the command arrives, and the library must still be there. */
const leaveBefore = async (library: HTMLElement, arrive: () => void) => {
  fireEvent.click(library);
  const search = await screen.findByRole('searchbox', { name: 'Buscar exercício' });
  await act(async () => {
    arrive();
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
  expect(search.isConnected).toBe(true);
  expect(screen.queryByRole('heading', { level: 1, name: 'Treinos' })).toBeNull();
};
const libraryLink = () => screen.findByRole('link', { name: 'Biblioteca de exercícios' });

describe('RF-SAU-TREINO-017', () => {
  it('[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura', async () => {
    const fake = await renderWorkouts('/workouts?day=3', { protoStates: false });
    const d = await takeOut('Tirar “Pernas 1” do plano?');
    expect(d.getByText('O ciclo fica com 7 dias e os dias seguintes mudam de número. O treino e as sessões ficam, em Treinos livres.')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Tirar do plano' }));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle).toHaveLength(7));
    const plan = fake.state.library.plans.find((p) => p.planId === 'p-ppl')!;
    expect(plan.cycle!.map((c) => c.workoutId)).toEqual(['w-push-1', 'w-pull-1', null, 'w-push-2', 'w-pull-2', 'w-legs-2', null]);
    expect(fake.state.library.workouts.has('w-legs-1')).toBe(true);
    expect(await screen.findByText('Pernas 1 saiu do plano e está em Treinos livres.')).toBeTruthy();
    // The days after it are renumbered: Folga is now Dia 3.
    const days = within(screen.getByRole('list', { name: 'Dias do plano de treino' }));
    expect(days.getAllByRole('listitem')).toHaveLength(7);
    // The overview has no "Outros treinos" any more: the free workout is in Planos de treino (RN-SAU-TREINO-010).
    expect(screen.queryByText('Outros treinos')).toBeNull();
    cleanup();
    await renderWorkouts('/workouts/plans', { protoStates: false, fake });
    expect(within(await screen.findByRole('list', { name: 'Treinos livres' })).getByText('Pernas 1')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-017] C01 Tirar do plano por estrutura: o ciclo fica com 1 dia (DIV-224)', async () => {
    await renderWorkouts('/workouts?day=1', {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => (p.planId === 'p-ppl' ? { ...p, cycle: [{ workoutId: 'w-push-1' }, { workoutId: 'w-pull-1' }] } : p));
      },
    });
    const d = await takeOut('Tirar “Empurrar 1” do plano?');
    expect(d.getByText(/^O ciclo fica com 1 dia e os dias seguintes/)).toBeTruthy();
  });

  it('[RF-SAU-TREINO-017] C02 Tirar do plano semanal', async () => {
    const fake = await renderWorkouts(`/workouts?member=${MARINA}&workout=w-marina-b`, { protoStates: false });
    const remove = vi.spyOn(fake.library, 'removeWorkoutFromPlan');
    const week = structuredClone(fake.state.library.plans.find((p) => p.planId === 'p-marina')!.days);
    const d = await takeOut(/Tirar “B/ as unknown as string);
    expect(d.getByText('Esse dia passa a ser folga. O treino e as sessões ficam, em Treinos livres.')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Tirar do plano' }));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-marina')!.days!.find((x) => x.weekday === 'wed')!.workoutId).toBeNull());
    expect(fake.state.library.workouts.has('w-marina-b')).toBe(true);
    // The week on screen goes along: another workout put on that day later is another removal (DIV-2180).
    expect(remove).toHaveBeenCalledWith('p-marina', { weekday: 'wed' }, week);
  });

  it('[RF-SAU-TREINO-017] C03 Último treino do ciclo', async () => {
    const fake = await renderWorkouts('/workouts?day=1', {
      protoStates: false,
      edit: (f) => {
        f.state.library.plans = f.state.library.plans.map((p) => (p.planId === 'p-ppl' ? { ...p, cycle: [{ workoutId: 'w-push-1' }, { workoutId: null }] } : p));
      },
    });
    const d = await takeOut('Tirar “Empurrar 1” do plano?');
    fireEvent.click(d.getByRole('button', { name: 'Tirar do plano' }));
    const why = within(await screen.findByRole('alertdialog', { name: 'O plano precisa de ao menos um treino' }));
    expect(why.getByText('Para deixar de seguir o plano de treino, arquive-o. Os treinos continuam em Treinos livres.')).toBeTruthy();
    fireEvent.click(why.getByRole('button', { name: 'Arquivar plano de treino' }));
    const archive = within(await screen.findByRole('dialog', { name: 'Arquivar “Empurrar, puxar e pernas”?' }));
    fireEvent.click(archive.getByRole('button', { name: 'Arquivar' }));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.active).toBe(false));
    expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle).toHaveLength(2);
  });

  it('[RF-SAU-TREINO-017] C01 quem sai com a mudança do plano ainda a caminho fica onde está', async () => {
    let arrive = () => {};
    const fake = await renderWorkouts('/workouts?day=3', {
      protoStates: false,
      edit: (f) => {
        const send = f.library.removeWorkoutFromPlan.bind(f.library);
        f.library.removeWorkoutFromPlan = async (...args) => {
          await new Promise<void>((resolve) => (arrive = resolve));
          return send(...args);
        };
      },
    });
    const library = await libraryLink();
    const d = await takeOut('Tirar “Pernas 1” do plano?');
    fireEvent.click(d.getByRole('button', { name: 'Tirar do plano' }));
    await leaveBefore(library, () => arrive());
    expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle).toHaveLength(7);
    expect(screen.getByText('Pernas 1 saiu do plano e está em Treinos livres.')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-017] C03 quem sai com o arquivamento ainda a caminho fica onde está', async () => {
    let arrive = () => {};
    const fake = await renderWorkouts('/workouts', {
      protoStates: false,
      edit: (f) => {
        const send = f.library.archiveWorkoutPlan.bind(f.library);
        f.library.archiveWorkoutPlan = async (...args) => {
          await new Promise<void>((resolve) => (arrive = resolve));
          return send(...args);
        };
      },
    });
    const library = await libraryLink();
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await button(/^Arquivar plano de treino/));
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Arquivar “Empurrar, puxar e pernas”?' })).getByRole('button', { name: 'Arquivar' }));
    await leaveBefore(library, () => arrive());
    expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.active).toBe(false);
  });

  it('[RF-SAU-TREINO-017] quem sai com o descarte da sessão em andamento ainda a caminho fica onde está', async () => {
    let arrive = () => {};
    const fake = await renderWorkouts('/workouts?state=sessaoAberta', {
      edit: (f) => {
        const send = f.session.discardSession.bind(f.session);
        f.session.discardSession = async (...args) => {
          await new Promise<void>((resolve) => (arrive = resolve));
          return send(...args);
        };
      },
    });
    const library = await libraryLink();
    fireEvent.click(await button('Descartar e começar outra'));
    await leaveBefore(library, () => arrive());
    expect(fake.state.session.discarded).toHaveLength(1);
  });

  it('[RF-SAU-TREINO-017] descartar a sessão em andamento para começar outra: quando falha, avisa, e fica onde está (DIV-2180)', async () => {
    const fake = await renderWorkouts('/workouts?state=sessaoAberta', { edit: (f) => void Object.assign(f.session, { discardSession: () => Promise.reject(new Error('no answer')) }) });
    fireEvent.click(await button('Descartar e começar outra'));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(await button('Ações do plano de treino')).toBeTruthy();
    expect(fake.state.session.discarded).toHaveLength(0);
  });

  it('[RF-SAU-TREINO-017] C04 O próximo continua certo', async () => {
    const fake = await renderWorkouts('/workouts?day=1', {
      protoStates: false,
      edit: (f) => recordFakeSession(f.state.library, { sessionId: 's-day2', memberId: GUILHERME, workoutId: 'w-pull-1', workoutName: 'Puxar 1', performedAt: new Date(NOW - 3_600_000).toISOString(), planPosition: 1, exercises: [] }),
    });
    const d = await takeOut('Tirar “Empurrar 1” do plano?');
    fireEvent.click(d.getByRole('button', { name: 'Tirar do plano' }));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle).toHaveLength(7));
    // Puxar 1 is now Dia 1 and the last done; the next is still Pernas 1, the one after it.
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    await waitFor(() => expect(within(days.getByRole('link', { name: /Pernas 1/ })).getByText('Próximo')).toBeTruthy());
  });

  it('[RF-SAU-TREINO-017] C01 Tirar do plano: quando falha, avisa, e o dia continua (DIV-2180)', async () => {
    await renderWorkouts('/workouts?day=3', { protoStates: false, edit: (f) => void Object.assign(f.library, { removeWorkoutFromPlan: () => Promise.reject(new Error('no answer')) }) });
    const d = await takeOut('Tirar “Pernas 1” do plano?');
    fireEvent.click(d.getByRole('button', { name: 'Tirar do plano' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(screen.queryByText('Pernas 1 saiu do plano e está em Treinos livres.')).toBeNull();
  });

  it('[RF-SAU-TREINO-017] C03 arquivar pelo plano: quando falha, avisa, e o plano continua (DIV-2180)', async () => {
    const fake = await renderWorkouts('/workouts', { protoStates: false, edit: (f) => void Object.assign(f.library, { archiveWorkoutPlan: () => Promise.reject(new Error('no answer')) }) });
    fireEvent.click(await button('Ações do plano de treino'));
    fireEvent.click(await button(/^Arquivar/));
    fireEvent.click(within(await screen.findByRole('dialog', { name: /^Arquivar/ })).getByRole('button', { name: 'Arquivar' }));
    expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
    expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.active).toBe(true);
  });
});
