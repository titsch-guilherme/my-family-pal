// @vitest-environment jsdom
// RF-SAU-TREINO-011 — Séries com alvos diferentes.
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-011', () => {
  it('[RF-SAU-TREINO-011] C01 Séries diferentes', async () => {
    await renderWorkouts('/workouts?workout=w-pull-1');
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    expect(list.getByText('Remada curvada com barra').closest('li')!.textContent).toContain('4 × 13, 9, 11, 11 · 40 kg');
  });

  it('[RF-SAU-TREINO-011] C02 Séries iguais', async () => {
    await renderWorkouts('/workouts?workout=w-legs-1');
    const list = within(await screen.findByRole('list', { name: 'Exercícios do dia' }));
    expect(list.getByText('Cadeira extensora').closest('li')!.textContent).toContain('3 × 12 · 45 kg');
  });

  it('[RF-SAU-TREINO-011] C03 Ajuste em lote', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    fireEvent.click(await button('Ações de Agachamento livre'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Agachamento livre · séries' }));
    fireEvent.change(sheet.getByRole('textbox', { name: 'Carga da série 1' }), { target: { value: '70' } });
    fireEvent.click(sheet.getByRole('checkbox', { name: /Aplicar às séries seguintes/ }));
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[0]!.sets.map((s) => s.loadKg)).toEqual([70, 70, 70, 70]));
  });
});
