// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { press, renderNew, tick, type } from './harness.tsx';

describe('RF-TAR-CHORE-004 Repetir a partir da conclusão', () => {
  it('[RF-TAR-CHORE-004] C01 some time after it is done', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Trocar o filtro da água');
    tick(/^Repetir/);
    press('Depois de feita');
    press('meses');
    press('Aumentar o intervalo');
    press('Aumentar o intervalo');
    expect(screen.getByText('Se for feita hoje, a próxima fica para 8 de mar. de 2027.')).toBeTruthy();
    // Neither the weekdays nor the end belong to this repetition.
    expect(screen.queryByRole('group', { name: 'Dias da semana' })).toBeNull();
    expect(screen.queryByLabelText(/^Termina em/)).toBeNull();
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ date: '2026-12-08', recurrence: { mode: 'afterCompletion', delay: { unit: 'month', interval: 3 } } })));
  });

  it('[RF-TAR-CHORE-004] C02 at once', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Encher a jarra de água');
    tick(/^Repetir/);
    press('Depois de feita');
    press('Logo em seguida');
    expect(screen.queryByRole('group', { name: 'A cada' })).toBeNull();
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ recurrence: { mode: 'afterCompletion', delay: null } })));
  });
});
