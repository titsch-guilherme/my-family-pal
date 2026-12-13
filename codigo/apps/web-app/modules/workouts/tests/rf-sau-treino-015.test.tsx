// @vitest-environment jsdom
// RF-SAU-TREINO-015 — Descanso padrão e duração estimada.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_REST_SECONDS, estimateMinutes, newWorkoutExercise } from '../src/domain/plan.ts';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-015', () => {
  it('[RF-SAU-TREINO-015] C01 Descanso padrão', () => {
    const e = newWorkoutExercise({ exerciseId: 'back-squat', origin: 'base', name: 'Agachamento livre', primaryMuscles: ['quadriceps'], equipment: 'barbell', logType: 'weight_reps' });
    expect(DEFAULT_REST_SECONDS).toBe(90);
    expect(e.restSeconds).toBe(90);
  });

  it('[RF-SAU-TREINO-015] C02 Duração estimada', async () => {
    const fake = await renderWorkouts('/workouts');
    const legs = fake.state.library.workouts.get('w-legs-1')!;
    expect(legs.exercises).toHaveLength(7);
    expect(estimateMinutes(legs.exercises)).toBeGreaterThan(0);
    const days = within(await screen.findByRole('list', { name: 'Dias do plano' }));
    expect(days.getByText('Pernas 1').closest('a')!.textContent).toContain('cerca de 1 h 02');
  });
});
