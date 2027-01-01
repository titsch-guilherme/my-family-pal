// @vitest-environment jsdom
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { count, group, mark, openTask, options, renderTasks, setViewport } from './harness.tsx';

describe('RF-TAR-QUADRO-009 O quadro do dependente com conta', () => {
  it('[RF-TAR-QUADRO-009] C01 sees the own group and the open tasks, and marks the own ones', async () => {
    setViewport(390);
    await renderTasks('/tasks', { which: 'dependent' });
    const theo = await group('Theo');
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual(['Tarefas livres', 'Tarefas de Theo']);
    // One group: nobody to choose.
    expect(screen.queryByRole('group', { name: 'De quem são as tarefas' })).toBeNull();
    mark(theo, 'Arrumar o quarto');
    await waitFor(() => expect(count(theo)).toBe('2 de 4'));
  });

  it('[RF-TAR-QUADRO-009] C02 an open task they mark counts for them, without changing who did it', async () => {
    const { calls } = await renderTasks('/tasks', { which: 'dependent' });
    const free = await screen.findByRole('region', { name: 'Tarefas livres' });
    mark(free, 'Regar as plantas');
    expect(await within(free).findByText('Feita por Theo')).toBeTruthy();
    expect(await screen.findByText('Feita por Theo.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Trocar' })).toBeNull();
    expect(calls.complete.mock.calls[0]![0]).not.toHaveProperty('completedBy');
  });

  it('[RF-TAR-QUADRO-009] C03 the options have neither edit, nor skip, nor delete', async () => {
    await renderTasks('/tasks', { which: 'dependent' });
    const own = await openTask(await group('Theo'), 'Arrumar o quarto');
    expect(options(own)).toEqual(['Marcar como feita', 'Abrir cronômetro']);
    within(own).getByRole('button', { name: 'Fechar' }).click();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const free = await openTask(await screen.findByRole('region', { name: 'Tarefas livres' }), 'Regar as plantas');
    expect(options(free)).toEqual(['Marcar como feita', 'Pegar para mim', 'Abrir cronômetro']);
    expect(within(free).getByText('Você ganha 3 estrelas')).toBeTruthy();
    expect(within(free).getByText(/^Tarefa livre · /)).toBeTruthy();
  });
});
