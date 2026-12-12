// @vitest-environment jsdom
// RF-SAU-TREINO-012 — Reordenar exercícios.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { moveExercise, moveExerciseTo } from '../src/domain/plan.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const ids = (f: Awaited<ReturnType<typeof renderWorkouts>>) => f.state.library.workouts.get('w-legs-1')!.exercises.map((e) => e.exerciseId);

describe('RF-SAU-TREINO-012', () => {
  it('[RF-SAU-TREINO-012] C01 Arrastar', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const before = fake.state.library.workouts.get('w-legs-1')!.estimatedMinutes;
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    const rows = list.getAllByRole('listitem');
    const from = rows.find((li) => li.textContent?.includes('Mesa flexora'))!;
    const to = rows.find((li) => li.textContent?.includes('Leg press 45°'))!;
    fireEvent.dragStart(from);
    fireEvent.dragOver(to);
    fireEvent.drop(to);
    await waitFor(() => expect(ids(fake).slice(0, 3)).toEqual(['back-squat', 'lying-leg-curl', 'leg-press-45']));
    expect(fake.state.library.workouts.get('w-legs-1')!.estimatedMinutes).toBe(before);
  });

  it('[RF-SAU-TREINO-012] C02 Reordenar sem arrastar (acessibilidade)', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações de Leg press 45°'));
    fireEvent.click(await button('Mover para cima'));
    await waitFor(() => expect(ids(fake).slice(0, 2)).toEqual(['leg-press-45', 'back-squat']));
  });

  it('[RF-SAU-TREINO-012] C03 Superset se move junto', () => {
    const list = [{ id: 'a', supersetGroup: null }, { id: 'rosca', supersetGroup: 1 }, { id: 'triceps', supersetGroup: 1 }, { id: 'd', supersetGroup: null }];
    expect(moveExercise(list, 1, -1).map((e) => e.id)).toEqual(['rosca', 'triceps', 'a', 'd']);
    expect(moveExerciseTo(list, 1, 3).map((e) => e.id)).toEqual(['a', 'd', 'rosca', 'triceps']);
  });
});
