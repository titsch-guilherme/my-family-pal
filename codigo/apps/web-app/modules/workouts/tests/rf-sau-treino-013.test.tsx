// @vitest-environment jsdom
// RF-SAU-TREINO-013 — Superset.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { supersetRestSeconds } from '../src/domain/plan.ts';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);
const legs = (f: Awaited<ReturnType<typeof renderWorkouts>>) => f.state.library.workouts.get('w-legs-1')!.exercises;

describe('RF-SAU-TREINO-013', () => {
  it('[RF-SAU-TREINO-013] C01 Criar superset', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações de Cadeira extensora'));
    fireEvent.click(await button(/Fazer superset com/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Fazer superset com…' }));
    fireEvent.click(sheet.getByRole('button', { name: /Mesa flexora/ }));
    await waitFor(() => {
      const [ext, curl] = [legs(fake)[2]!, legs(fake)[3]!];
      expect(ext.supersetGroup).not.toBeNull();
      expect(ext.supersetGroup).toBe(curl.supersetGroup);
    });
    expect((await screen.findAllByRole('list', { name: 'Superset' })).length).toBe(2);
  });

  it('[RF-SAU-TREINO-013] C01 o superset feito num treino novo é salvo com ele', async () => {
    // E2E journey 05 against dev (2026-12-14): the workout was created without the superset made in the form.
    const fake = await renderWorkouts('/workouts/new?ex=barbell-bench-press,barbell-bent-over-row&name=Treino%20S');
    fireEvent.click(await button('Ações de Supino reto com barra'));
    fireEvent.click(await button(/Fazer superset com/));
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Fazer superset com…' })).getByRole('button', { name: /Remada curvada/ }));
    fireEvent.click(await button('Salvar'));
    await waitFor(() => {
      const saved = [...fake.state.library.workouts.values()].find((w) => w.name === 'Treino S');
      expect(typeof saved?.exercises[0]!.supersetGroup).toBe('number');
      expect(saved?.exercises[0]!.supersetGroup).toBe(saved?.exercises[1]!.supersetGroup);
    });
  });

  it('[RF-SAU-TREINO-013] C02 Desfazer superset', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const order = legs(fake).map((e) => e.exerciseId);
    fireEvent.click(await button('Desfazer superset'));
    await waitFor(() => expect(legs(fake).every((e) => e.supersetGroup == null)).toBe(true));
    expect(legs(fake).map((e) => e.exerciseId)).toEqual(order);
  });

  it('[RF-SAU-TREINO-013] C03 Descanso do superset', async () => {
    expect(supersetRestSeconds([{ restSeconds: 60 }, { restSeconds: 90 }])).toBe(150);
    await renderWorkouts('/workouts?workout=w-legs-1');
    expect(await screen.findByText(/^Superset · descanso no fim: /)).toBeTruthy();
  });
});
