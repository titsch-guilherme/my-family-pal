// @vitest-environment jsdom
// RF-SAU-TREINO-002 — Detalhe do treino.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { catalogExercises } from '../src/domain/exercises.ts';
import { workoutMuscleGroups } from '../src/domain/plan.ts';
import { button, renderWorkouts } from './harness.tsx';

const CATALOG = new Map(catalogExercises('pt-BR').map((e) => [e.exerciseId, e]));
const groups = (...ids: string[]) => workoutMuscleGroups(ids.map((exerciseId) => ({ exerciseId })), (id) => CATALOG.get(id));

afterEach(cleanup);

describe('RF-SAU-TREINO-002', () => {
  it('[RF-SAU-TREINO-002] C01 Detalhe', async () => {
    await renderWorkouts('/workouts?workout=w-legs-1');
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    const rows = list.getAllByRole('listitem').map((li) => li.textContent ?? '');
    expect(rows[0]).toContain('Agachamento livre');
    expect(rows[0]).toContain('4 × 10, 8, 8, 6 · 60 a 80 kg');
    expect(rows[1]).toContain('Leg press 45°');
    expect(rows[1]).toContain('3 × 12 · 150 kg');
    expect(await button('Iniciar este treino')).toBeTruthy();
    expect(await button('Ações do treino')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-002] C01 Detalhe: resumo de músculos do treino (decisão 1 da r11: primário 2, secundário 1, pernas juntas, 4 pontos)', () => {
    // Corpo todo A do Theo: pernas (goblet), glúteos (goblet + secundários) e peito (flexão), no máximo três.
    expect(groups('goblet-squat', 'push-up', 'one-arm-dumbbell-row', 'plank')).toEqual(['legs', 'glutes', 'chest']);
    // Menos de dois grupos com 4 pontos: os primários na ordem dos exercícios.
    expect(groups('goblet-squat')).toEqual(['legs', 'glutes']);
  });
});
