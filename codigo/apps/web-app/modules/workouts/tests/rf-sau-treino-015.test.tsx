// @vitest-environment jsdom
// RF-SAU-TREINO-015 — Descanso padrão e duração estimada.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { estimateMinutes, newWorkoutExercise, swapExercise } from '../src/domain/plan.ts';
import { APP_TRAINING_DEFAULTS } from '../src/domain/training-defaults.ts';
import type { LogType, TimerMode } from '../src/domain/workouts.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-015', () => {
  it('[RF-SAU-TREINO-015] C01 Descanso padrão', () => {
    const e = newWorkoutExercise({ exerciseId: 'back-squat', origin: 'base', name: 'Agachamento livre', primaryMuscles: ['quadriceps'], equipment: 'barbell', logType: 'weight_reps' }, APP_TRAINING_DEFAULTS);
    expect(e.restSeconds).toBe(90);
  });

  it('exercício por tempo entra com 3 séries de 60 s e, com cronômetro, com 1 × 20:00 (RN-SAU-TREINO-015)', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=plank,running&name=Cardio');
    expect(await screen.findByText(/3 × 60\s?s/)).toBeTruthy();
    expect(screen.getByText(/1 × 20:00/)).toBeTruthy();
    fireEvent.click(await button('Ações de Corrida'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Corrida · séries' }));
    const time = sheet.getByRole<HTMLInputElement>('textbox', { name: 'Tempo da série 1' });
    expect(time.value).toBe('20:00');
    fireEvent.change(time, { target: { value: '1:05:00' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    fireEvent.click(await button('Salvar'));
    await waitFor(() => expect([...fake.state.library.workouts.values()].find((w) => w.name === 'Cardio')?.exercises[1]!.sets).toEqual([{ durationSeconds: 3900 }]));
  });

  it('trocar por um exercício registrado de outro jeito dá a ele o alvo do modo', () => {
    const summary = (name: string, logType: LogType, timerMode?: TimerMode) => ({ exerciseId: name, origin: 'base' as const, name, primaryMuscles: [], equipment: 'other' as const, logType, ...(timerMode ? { timerMode } : {}) });
    const crunch = newWorkoutExercise(summary('Abdominal', 'reps'), APP_TRAINING_DEFAULTS);
    const plank = swapExercise(crunch, summary('Prancha', 'duration', 'countdown'));
    expect(plank).toMatchObject({ timerMode: 'countdown', sets: [{ durationSeconds: 60 }, { durationSeconds: 60 }, { durationSeconds: 60 }] });
    expect(swapExercise(crunch, summary('Corrida', 'distance_duration', 'stopwatch')).sets).toEqual([{ durationSeconds: 1200 }]);
    const back = swapExercise(plank, summary('Abdominal', 'reps'));
    expect(back.sets).toEqual([{ reps: 12 }, { reps: 12 }, { reps: 12 }]);
    expect(back).not.toHaveProperty('timerMode');
  });

  it('[RF-SAU-TREINO-015] C01 Descanso padrão (o exercício adicionado começa em 1:30 e o descanso alterado é salvo)', async () => {
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press&name=Treino%20D');
    const openSets = async () => {
      fireEvent.click(await button('Ações de Supino reto com barra'));
      fireEvent.click(await button(/Editar séries e descanso/));
      return within(await screen.findByRole('dialog', { name: 'Supino reto com barra · séries' }));
    };
    const sheet = await openSets();
    const rest = sheet.getByRole<HTMLInputElement>('textbox', { name: /Descanso entre séries/ });
    expect(rest.value).toBe('1:30');
    fireEvent.change(rest, { target: { value: '2:00' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    expect((await openSets()).getByRole<HTMLInputElement>('textbox', { name: /Descanso entre séries/ }).value).toBe('2:00');
    fireEvent.click(screen.getByRole('button', { name: 'Pronto' }));
    fireEvent.click(await button('Salvar'));
    await waitFor(() => {
      const saved = [...fake.state.library.workouts.values()].find((w) => w.name === 'Treino D');
      expect(saved?.exercises[0]!.restSeconds).toBe(120);
    });
  });

  it('[RF-SAU-TREINO-015] C02 Duração estimada', async () => {
    const fake = await renderWorkouts('/workouts');
    const legs = fake.state.library.workouts.get('w-legs-1')!;
    expect(legs.exercises).toHaveLength(7);
    expect(estimateMinutes(legs.exercises)).toBeGreaterThan(0);
    const days = within(await screen.findByRole('list', { name: 'Dias do plano de treino' }));
    expect(days.getByText('Pernas 1').closest('a')!.textContent).toContain('cerca de 1 h 02');
  });
});
