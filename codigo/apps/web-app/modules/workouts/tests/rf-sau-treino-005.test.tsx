// @vitest-environment jsdom
// RF-SAU-TREINO-005 — Excluir treino.
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-005', () => {
  it('[RF-SAU-TREINO-005] C01 Exclusão', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-pull-1');
    fireEvent.click(await button('Ações do treino'));
    fireEvent.click(await button('Excluir treino'));
    const d = within(await screen.findByRole('alertdialog'));
    expect(d.getByText('Ele sai do plano. As sessões já registradas ficam.')).toBeTruthy();
    fireEvent.click(d.getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(fake.state.library.workouts.has('w-pull-1')).toBe(false));
    const plan = fake.state.library.plans.find((p) => p.planId === 'p-ppl')!;
    expect(plan.cycle!.some((p) => p.workoutId === 'w-pull-1')).toBe(false);
    expect(fake.state.library.sessions.find((s) => s.sessionId === 's-pull1')?.workoutName).toBe('Puxar 1');
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    await waitFor(() => expect(days.queryByText('Puxar 1')).toBeNull());
  });

  for (const [where, path, menu] of [
    ['da lista', '/workouts?workout=w-pull-1', true],
    ['do editor', '/workouts/w-pull-1/edit', false],
  ] as const) {
    it(`[RF-SAU-TREINO-005] C01 quem sai ${where} com a exclusão ainda a caminho fica onde está`, async () => {
      let arrive = () => {};
      const fake = await renderWorkouts(path, {
        edit: (f) => {
          const send = f.library.deleteWorkout.bind(f.library);
          f.library.deleteWorkout = async (...args) => {
            await new Promise<void>((resolve) => (arrive = resolve));
            return send(...args);
          };
        },
      });
      const library = await screen.findByRole('link', { name: 'Biblioteca de exercícios' });
      if (menu) fireEvent.click(await button('Ações do treino'));
      fireEvent.click(await button('Excluir treino'));
      fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
      fireEvent.click(library);
      const search = await screen.findByRole('searchbox', { name: 'Buscar exercício' });
      arrive();
      await waitFor(() => expect(fake.state.library.workouts.has('w-pull-1')).toBe(false));
      await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
      expect(search.isConnected).toBe(true);
      expect(screen.queryByRole('heading', { level: 1, name: 'Treinos' })).toBeNull();
    });
  }

  for (const [where, path, menu] of [['no plano', '/workouts?workout=w-pull-1', true], ['no editor', '/workouts/w-pull-1/edit', false]] as const) {
    it(`[RF-SAU-TREINO-005] C01 Exclusão ${where}: quando falha, avisa, e o treino continua (DIV-2180)`, async () => {
      const fake = await renderWorkouts(path, { edit: (f) => void Object.assign(f.library, { deleteWorkout: () => Promise.reject(new Error('no answer')) }) });
      if (menu) fireEvent.click(await button('Ações do treino'));
      fireEvent.click(await button('Excluir treino'));
      fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' }));
      expect(await screen.findByText('Não foi possível salvar. Tente de novo.')).toBeTruthy();
      expect(fake.state.library.workouts.has('w-pull-1')).toBe(true);
    });
  }

  it('[RF-SAU-TREINO-005] C01 Exclusão: o segundo toque não pede de novo (DIV-2180)', async () => {
    let calls = 0;
    await renderWorkouts('/workouts?workout=w-pull-1', { edit: (f) => void Object.assign(f.library, { deleteWorkout: () => new Promise(() => (calls += 1)) }) });
    fireEvent.click(await button('Ações do treino'));
    fireEvent.click(await button('Excluir treino'));
    const confirm = within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Excluir' });
    fireEvent.click(confirm);
    fireEvent.click(confirm);
    await waitFor(() => expect(calls).toBe(1));
  });
});
