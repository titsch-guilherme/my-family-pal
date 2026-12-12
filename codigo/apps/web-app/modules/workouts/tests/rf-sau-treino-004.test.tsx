// @vitest-environment jsdom
// RF-SAU-TREINO-004 — Editar treino (atualizar carga).
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

afterEach(cleanup);

describe('RF-SAU-TREINO-004', () => {
  it('[RF-SAU-TREINO-004] C01 Atualizar carga', async () => {
    const fake = await renderWorkouts('/workouts?workout=w-legs-1');
    const before = JSON.stringify(fake.state.library.sessions);
    fireEvent.click(await button('Ações de Leg press 45°'));
    fireEvent.click(await button(/Editar séries e descanso/));
    const sheet = within(await screen.findByRole('dialog', { name: 'Leg press 45° · séries' }));
    for (const i of [1, 2, 3]) fireEvent.change(sheet.getByRole('textbox', { name: `Carga da série ${i}` }), { target: { value: '152,5' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Pronto' }));
    await waitFor(() => expect(fake.state.library.workouts.get('w-legs-1')!.exercises[1]!.sets.map((s) => s.loadKg)).toEqual([152.5, 152.5, 152.5]));
    expect(await screen.findByText('3 × 12 · 152,5 kg')).toBeTruthy();
    expect(JSON.stringify(fake.state.library.sessions)).toBe(before);
  });
});
