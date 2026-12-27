// @vitest-environment jsdom
// RF-SAU-TREINO-012 — Reordenar exercícios.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { catalogExercises } from '../src/domain/exercises.ts';
import { moveExercise, moveExerciseBeside, newWorkoutExercise } from '../src/domain/plan.ts';
import { APP_TRAINING_DEFAULTS } from '../src/domain/training-defaults.ts';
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
    // The lifted card sits over the dashed place where it will land, before the drop.
    await waitFor(() => expect(list.getAllByRole('listitem')[1]!.className).toBe('tp-drop'));
    expect(list.getAllByRole('listitem').slice(0, 3).map((li) => li.querySelector('.tp-ex__name')!.textContent)).toEqual(['Agachamento livre', 'Mesa flexora', 'Leg press 45°']);
    expect(ids(fake).slice(0, 2)).toEqual(['back-squat', 'leg-press-45']);
    fireEvent.drop(to);
    await waitFor(() => expect(ids(fake).slice(0, 3)).toEqual(['back-squat', 'lying-leg-curl', 'leg-press-45']));
    expect(fake.state.library.workouts.get('w-legs-1')!.estimatedMinutes).toBe(before);
  });

  it('[RF-SAU-TREINO-012] C01 Arrastar: soltar fora da lista não muda a ordem', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const before = ids(fake);
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    const [first, second] = list.getAllByRole('listitem');
    fireEvent.dragStart(second!);
    fireEvent.dragOver(first!);
    await waitFor(() => expect(list.getAllByRole('listitem')[0]!.className).toBe('tp-drop'));
    fireEvent.dragEnd(second!);
    await waitFor(() => expect(list.getAllByRole('listitem')[0]).toBe(first));
    expect(ids(fake)).toEqual(before);
  });

  it('[RF-SAU-TREINO-012] C02 a leitura que começou antes da mudança e responde depois não traz a ordem antiga (DIV-2292)', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const update = fake.library.updateWorkout.bind(fake.library);
    const read = fake.library.getWorkout.bind(fake.library);
    let changes = 0;
    fake.library.updateWorkout = async (...args) => {
      const result = await update(...args);
      const saved = fake.state.library.workouts.get('w-legs-1')!;
      changes += 1;
      // The service stamps the workout at every change; the in-memory one has a fixed clock.
      fake.state.library.workouts.set('w-legs-1', { ...saved, updatedAt: new Date(Date.parse(saved.updatedAt) + changes * 1000).toISOString() });
      return result;
    };
    // The read that is on its way when the second change is made: it holds the order from before that change.
    const late: Array<() => void> = [];
    let hold = false;
    fake.library.getWorkout = async (id, options) => {
      const now = structuredClone(await read(id, options));
      if (id === 'w-legs-1' && hold) await new Promise<void>((resolve) => late.push(resolve));
      return now;
    };
    const names = () => within(screen.getByRole('list', { name: 'Exercícios do dia' })).getAllByRole('listitem').map((li) => li.querySelector('.tp-ex__name')?.textContent);
    fireEvent.click(await button('Ações de Leg press 45°'));
    fireEvent.click(await button('Mover para cima'));
    await waitFor(() => expect(changes).toBe(1));
    await new Promise((resolve) => setTimeout(resolve, 100));
    hold = true;
    // One of the reads that follow every command (`settle`).
    await waitFor(() => expect(late.length).toBeGreaterThan(0), { timeout: 4000 });
    hold = false;
    expect(names().slice(0, 2)).toEqual(['Leg press 45°', 'Agachamento livre']);
    fireEvent.click(await button('Ações de Leg press 45°'));
    fireEvent.click(await button('Mover para baixo'));
    await waitFor(() => expect(names().slice(0, 2)).toEqual(['Agachamento livre', 'Leg press 45°']));
    await waitFor(() => expect(changes).toBe(2));
    await new Promise((resolve) => setTimeout(resolve, 100));
    const seen = new Set<string>();
    const watch = new MutationObserver(() => seen.add(names().slice(0, 2).join()));
    watch.observe(document.body, { childList: true, subtree: true, characterData: true });
    for (const answer of late.splice(0)) answer();
    await new Promise((resolve) => setTimeout(resolve, 300));
    watch.disconnect();
    expect([...seen].filter((x) => x.startsWith('Leg press'))).toEqual([]);
    expect(names().slice(0, 2)).toEqual(['Agachamento livre', 'Leg press 45°']);
  });

  it('[RF-SAU-TREINO-012] C02 Reordenar sem arrastar (acessibilidade)', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações de Leg press 45°'));
    fireEvent.click(await button('Mover para cima'));
    await waitFor(() => expect(ids(fake).slice(0, 2)).toEqual(['leg-press-45', 'back-squat']));
  });

  // "Rosca direta" and "Tríceps corda" as a superset between two other exercises.
  const withSuperset = (route = '/workouts?workout=w-legs-1') =>
    renderWorkouts(route, {
      edit: (f) => {
        const line = (id: string, supersetGroup?: number) => ({ ...newWorkoutExercise(catalogExercises('pt-BR').find((e) => e.exerciseId === id)!, APP_TRAINING_DEFAULTS), ...(supersetGroup ? { supersetGroup } : {}) });
        const workouts = f.state.library.workouts;
        workouts.set('w-legs-1', { ...workouts.get('w-legs-1')!, exercises: [line('back-squat'), line('barbell-curl', 1), line('triceps-rope-pushdown', 1), line('leg-press-45')] });
      },
    });
  const supersetNames = async () => within(await screen.findByRole('list', { name: 'Superset' })).getAllByRole('button').map((b) => b.getAttribute('aria-label'));

  it('[RF-SAU-TREINO-012] C03 Superset se move junto (pelo menu de um dos exercícios)', async () => {
    const fake = await withSuperset();
    const inside = await supersetNames();
    expect(inside).toEqual(['Ações de Rosca direta', 'Ações de Tríceps corda']);
    // The second exercise of the pair: "up" takes the pair above the squat, not the exercise above its partner.
    fireEvent.click(await button(inside[1]!));
    fireEvent.click(await button('Mover para cima'));
    await waitFor(() => expect(ids(fake)).toEqual(['barbell-curl', 'triceps-rope-pushdown', 'back-squat', 'leg-press-45']));
    const [curl, rope] = fake.state.library.workouts.get('w-legs-1')!.exercises;
    expect(curl!.supersetGroup).toEqual(expect.any(Number));
    expect(rope!.supersetGroup).toBe(curl!.supersetGroup);
    expect(await supersetNames()).toEqual(inside);
  });

  it('[RF-SAU-TREINO-012] C03 Superset se move junto (arrastando o bloco)', async () => {
    const fake = await withSuperset();
    const block = (await screen.findByRole('list', { name: 'Superset' })).closest('li')!;
    const target = screen.getByRole('button', { name: 'Ações de Leg press 45°' }).closest('li')!;
    fireEvent.dragStart(block);
    fireEvent.dragOver(target);
    fireEvent.drop(target);
    await waitFor(() => expect(ids(fake)).toEqual(['back-squat', 'leg-press-45', 'barbell-curl', 'triceps-rope-pushdown']));
  });

  // In the form each exercise has its own row. The order changes under the pointer, which then sits over the other
  // exercise of the superset: the place where it will land must not move.
  it('[RF-SAU-TREINO-012] C03 Superset se move junto (arrastando na edição do treino)', async () => {
    await withSuperset('/workouts/w-legs-1/edit');
    const names = () => within(screen.getByRole('list', { name: 'Exercícios do dia' })).getAllByRole('listitem').map((li) => li.querySelector('.tp-ex__name')!.textContent);
    const row = async (name: string) => (await button(`Ações de ${name}`)).closest('li')!;
    const over = async (name: string) => void fireEvent.dragOver(await row(name));

    fireEvent.dragStart(await row('Leg press 45°'));
    await over('Tríceps corda');
    const above = ['Agachamento livre', 'Leg press 45°', 'Rosca direta', 'Tríceps corda'];
    expect(names()).toEqual(above);
    await over('Rosca direta');
    expect(names()).toEqual(above);
    fireEvent.drop(await row('Rosca direta'));
    expect(names()).toEqual(above);

    fireEvent.dragStart(await row('Rosca direta'));
    await over('Leg press 45°');
    const pairFirst = ['Agachamento livre', 'Rosca direta', 'Tríceps corda', 'Leg press 45°'];
    expect(names()).toEqual(pairFirst);
    await over('Tríceps corda');
    expect(names()).toEqual(pairFirst);
    fireEvent.drop(await row('Tríceps corda'));
    expect(names()).toEqual(pairFirst);
  });

  it('[RF-SAU-TREINO-012] C03 Superset se move junto (regra)', () => {
    const list = [{ id: 'a', supersetGroup: null }, { id: 'rosca', supersetGroup: 1 }, { id: 'triceps', supersetGroup: 1 }, { id: 'd', supersetGroup: null }];
    expect(moveExercise(list, 1, -1).map((e) => e.id)).toEqual(['rosca', 'triceps', 'a', 'd']);
    expect(moveExerciseBeside(list, 1, 3, 'after').map((e) => e.id)).toEqual(['a', 'd', 'rosca', 'triceps']);
    // It lands right after the one below, not at the end of the list.
    expect(moveExerciseBeside([...list, { id: 'e', supersetGroup: null }], 2, 3, 'after').map((e) => e.id)).toEqual(['a', 'd', 'rosca', 'triceps', 'e']);
    // An exercise never lands inside a superset.
    expect(moveExerciseBeside(list, 0, 1, 'after').map((e) => e.id)).toEqual(['rosca', 'triceps', 'a', 'd']);
  });
});
