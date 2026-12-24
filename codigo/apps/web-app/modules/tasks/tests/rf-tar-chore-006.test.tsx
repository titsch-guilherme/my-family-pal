// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { group, mark, press, renderNew, titles, type } from './harness.tsx';

describe('RF-TAR-CHORE-006 Dar a tarefa a mais de um membro', () => {
  it('[RF-TAR-CHORE-006] C01 one for each', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Guardar a roupa');
    press('Você');
    press('Theo');
    expect(screen.queryByRole('button', { name: 'Revezar' })).toBeNull();
    press('Lia');
    expect(screen.getByText('Theo e Lia têm cada um a sua. Marcar uma não marca a outra.')).toBeTruthy();
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ assignment: { kind: 'members', memberIds: ['theo', 'lia'] } })));
    const theo = await group('Theo');
    await waitFor(() => expect(titles(theo)).toContain('Guardar a roupa'));
    mark(theo, 'Guardar a roupa');
    await waitFor(() => expect(screen.getAllByRole('checkbox', { name: 'Marcar Guardar a roupa como feita' })).toHaveLength(1));
  });
});
