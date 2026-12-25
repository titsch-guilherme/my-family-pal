// @vitest-environment jsdom
// RF-SAU-TREINO-019 — Padrões de série do membro: what a new exercise of a workout starts with. Changing the defaults
// (Preferências and the dependent's profile) is in the family module, tests/rf-sau-treino-019.test.tsx.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MARINA, THEO, GUILHERME } from '../src/adapters/outbound/fake-household.ts';
import { target } from '../src/adapters/inbound/ui/library-format.ts';
import { catalogExercises } from '../src/domain/exercises.ts';
import { newWorkoutExercise } from '../src/domain/plan.ts';
import { APP_TRAINING_DEFAULTS, type TrainingDefaults } from '../src/domain/training-defaults.ts';
import type { FakeWorkouts } from '../src/di/local-adapters.local.ts';
import { button, renderWorkouts } from './harness.tsx';

// The root of Treinos forgets the workout another test left half made (the page keeps it for the way back from the library).
beforeEach(async () => {
  await renderWorkouts('/workouts');
  cleanup();
});
afterEach(cleanup);

const MINE: TrainingDefaults = { sets: 4, reps: 10, durationSeconds: 45, restSeconds: 120 };
const base = (id: string) => catalogExercises('pt-BR').find((e) => e.exerciseId === id)!;
const save = (memberId: string, defaults: TrainingDefaults) => (f: FakeWorkouts) => void f.state.library.trainingDefaults.set(memberId, defaults);
/** Picks the exercise in the library and adds it to the workout. */
async function add(search: string, name: string) {
  fireEvent.change(await screen.findByRole('searchbox'), { target: { value: search } });
  fireEvent.click(await screen.findByRole('checkbox', { name: `Escolher ${name}` }));
  fireEvent.click(await button(/^Adicionar 1/));
}
const lastOf = (f: FakeWorkouts, workoutId: string) => f.state.library.workouts.get(workoutId)!.exercises.at(-1)!;
/** "4 × 10" of the exercise in the list of the workout on screen. */
const targetOf = async (name: string) => {
  const row = await waitFor(() => screen.getAllByRole('listitem').find((li) => li.querySelector('.tp-ex__name')?.textContent === name) ?? Promise.reject(new Error(name)));
  return row.querySelector('.tp-ex__target')!.textContent!.replace(/\s/g, ' ');
};

describe('RF-SAU-TREINO-019 unitário', () => {
  it('[RF-SAU-TREINO-019] C01 Mudar os padrões: séries, repetições e descanso do membro no exercício novo', () => {
    const e = newWorkoutExercise(base('back-squat'), MINE);
    expect(e.sets).toEqual([{ reps: 10 }, { reps: 10 }, { reps: 10 }, { reps: 10 }]);
    expect(e.restSeconds).toBe(120);
    expect(target(e)).toBe('4 × 10');
  });

  it('[RF-SAU-TREINO-019] C02 Exercício por tempo usa o tempo por série', () => {
    const e = newWorkoutExercise(base('plank'), MINE);
    expect(e.sets).toEqual(Array.from({ length: 4 }, () => ({ durationSeconds: 45 })));
    expect(target(e).replace(/\s/g, ' ')).toBe('4 × 45 s');
  });

  it('[RF-SAU-TREINO-019] C08 Exercício com cronômetro entra com 1 × 20:00 e só o descanso dos padrões', () => {
    // Distance and duration, and by duration with the stopwatch mode of the catalog.
    for (const id of ['running', 'elliptical-trainer']) {
      const e = newWorkoutExercise(base(id), MINE);
      expect(e.sets).toEqual([{ durationSeconds: 1200 }]);
      expect(e.restSeconds).toBe(120);
      expect(target(e)).toBe('1 × 20:00');
    }
    // A family exercise by duration follows the mode the family chose; without one, it is a countdown.
    const { timerMode: _mode, ...plain } = base('plank');
    const family = { ...plain, exerciseId: 'x-1', origin: 'family' as const };
    expect(newWorkoutExercise({ ...family, timerMode: 'stopwatch' }, MINE).sets).toEqual([{ durationSeconds: 1200 }]);
    expect(newWorkoutExercise(family, MINE).sets).toHaveLength(4);
  });
});

