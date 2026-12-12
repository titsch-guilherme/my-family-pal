// @vitest-environment jsdom
// RF-SAU-EXERCICIO-005 — Histórico do exercício.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { lastSession } from '../src/domain/exercises.ts';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-EXERCICIO-005', () => {
  it('[RF-SAU-EXERCICIO-005] C01 Histórico', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover/history');
    const sessions = within(await screen.findByRole('list', { name: 'Sessões' }));
    const items = sessions.getAllByRole('listitem');
    expect(items).toHaveLength(7);
    expect(items[0]!.textContent).toContain('9 de dezembro · Puxar 1');
    expect(items[1]!.textContent).toContain('14 × 12 · 14 × 12 · 14 × 12 · 14 × 10');
    expect(items[1]!.textContent).toContain('banco no furo 3');
    expect(screen.getByRole('img', { name: /1RM estimado/ })).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-005] C02 Durante a execução', async () => {
    // The session shows "Última vez" from the same history: the last session before now.
    const fake = await renderWorkouts('/workouts/exercises/dumbbell-pullover');
    const history = await fake.library.getExerciseHistory('m-guilherme', 'dumbbell-pullover');
    const last = lastSession(history, fake.state.household.now);
    expect(last?.performedAt.slice(0, 10)).toBe('2026-12-02');
    expect(await screen.findByText(/^2 de dezembro · 14 kg × 12, 12, 12 e 10/)).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-005] C03 Histórico de outro membro', async () => {
    await renderWorkouts('/workouts/exercises/back-squat/history?member=m-marina');
    expect(await screen.findByText('Histórico · Marina')).toBeTruthy();
    const items = within(await screen.findByRole('list', { name: 'Sessões' })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]!.textContent).toContain('4 de dezembro');
  });
});
