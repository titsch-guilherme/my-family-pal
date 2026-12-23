// @vitest-environment jsdom
// RF-SAU-TREINO-007 — Registrar sessão de treino (lado do plano: o que a lista mostra depois da sessão).
// The session flow itself (Iniciar treino → Concluir treino) is covered by the RF-SAU-EXECUCAO suites.
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { THEO } from '../src/adapters/outbound/fake-household.ts';
import { recordFakeSession } from '../src/adapters/outbound/fake-library-gateway.ts';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const TODAY_7AM = new Date(2026, 11, 8, 7).toISOString();

describe('RF-SAU-TREINO-007', () => {
  it('[RF-SAU-TREINO-007] C01 Registrar sessão', async () => {
    const fake = await renderWorkouts('/workouts', {
      edit: (f) => recordFakeSession(f.state.library, { sessionId: 's-today', memberId: 'm-guilherme', workoutId: 'w-legs-1', workoutName: 'Pernas 1', performedAt: TODAY_7AM, exercises: [] }),
    });
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    await waitFor(() => expect(days.getByText('Pernas 1').closest('a')!.textContent).toContain('hoje'));
    expect(fake.state.library.sessions.at(-1)).toMatchObject({ workoutId: 'w-legs-1', performedAt: TODAY_7AM, planPosition: 2 });
  });

  it('[RF-SAU-TREINO-007] C02 Sessão com ajustes', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const before = JSON.stringify(fake.state.library.workouts.get('w-legs-1'));
    recordFakeSession(fake.state.library, {
      sessionId: 's-adj', memberId: 'm-guilherme', workoutId: 'w-legs-1', workoutName: 'Pernas 1', performedAt: TODAY_7AM,
      exercises: [{ exerciseId: 'back-squat', exerciseName: 'Agachamento livre', sets: [{ setIndex: 0, loadKg: 65, reps: 10 }] as never }],
    });
    expect(JSON.stringify(fake.state.library.workouts.get('w-legs-1'))).toBe(before);
    const history = await fake.library.getExerciseHistory('m-guilherme', 'back-squat');
    expect(history[0]!.sets[0]!.loadKg).toBe(65);
    expect(await screen.findByText('4 × 10, 8, 8, 6 · 60 a 80 kg')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-007] C03 Dependente com conta vinculada', async () => {
    await renderWorkouts('/workouts?state=dependente', { edit: (f) => { f.state.household.viewerMemberId = THEO; } });
    expect(await screen.findByText('Corpo todo')).toBeTruthy();
    expect(await screen.findByRole('button', { name: /Iniciar treino · Dia/ })).toBeTruthy();
  });
});
