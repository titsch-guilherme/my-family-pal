// @vitest-environment jsdom
// RF-SAU-TREINO-010 — Plano de treino por estrutura (ciclo com folgas).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { THEO } from '../src/adapters/outbound/fake-household.ts';
import { recordFakeSession } from '../src/adapters/outbound/fake-library-gateway.ts';
import { cycleCount, nextInCycle } from '../src/domain/plan.ts';
import { button, renderWorkouts } from './harness.tsx';

const days = async () => within(await screen.findByRole('list', { name: 'Dias do plano' }));

afterEach(cleanup);

describe('RF-SAU-TREINO-010', () => {
  it('[RF-SAU-TREINO-010] C01 Plano por estrutura com folgas', async () => {
    await renderWorkouts('/workouts');
    expect(await screen.findByText('Empurrar, puxar e pernas')).toBeTruthy();
    expect(screen.getByText(/Ciclo de 8 dias · 6 treinos, 2 folgas/)).toBeTruthy();
    const list = await days();
    expect(list.getByText('Pernas 1')).toBeTruthy();
    expect(list.getByText('Pernas e glúteos · cerca de 1 h 02 · 7 exercícios')).toBeTruthy();
    expect(list.getAllByText('há 5 dias')[0]).toBeTruthy();
    expect(list.getAllByText('Folga')).toHaveLength(2);
  });

  it('[RF-SAU-TREINO-010] C02 Exemplos de estrutura', () => {
    const cycle = (s: string) => s.split(' ').map((x) => ({ workoutId: x === 'folga' ? null : x }));
    expect(cycleCount(cycle('A B C folga A B C folga')).days).toBe(8);
    expect(cycleCount(cycle('A B C D folga A B C D folga')).days).toBe(10);
    expect(cycleCount(cycle('A B C D E')).days).toBe(5);
  });

  for (const [structure, text] of [
    ['1 2 3 - 1 2 3 -', /Ciclo de 8 dias · 6 treinos, 2 folgas/],
    ['1 2 3 4 - 1 2 3 4 -', /Ciclo de 10 dias · 8 treinos, 2 folgas/],
    ['1 2 3 4 5', /Ciclo de 5 dias · 5 treinos/],
  ] as const) {
    it(`[RF-SAU-TREINO-010] C02 Exemplos de estrutura na tela: ${structure}`, async () => {
      const ids = ['w-push-1', 'w-pull-1', 'w-legs-1', 'w-push-2', 'w-pull-2'];
      await renderWorkouts('/workouts', {
        edit: (f) => {
          const plan = f.state.library.plans.find((p) => p.planId === 'p-ppl')!;
          Object.assign(plan, { cycle: structure.split(' ').map((x) => ({ workoutId: x === '-' ? null : ids[Number(x) - 1]! })) });
        },
      });
      expect(await screen.findByText(text)).toBeTruthy();
      expect((await days()).getAllByRole('listitem')).toHaveLength(structure.split(' ').length);
    });
  }

  it('[RF-SAU-TREINO-010] C03 ciclo de <tamanho> dias', async () => {
    await renderWorkouts('/workouts');
    expect(await screen.findByText(/Ciclo de 8 dias/)).toBeTruthy();
    expect((await days()).getAllByRole('listitem')).toHaveLength(8);
  });

  it('[RF-SAU-TREINO-010] C04 Próximo treino pula a folga', async () => {
    // Last done: Pernas 2 (position 7); position 8 is a rest, so the next is Empurrar 1 (position 1).
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => recordFakeSession(f.state.library, { sessionId: 's-x', memberId: 'm-guilherme', workoutId: 'w-legs-2', workoutName: 'Pernas 2', performedAt: new Date(2026, 11, 8, 7).toISOString(), planPosition: 6, exercises: [] }),
    });
    void fake;
    const list = await days();
    const next = await waitFor(() => list.getByText('Próximo'));
    expect(next.closest('a')?.textContent).toContain('Empurrar 1');
    expect(list.getByText('Folga sugerida; depois, o ciclo recomeça no Dia 1')).toBeTruthy();
    expect(nextInCycle([{ workoutId: 'A' }, { workoutId: 'B' }, { workoutId: 'C' }, { workoutId: null }, { workoutId: 'A' }], 2)).toEqual({ position: 4, restsBefore: 1 });
    expect((await button('Iniciar treino · Dia 1'))).toBeTruthy();
  });

  it('[RF-SAU-TREINO-010] C05 Dias livres', async () => {
    // Empurrar 1 (Dia 1) was yesterday and nothing since: the next stays Dia 2 no matter how many days pass.
    await renderWorkouts('/workouts', { edit: (f) => { f.state.household.now += 3 * 86_400_000; f.state.household.today = '2026-12-11'; } });
    const list = await days();
    expect((await waitFor(() => list.getByText('Próximo'))).closest('a')?.textContent).toContain('Puxar 1');
  });

  it('[RF-SAU-TREINO-010] C06 Volta ao início', () => {
    expect(nextInCycle([{ workoutId: 'A' }, { workoutId: 'B' }, { workoutId: 'C' }], 2)).toEqual({ position: 0, restsBefore: 0 });
  });

  it('[RF-SAU-TREINO-010] C06 Volta ao início na tela', async () => {
    // Pernas 2 is the last workout of the cycle: after it, the first day is next again.
    await renderWorkouts('/workouts', {
      edit: (f) => {
        const plan = f.state.library.plans.find((p) => p.planId === 'p-ppl')!;
        Object.assign(plan, { cycle: plan.cycle!.slice(0, 7) });
        recordFakeSession(f.state.library, { sessionId: 's-x', memberId: 'm-guilherme', workoutId: 'w-legs-2', workoutName: 'Pernas 2', performedAt: new Date(2026, 11, 8, 7).toISOString(), planPosition: 6, exercises: [] });
      },
    });
    const list = await days();
    expect((await waitFor(() => list.getByText('Próximo'))).closest('a')?.textContent).toContain('Empurrar 1');
    expect(await button('Iniciar treino · Dia 1')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-010] C07 Reordenar o ciclo', async () => {
    const fake = await renderWorkouts('/workouts');
    const list = await days();
    await waitFor(() => list.getAllByRole('listitem'));
    const items = list.getAllByRole('listitem');
    fireEvent.dragStart(items[3]!);
    fireEvent.dragOver(items[1]!);
    fireEvent.drop(items[1]!);
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.planId === 'p-ppl')!.cycle!.map((c) => c.workoutId)).toEqual(['w-push-1', null, 'w-pull-1', 'w-legs-1', 'w-push-2', 'w-pull-2', 'w-legs-2', null]));
    expect(fake.state.library.sessions.length).toBeGreaterThan(0);
  });

  it('[RF-SAU-TREINO-010] C08 Trocar o modelo do plano', async () => {
    const fake = await renderWorkouts('/workouts');
    fireEvent.click(await button('Ações do plano'));
    fireEvent.click(await button('Por dia da semana'));
    const sheet = await screen.findByRole('dialog', { name: 'Por dia da semana' });
    expect(within(sheet).getByLabelText('Segunda-feira')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(fake.state.library.plans.find((p) => p.active && p.memberId === 'm-guilherme')!.model).toBe('weekly'));
    expect([...fake.state.library.workouts.values()].filter((w) => w.memberId === 'm-guilherme')).toHaveLength(6);
    void THEO;
  });
});
