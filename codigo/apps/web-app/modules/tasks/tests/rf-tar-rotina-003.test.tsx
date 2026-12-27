// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dialog, group, mark, press, renderNew, renderTasks, titles, type } from './harness.tsx';

describe('RF-TAR-ROTINA-003 A mesma rotina para vários membros', () => {
  it('[RF-TAR-ROTINA-003] C01 each one marks their own', async () => {
    const { calls } = await renderNew('routine');
    type('Título', 'Beber água');
    press('Você');
    press('Marina');
    press('Lia');
    press('Noite');
    expect(screen.getByText('Cada um marca a sua, uma vez de manhã e outra à noite.')).toBeTruthy();
    press('Noite');
    press('Salvar');
    await waitFor(() => expect(calls.createRoutine).toHaveBeenCalledWith(expect.objectContaining({ memberIds: ['guilherme', 'marina', 'lia'] })));
    const marina = await group('Marina');
    await waitFor(() => expect(titles(marina)).toContain('Beber água'));
    mark(marina, 'Beber água');
    await waitFor(() => expect(screen.getAllByRole('checkbox', { name: 'Marcar Beber água como feita' })).toHaveLength(2));
  });

  it('[RF-TAR-ROTINA-003] C02 taking a member out goes for this one and the next ones', async () => {
    const { calls } = await renderTasks('/tasks/s-dentes/edit?task=s-dentes:2026-12-08:theo:evening');
    await screen.findByLabelText(/^Título/);
    press('Lia');
    press('Salvar');
    await dialog('Mudar qual delas?');
    press('Esta e as próximas');
    // Who has it is exactly what changed: it does not ask for whom.
    await waitFor(() => expect(calls.updateTask).toHaveBeenCalledOnce());
    expect(calls.updateTask).toHaveBeenCalledWith({
      familyId: 'familia-guilherme',
      seriesId: 's-dentes',
      occurrenceKey: 's-dentes:2026-12-08:theo:evening',
      scope: 'thisAndFollowing',
      changes: { assignment: { kind: 'members', memberIds: ['theo'] } },
      today: '2026-12-08',
      expectedVersion: 1,
    });
  });
});
