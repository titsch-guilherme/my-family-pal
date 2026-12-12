// @vitest-environment jsdom
// RF-SAU-TREINO-002 — Detalhe do treino.
import { cleanup, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { button, renderWorkouts } from './harness.tsx';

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
});
