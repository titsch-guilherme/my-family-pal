// @vitest-environment jsdom
// RF-SAU-EXERCICIO-005 — Histórico do exercício.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import { lastSession } from '../src/domain/exercises.ts';
import { sessionsAt } from '../src/adapters/outbound/fake-session-gateway.ts';
import { renderWorkouts } from './harness.tsx';
import { click, heading, open } from './session-helpers.ts';

afterEach(cleanup);

describe('RF-SAU-EXERCICIO-005', () => {
  it('[RF-SAU-EXERCICIO-005] C01 Histórico', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover/history');
    const sessions = within(await screen.findByRole('list', { name: 'Sessões' }));
    const items = sessions.getAllByRole('listitem');
    expect(items).toHaveLength(6);
    expect(items[0]!.textContent).toContain('2 de dezembro · Puxar 1');
    expect(items[0]!.textContent).toContain('14 × 12 · 14 × 12 · 14 × 12 · 14 × 10');
    expect(items[0]!.textContent).toContain('banco no furo 3');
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

  it('[RF-SAU-EXERCICIO-005] C02 Durante a execução: cargas diferentes nas séries aparecem com os quilos', async () => {
    const [last] = sessionsAt(14, [12, 12]);
    await open('/workouts/session?state=serie', {
      edit: (f) => f.state.session.history.set('dumbbell-pullover', [{ ...last!, sets: [{ setIndex: 0, loadKg: 14, reps: 12 }, { setIndex: 1, loadKg: 16.5, reps: 10 }] }]),
    });
    await heading('Pullover com halter');
    await click('Histórico');
    expect(await screen.findByText(/^Última vez, .*: 14 × 12 · 16,5 × 10 por halter\./)).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-005] C01 Histórico: sessões de fusos diferentes seguem o instante', async () => {
    // 22:00 in São Paulo is 01:00 UTC of the next day: that session is the last one, and its text comes first.
    const at = (performedAt: string, loadKg: number) => ({ sessionId: `s-${loadKg}`, memberId: GUILHERME, workoutId: null, workoutName: 'Pernas 1', performedAt, planPosition: null, exercises: [{ exerciseId: 'back-squat', exerciseName: 'Agachamento livre', sets: [{ setIndex: 0, loadKg, reps: 1 }] }] });
    const fake = await renderWorkouts('/workouts/exercises/back-squat/history', {
      edit: (f) => void (f.state.library.sessions = [at('2026-12-05T22:00:00-03:00', 90), at('2026-12-05T23:00:00Z', 80)]),
    });
    expect((await screen.findByRole('img', { name: /1RM estimado/ })).getAttribute('aria-label')).toMatch(/de 80 kg em .* a 90 kg em/);
    const history = await fake.library.getExerciseHistory(GUILHERME, 'back-squat');
    expect(lastSession(history, fake.state.household.now)?.sessionId).toBe('s-90');
  });
});
