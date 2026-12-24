// @vitest-environment jsdom
// RF-SAU-TREINO-015 — Descanso padrão e duração estimada.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { estimateMinutes, newWorkoutExercise } from '../src/domain/plan.ts';
import { APP_TRAINING_DEFAULTS } from '../src/domain/training-defaults.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-015', () => {
  it('[RF-SAU-TREINO-015] C01 Descanso padrão', () => {
    const e = newWorkoutExercise({ exerciseId: 'back-squat', origin: 'base', name: 'Agachamento livre', primaryMuscles: ['quadriceps'], equipment: 'barbell', logType: 'weight_reps' }, APP_TRAINING_DEFAULTS);
    expect(e.restSeconds).toBe(90);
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
