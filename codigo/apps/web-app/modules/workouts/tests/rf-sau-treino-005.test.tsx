// @vitest-environment jsdom
// RF-SAU-TREINO-005 — Excluir treino.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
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
});
