// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TaskRefusedError } from '../src/domain/tasks-gateway.ts';
import { dialog, group, openTask, option, press, renderTasks, setOnline, titles, type HarnessOptions } from './harness.tsx';

const ask = async (title: string, options?: HarnessOptions) => {
  const harness = await renderTasks('/tasks', options);
  fireEvent.click(option(await openTask(await group('Guilherme'), title), 'Excluir'));
  return { ...harness, box: await dialog(`Excluir “${title}”?`) };
};
const buttons = (box: HTMLElement) => within(box).getAllByRole('button').map((b) => b.textContent);
const key = 's-treinar:2026-12-08:guilherme:morning';

describe('RF-TAR-QUADRO-008 Excluir uma tarefa', () => {
  it('[RF-TAR-QUADRO-008] C01 this one and the next ones: the days that passed stay', async () => {
    const { calls, box } = await ask('Treinar');
    await within(box).findByText(/todo dia/);
    expect(buttons(box)).toEqual(['Só esta, de hoje', 'Esta e as próximas', 'Excluir tudo', 'Cancelar']);
    press('Esta e as próximas');
    await waitFor(async () => expect(titles(await group('Guilherme'))).not.toContain('Treinar'));
    expect(calls.deleteTask).toHaveBeenCalledExactlyOnceWith({ familyId: 'familia-guilherme', seriesId: 's-treinar', occurrenceKey: key, scope: 'thisAndFollowing', today: '2026-12-08' });
    expect(await screen.findByText('“Treinar” não aparece mais a partir de hoje.')).toBeTruthy();
    press('Anterior');
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain('Treinar'));
  });

  it('[RF-TAR-QUADRO-008] C02 everything asks once more, and the history goes too', async () => {
    const { calls } = await ask('Treinar');
    press('Excluir tudo');
    await dialog(/^Excluir tudo de/);
    expect(calls.deleteTask).not.toHaveBeenCalled();
    press('Excluir tudo');
    await waitFor(() => expect(calls.deleteTask).toHaveBeenCalledWith(expect.objectContaining({ scope: 'all' })));
    await waitFor(async () => expect(titles(await group('Guilherme'))).not.toContain('Treinar'));
    press('Anterior');
    await screen.findByText('Ontem');
    await waitFor(async () => expect(titles(await group('Guilherme'))).not.toContain('Treinar'));
  });

  it('[RF-TAR-QUADRO-008] C03 giving up changes nothing', async () => {
    const { calls } = await ask('Treinar');
    press('Excluir tudo');
    press('Cancelar');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(titles(await group('Guilherme'))).toContain('Treinar');
    expect(calls.deleteTask).not.toHaveBeenCalled();
  });

  it('[RF-TAR-QUADRO-008] a task that does not repeat has one confirmation', async () => {
    const { calls, box } = await ask('Levar o carro à revisão');
    expect(buttons(box)).toEqual(['Cancelar', 'Excluir']);
    press('Excluir');
    await waitFor(() => expect(calls.deleteTask).toHaveBeenCalledWith(expect.objectContaining({ seriesId: 's-carro', scope: 'all' })));
  });

  it('one marked meanwhile says so, closes the question and reads the board again', async () => {
    const { calls } = await ask('Treinar', { gateway: { deleteTask: async () => Promise.reject(new TaskRefusedError('marked')) } });
    const reads = calls.getBoard.mock.calls.length;
    press('Só esta, de hoje');
    await screen.findByText('Esta tarefa já foi marcada. Nada foi salvo.');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await waitFor(() => expect(calls.getBoard.mock.calls.length).toBeGreaterThan(reads));
  });

  it('too many changes of only one time: says what to do, and the question stays for the other answers', async () => {
    await ask('Treinar', { gateway: { deleteTask: async () => Promise.reject(new TaskRefusedError('tooManyChanges')) } });
    press('Só esta, de hoje');
    await screen.findByText('Muitas mudanças de uma vez só nesta tarefa. Mude esta e as próximas.');
    expect(screen.getByRole('alertdialog')).toBeTruthy();
  });

  it('somebody deleted it first, or there is no connection', async () => {
    const { calls } = await ask('Treinar', { gateway: { deleteTask: async () => Promise.reject(new TaskRefusedError('gone')) } });
    act(() => setOnline(false));
    press('Só esta, de hoje');
    expect(calls.deleteTask).not.toHaveBeenCalled();
    act(() => setOnline(true));
    press('Só esta, de hoje');
    expect(await screen.findByText('Esta tarefa não existe mais.')).toBeTruthy();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });
});
