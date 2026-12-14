// @vitest-environment jsdom
// RF-SAU-TREINO-003 — Criar treino.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { THEO } from '../src/adapters/outbound/fake-household.ts';
import { copyTargets } from '../src/domain/members.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const newWorkouts = (fake: Awaited<ReturnType<typeof renderWorkouts>>, name: string) => [...fake.state.library.workouts.values()].filter((w) => w.name === name);

describe('RF-SAU-TREINO-003', () => {
  it('[RF-SAU-TREINO-003] C01 Treino válido', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20A');
    expect(await screen.findByText('Supino reto com barra')).toBeTruthy();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(newWorkouts(fake, 'Treino A')).toHaveLength(1));
    const w = newWorkouts(fake, 'Treino A')[0]!;
    expect(w.memberId).toBe('m-guilherme');
    expect(w.exercises[0]).toMatchObject({ exerciseId: 'barbell-bench-press', restSeconds: 90 });
  });

  it('[RF-SAU-TREINO-003] C01 o treino salvo aparece na lista mesmo com a leitura atrasada', async () => {
    // E2E journey 05 against dev (2026-12-14): the list still said "Nenhum treino ainda" after the workout was saved.
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20Z');
    await screen.findByText('Supino reto com barra');
    const list = fake.library.listWorkouts.bind(fake.library);
    let stale = 1;
    // The first read after the command still lacks the new workout, like a projection that has not caught up.
    fake.library.listWorkouts = async (memberId, options) => {
      const all = await list(memberId, options);
      return newWorkouts(fake, 'Treino Z').length > 0 && stale-- > 0 ? all.filter((w) => w.name !== 'Treino Z') : all;
    };
    fireEvent.click(await button('Salvar'));
    expect((await screen.findAllByText('Treino Z', undefined, { timeout: 4000 })).length).toBeGreaterThan(0);
    expect(stale).toBeLessThanOrEqual(0);
  });

  it('[RF-SAU-TREINO-003] C01 série sem repetições nem duração é recusada, como no serviço', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20A');
    await screen.findByText('Supino reto com barra');
    const bench = { exerciseId: 'barbell-bench-press', sets: [{}, {}, {}], restSeconds: 90, supersetGroup: null };
    await expect(fake.library.createWorkout('m-guilherme', { name: 'Sem alvo', exercises: [bench] as never })).rejects.toThrow('set-target-required');
  });

  it('[RF-SAU-TREINO-003] C02 Exercício por duração', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=plank&name=Core');
    expect(await screen.findByText('Prancha')).toBeTruthy();
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect(newWorkouts(fake, 'Core')).toHaveLength(1));
    // A duration exercise is saved without repetitions; "Prancha, 3 séries, 45 segundos" is accepted.
    for (const s of newWorkouts(fake, 'Core')[0]!.exercises[0]!.sets) expect(s.reps).toBeUndefined();
    const plank = { exerciseId: 'plank', sets: [45, 45, 45].map((durationSeconds) => ({ durationSeconds })), restSeconds: 60, supersetGroup: null };
    const { workoutId } = await fake.library.createWorkout('m-guilherme', { name: 'Prancha 3 × 45 s', exercises: [plank] as never });
    expect(fake.state.library.workouts.get(workoutId)!.exercises[0]!.sets.map((s) => s.durationSeconds)).toEqual([45, 45, 45]);
  });

  it('[RF-SAU-TREINO-003] C03 Treino sem exercícios', async () => {
    const fake = await renderWorkouts('/workouts/new?name=Vazio');
    fireEvent.click(await button('Salvar'));
    expect(await screen.findByText('Escolha ao menos um exercício.')).toBeTruthy();
    expect(newWorkouts(fake, 'Vazio')).toHaveLength(0);
  });

  it('[RF-SAU-TREINO-003] C04 Dependente com conta vinculada', async () => {
    const fake = await renderWorkouts('/workouts', { edit: (f) => { f.state.household.viewerMemberId = THEO; } });
    expect(await screen.findByText('Corpo todo')).toBeTruthy();
    // Theo only sees his own profile: no member chips for the others, and new workouts are his.
    expect(screen.queryByRole('link', { name: /Marina/ })).toBeNull();
    const household = await fake.household.getHousehold();
    expect(copyTargets(household, THEO).map((m) => m.memberId)).toEqual([THEO]);
  });
});
