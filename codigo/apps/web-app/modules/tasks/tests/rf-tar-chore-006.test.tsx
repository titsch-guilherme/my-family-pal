// @vitest-environment jsdom
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Occurrence } from '../src/domain/board.ts';
import { chore, group, headings, item, mark, press, renderNew, renderTasks, stateWith, titles, type } from './harness.tsx';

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

  it('[RF-TAR-CHORE-006] C02 on the next day only the one not done is pending', async () => {
    const room = (memberId: string, over: Partial<Occurrence>) => chore('s-roupa', 'Guardar a roupa', memberId, '2026-12-07', { recurring: false, ...over });
    // Theo did his on Monday; Lia did not.
    await renderTasks('/tasks', { state: stateWith({ '2026-12-07': [room('theo', { state: 'done' }), room('lia', {})], '2026-12-08': [room('lia', { state: 'pending' })] }) });
    const lia = await group('Lia');
    expect(headings(lia)[0]).toBe('Pendentes');
    expect(within(item(lia, 'Guardar a roupa')).getByText('Desde seg., 7 de dez.')).toBeTruthy();
    expect(titles(await group('Theo'))).not.toContain('Guardar a roupa');
  });
});
