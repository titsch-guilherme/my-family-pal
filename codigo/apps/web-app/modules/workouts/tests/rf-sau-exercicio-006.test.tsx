// @vitest-environment jsdom
// RF-SAU-EXERCICIO-006 — Recordes pessoais.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { personalRecords } from '../src/domain/exercises.ts';
import type { ExerciseHistoryItem, ExerciseSummary } from '../src/domain/workouts.ts';
import { renderWorkouts } from './harness.tsx';

afterEach(cleanup);

const squat: ExerciseSummary = { exerciseId: 'back-squat', origin: 'base', name: 'Agachamento livre', primaryMuscles: ['quadriceps'], equipment: 'barbell', logType: 'weight_reps' };
const item = (id: string, day: string, loadKg: number, reps: number): ExerciseHistoryItem => ({
  sessionId: id, performedAt: `2026-12-${day}T07:00:00.000Z`, workoutName: 'Pernas 1', sets: [{ setIndex: 0, loadKg, reps }], estimatedOneRepMaxKg: null, volumeKg: loadKg * reps,
});

describe('RF-SAU-EXERCICIO-006', () => {
  it('[RF-SAU-EXERCICIO-006] C01 Recorde na sessão', () => {
    const before = personalRecords(squat, [item('z', '01', 80, 6), item('a', '04', 80, 6)]);
    const after = personalRecords(squat, [item('b', '08', 85, 6), item('a', '04', 80, 6), item('z', '01', 80, 6)]);
    expect(before.find((r) => r.kind === 'max_load')?.value).toBe(80);
    const heaviest = after.find((r) => r.kind === 'max_load');
    expect(heaviest).toMatchObject({ value: 85, sessionId: 'b' });
  });

  it('[RF-SAU-EXERCICIO-006] C02 Lista de recordes', async () => {
    await renderWorkouts('/workouts/exercises/dumbbell-pullover/history');
    expect(await screen.findByRole('heading', { name: 'Recordes' })).toBeTruthy();
    for (const label of ['Maior carga', '1RM estimado', 'Mais repetições', 'Maior volume']) expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    expect(screen.getByText('19,5 kg')).toBeTruthy();
    expect(screen.getByText('com 14 kg · 9/12')).toBeTruthy();
  });

  it('[RF-SAU-EXERCICIO-006] C03 Primeira vez não é recorde', () => {
    const records = personalRecords(squat, [item('a', '01', 80, 6)]);
    // The first session sets the baseline: nothing is a record yet.
    expect(records).toEqual([]);
  });
});
