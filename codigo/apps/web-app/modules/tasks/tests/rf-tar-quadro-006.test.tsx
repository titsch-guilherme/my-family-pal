// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { count, group, openTask, option, options, renderTasks } from './harness.tsx';

describe('RF-TAR-QUADRO-006 Pular uma vez', () => {
  it('[RF-TAR-QUADRO-006] C01 skipping takes it out of the count of the day and says when it comes back', async () => {
    const { calls } = await renderTasks();
    const guilherme = await group('Guilherme');
    const sheet = await openTask(guilherme, 'Levar o lixo');
    expect(await within(sheet).findByText(/^Tarefa doméstica · Guilherme · toda terça e sexta-feira às 18h30$/)).toBeTruthy();
    expect(await within(sheet).findByText('Volta na sexta-feira, 11 de dez.')).toBeTruthy();
    fireEvent.click(option(sheet, 'Pular desta vez'));
    await waitFor(() => expect(count(guilherme)).toBe('1 de 5'));
    expect(calls.skip).toHaveBeenCalledExactlyOnceWith({ familyId: 'familia-guilherme', occurrenceKey: 's-lixo:2026-12-08:guilherme', today: '2026-12-08' });
    expect(within(guilherme).getByText('Pulada')).toBeTruthy();
    expect(await screen.findByText('“Levar o lixo” foi pulada desta vez.')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('[RF-TAR-QUADRO-006] C02 undoing the skip, from the message or from the options', async () => {
    const { calls } = await renderTasks();
    const guilherme = await group('Guilherme');
    fireEvent.click(option(await openTask(guilherme, 'Levar o lixo'), 'Pular desta vez'));
    fireEvent.click(await screen.findByRole('button', { name: 'Desfazer pulo' }));
    await waitFor(() => expect(count(guilherme)).toBe('1 de 6'));
    await waitFor(() => expect(calls.unskip).toHaveBeenCalledOnce());

    fireEvent.click(option(await openTask(guilherme, 'Levar o lixo'), 'Pular desta vez'));
    await waitFor(() => expect(count(guilherme)).toBe('1 de 5'));
    const sheet = await openTask(guilherme, 'Levar o lixo');
    expect(options(sheet)).toEqual(['Desfazer pulo', 'Editar', 'Guardar na caixa de tarefas', 'Excluir']);
    fireEvent.click(option(sheet, 'Desfazer pulo'));
    await waitFor(() => expect(count(guilherme)).toBe('1 de 6'));
  });

  it('[RF-TAR-QUADRO-006] C03 a task that does not repeat has no "Pular desta vez"', async () => {
    await renderTasks();
    const sheet = await openTask(await group('Guilherme'), 'Levar o carro à revisão');
    expect(within(sheet).getByText('Tarefa doméstica · Guilherme · pendente desde seg., 7 de dez.')).toBeTruthy();
    expect(options(sheet)).toEqual(['Marcar como feita', 'Mudar a data', 'Passar para outra pessoa', 'Abrir cronômetro', 'Editar', 'Guardar na caixa de tarefas', 'Excluir']);
    expect(within(sheet).getByText('Conta no dia de hoje')).toBeTruthy();
  });

  it('[RF-TAR-QUADRO-006] a done task says who did it and who marked it', async () => {
    await renderTasks();
    const sheet = await openTask(await group('Guilherme'), 'Café');
    expect(within(sheet).getByText(/^Feita por Guilherme/).textContent).toMatch(/^Feita por GuilhermeMarcada por Marina, hoje às 7h12$/);
    expect(await within(sheet).findByText('Rotina · Guilherme · todo dia, de manhã')).toBeTruthy();
    expect(options(sheet)).toEqual(['Desmarcar', 'Histórico', 'Editar', 'Excluir']);
  });
});
