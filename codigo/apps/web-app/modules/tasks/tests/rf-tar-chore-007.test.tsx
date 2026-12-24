// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { press, renderNew, type } from './harness.tsx';

const order = () => [...document.querySelectorAll('.tk-block .mfp-list-item')].map((e) => e.querySelector('.mfp-list-item__title')?.textContent + ' ' + e.querySelector('.mfp-list-item__meta')?.textContent);

describe('RF-TAR-CHORE-007 Revezar entre membros', () => {
  it('[RF-TAR-CHORE-007] C01 one turn each, in the chosen order', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Lavar a louça do jantar');
    press('Marina');
    press('Revezar');
    // Turns only exist in a task that repeats.
    expect((screen.getByRole('checkbox', { name: /^Repetir/ }) as HTMLInputElement).checked).toBe(true);
    press('dias');
    expect(order()).toEqual(['1. Guilherme Terça-feira, 8 de dez.', '2. Marina Quarta-feira, 9 de dez.']);
    expect(screen.getByText('A vez passa todo dia, mesmo quando alguém não faz.')).toBeTruthy();
    press('Mover Marina para cima');
    expect(order()).toEqual(['1. Marina Terça-feira, 8 de dez.', '2. Guilherme Quarta-feira, 9 de dez.']);
    expect(screen.queryByRole('button', { name: 'Mover Marina para cima' })).toBeNull();
    press('Salvar');
    await waitFor(() =>
      expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ assignment: { kind: 'rotation', memberIds: ['marina', 'guilherme'] }, recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 } })),
    );
  });
});