describe('RF-SAU-TREINO-019 no app', () => {
  it('[RF-SAU-TREINO-019] C01 Mudar os padrões: o próximo exercício entra com 4 × 10 e 2:00, e os que já estavam não mudam', async () => {
    const fake = await renderWorkouts('/workouts/exercises?add=w-legs-1', { edit: save(GUILHERME, MINE) });
    const before = fake.state.library.workouts.get('w-legs-1')!.exercises;
    await add('remada curvada', 'Remada curvada com barra');
    await waitFor(() => expect(lastOf(fake, 'w-legs-1').exerciseId).toBe('barbell-bent-over-row'));
    expect(lastOf(fake, 'w-legs-1')).toMatchObject({ sets: Array.from({ length: 4 }, () => ({ reps: 10 })), restSeconds: 120 });
    expect(fake.state.library.workouts.get('w-legs-1')!.exercises.slice(0, -1)).toEqual(before);
    expect(await targetOf('Remada curvada com barra')).toBe('4 × 10');
  });

  it('[RF-SAU-TREINO-019] C01 Mudar os padrões: um treino novo também', async () => {
    await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20D', { edit: save(GUILHERME, MINE) });
    expect(await targetOf('Supino reto com barra')).toBe('4 × 10');
  });

  it('[RF-SAU-TREINO-019] C02 Exercício por tempo: Prancha entra com 4 × 45 s', async () => {
    await renderWorkouts('/workouts/new?ex=plank&name=Treino%20D', { edit: save(GUILHERME, MINE) });
    expect(await targetOf('Prancha')).toBe('4 × 45 s');
  });

  it('[RF-SAU-TREINO-019] C03 Sem preferência: 3 × 12, 3 × 60 s por tempo e descanso de 1:30', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press,plank&name=Treino%20D');
    expect(fake.state.library.trainingDefaults.size).toBe(0);
    expect(await targetOf('Supino reto com barra')).toBe('3 × 12');
    expect(await targetOf('Prancha')).toBe('3 × 60 s');
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect([...fake.state.library.workouts.values()].find((w) => w.name === 'Treino D')?.exercises.map((e) => e.restSeconds)).toEqual([90, 90]));
    expect(APP_TRAINING_DEFAULTS).toEqual({ sets: 3, reps: 12, durationSeconds: 60, restSeconds: 90 });
  });

  it('[RF-SAU-TREINO-019] C04 Padrões de quem monta para outro: o treino da Marina usa os da Marina', async () => {
    const both = (f: FakeWorkouts) => {
      save(GUILHERME, MINE)(f);
      save(MARINA, { sets: 5, reps: 8, durationSeconds: 30, restSeconds: 60 })(f);
    };
    await renderWorkouts(`/workouts/new?ex=barbell-bench-press&name=Dela&member=${MARINA}`, { edit: both });
    expect(await targetOf('Supino reto com barra')).toBe('5 × 8');
    cleanup();
    const fake = await renderWorkouts(`/workouts/exercises?add=w-marina-b&member=${MARINA}`, { edit: both });
    await add('prancha', 'Prancha');
    await waitFor(() => expect(lastOf(fake, 'w-marina-b')).toMatchObject({ exerciseId: 'plank', sets: Array.from({ length: 5 }, () => ({ durationSeconds: 30 })), restSeconds: 60 }));
  });

  it('[RF-SAU-TREINO-019] C05 Responsável define os do dependente: o treino do Theo entra com 2 séries', async () => {
    await renderWorkouts(`/workouts/new?ex=barbell-bench-press&name=Dele&member=${THEO}`, { edit: save(THEO, { ...APP_TRAINING_DEFAULTS, sets: 2 }) });
    expect(await targetOf('Supino reto com barra')).toBe('2 × 12');
  });

  it('[RF-SAU-TREINO-019] C08 Exercício com cronômetro: Corrida entra com 1 × 20:00', async () => {
    await renderWorkouts('/workouts/new?ex=running&name=Cardio', { edit: save(GUILHERME, MINE) });
    expect(await targetOf('Corrida')).toBe('1 × 20:00');
    fireEvent.click(await button('Ações de Corrida'));
    expect(within(await screen.findByRole('dialog')).getByText('1 × 20:00 · 2:00')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-019] C01 sem conseguir ler os padrões, nada entra com outro valor: a tela pede para tentar de novo', async () => {
    let fail = true;
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20D', {
      edit: (f) => {
        save(GUILHERME, MINE)(f);
        const read = f.library.getTrainingDefaults;
        (f.library as { getTrainingDefaults: typeof read }).getTrainingDefaults = async (...args) => {
          if (fail) throw new Error('offline');
          return read(...args);
        };
      },
    });
    const retry = await button('Tentar de novo');
    expect(fake.state.library.workouts.size).toBeGreaterThan(0);
    fail = false;
    fireEvent.click(retry);
    expect(await targetOf('Supino reto com barra')).toBe('4 × 10');
  });
});
