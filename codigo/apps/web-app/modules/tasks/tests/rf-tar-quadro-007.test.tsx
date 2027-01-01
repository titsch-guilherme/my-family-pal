// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createFakeTasksGateway, createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import type { TaskUpdate } from '../src/domain/task.ts';
import { TaskRefusedError } from '../src/domain/tasks-gateway.ts';
import { dialog, group, openTask, option, options, pickDate, press, renderTasks, titles, type, type Harness, type HarnessOptions } from './harness.tsx';

const LIXO = '/tasks/s-lixo/edit?task=s-lixo:2026-12-08:guilherme';
const edit = async (path = LIXO, harnessOptions?: HarnessOptions) => {
  const harness = await renderTasks(path, harnessOptions);
  await screen.findByLabelText(/^Título/);
  return harness;
};
const sent = async ({ calls }: Harness, times = 1): Promise<TaskUpdate> => {
  await waitFor(() => expect(calls.updateTask).toHaveBeenCalledTimes(times));
  return calls.updateTask.mock.calls[times - 1]?.[0] as TaskUpdate;
};

describe('RF-TAR-QUADRO-007 Editar uma tarefa', () => {
  it('[RF-TAR-QUADRO-007] C01 only this one, from the options of the board', async () => {
    const harness = await renderTasks();
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Levar o lixo'), 'Editar'));
    await waitFor(() => expect((screen.getByLabelText(/^Título/) as HTMLInputElement).value).toBe('Levar o lixo'));
    pickDate('Data', '2026-12-09');
    press('Salvar');
    const ask = await dialog('Mudar qual delas?');
    expect(ask.textContent).toContain('“Levar o lixo” se repete toda terça e sexta-feira.');
    press('Só esta, de hoje');
    const { scope, changes } = await sent(harness);
    // The hour goes along with the date in the service.
    expect({ scope, changes }).toEqual({ scope: 'this', changes: { date: '2026-12-09' } });
    await waitFor(() => expect(harness.location()).toBe('/tasks'));
  });

  it('[RF-TAR-QUADRO-007] C02 a new repetition only goes from this one on', async () => {
    const harness = await edit();
    press('Terça-feira');
    press('Sexta-feira');
    press('Quinta-feira');
    press('Salvar');
    await dialog('Mudar a repetição?');
    press('Mudar');
    const { scope, changes } = await sent(harness);
    expect(scope).toBe('thisAndFollowing');
    expect(changes).toEqual({ recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TH'], timeZone: expect.any(String) } });
  });

  it('[RF-TAR-QUADRO-007] C03 a routine of two asks whether it goes for one or for both', async () => {
    const state = createFakeTasksState();
    await createFakeTasksGateway(state).createRoutine({ familyId: 'f', title: 'Beber água', memberIds: ['guilherme', 'marina'], dayParts: ['morning'], startDate: '2026-12-08', recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 } } as never);
    const harness = await renderTasks('/tasks', { state });
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Beber água'), 'Editar'));
    await screen.findByLabelText(/^Título/);
    press('Noite');
    press('Manhã');
    press('Salvar');
    await dialog('Mudar qual delas?');
    press('Esta e as próximas');
    const ask = await dialog('Mudar para quem?');
    expect(ask.textContent).toContain('A rotina “Beber água” é sua e de Marina.');
    expect(within(ask).getAllByRole('button').map((b) => b.textContent)).toEqual(['Só para mim', 'Para nós dois', 'Cancelar']);
    press('Só para mim');
    expect(await sent(harness)).toMatchObject({ scope: 'thisAndFollowing', memberScope: 'one', changes: { dayParts: ['evening'] } });
  });

  it('[RF-TAR-QUADRO-007] C03 a routine of other people names whose it is', async () => {
    const harness = await edit('/tasks/s-dentes/edit?task=s-dentes:2026-12-08:theo:evening');
    type('Título', 'Escovar bem os dentes');
    press('Salvar');
    await dialog('Mudar qual delas?');
    press('Só esta, de hoje');
    const ask = await dialog('Mudar para quem?');
    expect(ask.textContent).toContain('Theo e Lia');
    press('Só para Theo');
    expect(await sent(harness)).toMatchObject({ scope: 'this', memberScope: 'one', changes: { title: 'Escovar bem os dentes' } });
  });

  it('[RF-TAR-QUADRO-007] C04 a task deleted meanwhile is not created again', async () => {
    const { location, calls } = await edit(LIXO, { gateway: { updateTask: async () => Promise.reject(new TaskRefusedError('gone')) } });
    type('Título', 'Levar o lixo seco');
    press('Salvar');
    press('Só esta, de hoje');
    const ask = await dialog('Esta tarefa não existe mais');
    expect(ask.textContent).toContain('Levar o lixo');
    press('Voltar para Tarefas');
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.createChore).not.toHaveBeenCalled();
  });

  it('[RF-TAR-QUADRO-007] C05 one marked meanwhile says so, and nothing is saved', async () => {
    const { location, calls } = await edit(LIXO, { gateway: { updateTask: async () => Promise.reject(new TaskRefusedError('marked')) } });
    type('Título', 'Levar o lixo seco');
    press('Salvar');
    press('Só esta, de hoje');
    await screen.findByText('Esta tarefa já foi marcada. Nada foi salvo.');
    expect(calls.updateTask).toHaveBeenCalledOnce();
    expect(location()).toContain('/edit');
  });

  it('[RF-TAR-QUADRO-007] too many changes of only one time ask for this and the next ones', async () => {
    await edit(LIXO, { gateway: { updateTask: async () => Promise.reject(new TaskRefusedError('tooManyChanges')) } });
    type('Título', 'Levar o lixo seco');
    press('Salvar');
    press('Só esta, de hoje');
    await screen.findByText('Muitas mudanças de uma vez só nesta tarefa. Mude esta e as próximas.');
  });

  it('[RF-TAR-QUADRO-007] somebody changed it meanwhile: keep mine sends it over the new version', async () => {
    const state = createFakeTasksState();
    const harness = await edit(LIXO, { state });
    state.versions.set('s-lixo', 4);
    type('Título', 'Levar o lixo seco');
    press('Salvar');
    press('Esta e as próximas');
    await dialog('Marina mudou esta tarefa');
    press('Salvar a minha');
    expect(await sent(harness, 2)).toMatchObject({ expectedVersion: 4, scope: 'thisAndFollowing', changes: { title: 'Levar o lixo seco' } });
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain('Levar o lixo seco'));
  });

  it('[RF-TAR-QUADRO-007] or see the other version, which takes the place of what was filled in', async () => {
    const state = createFakeTasksState();
    const harness = await edit(LIXO, { state });
    state.versions.set('s-lixo', 4);
    type('Título', 'Levar o lixo seco');
    press('Salvar');
    press('Esta e as próximas');
    await dialog('Marina mudou esta tarefa');
    press('Ver a versão de Marina');
    expect((screen.getByLabelText(/^Título/) as HTMLInputElement).value).toBe('Levar o lixo');
    type('Título', 'Lixo');
    press('Salvar');
    press('Esta e as próximas');
    expect((await sent(harness, 2)).expectedVersion).toBe(4);
  });

  it('a task that does not repeat is saved without asking, and saving nothing sends nothing', async () => {
    const path = '/tasks/s-porta/edit?task=s-porta:no-date:guilherme';
    const harness = await edit(path);
    type('Título', 'Consertar o portão');
    press('Salvar');
    expect(await sent(harness)).toMatchObject({ scope: 'thisAndFollowing', changes: { title: 'Consertar o portão' } });
  });

  it('the day turns with the form open: what was filled in stays', async () => {
    let at = new Date(2026, 11, 8, 23, 59);
    const { calls } = await edit(LIXO, { now: () => at });
    type('Título', 'Levar o lixo seco');
    at = new Date(2026, 11, 9, 0, 1);
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect((screen.getByLabelText(/^Título/) as HTMLInputElement).value).toBe('Levar o lixo seco');
    press('Salvar');
    press('Esta e as próximas');
    await waitFor(() => expect(calls.updateTask.mock.calls[0]?.[0]).toMatchObject({ today: '2026-12-09', changes: { title: 'Levar o lixo seco' } }));
    expect(calls.getTask).toHaveBeenCalledTimes(1);
  });

  it('nothing changed: it only goes back', async () => {
    const { calls, location } = await edit(`${LIXO}&date=2026-12-09`);
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks?date=2026-12-09'));
    expect(calls.updateTask).not.toHaveBeenCalled();
  });

  it('what the service refuses is said over the form, which stays', async () => {
    const updateTask = vi.fn().mockRejectedValueOnce(new TaskRefusedError('dateOutsideCycle')).mockRejectedValueOnce(new Error('500'));
    await edit(LIXO, { gateway: { updateTask } });
    pickDate('Data', '2026-12-20');
    press('Salvar');
    press('Só esta, de hoje');
    expect(await screen.findByText('Escolha um dia entre a vez anterior e a próxima.')).toBeTruthy();
    press('Salvar');
    press('Só esta, de hoje');
    await waitFor(() => expect(screen.queryByText('Escolha um dia entre a vez anterior e a próxima.')).toBeNull());
    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('a task that is gone before it opens says so', async () => {
    await renderTasks('/tasks/s-nada/edit?task=s-nada:2026-12-08:guilherme');
    await screen.findByText('Esta tarefa não existe mais.');
    press('Voltar para Tarefas');
    await group('Guilherme');
  });

  it('[RF-TAR-QUADRO-007] "Passar para outra pessoa" gives the task to somebody else only this time', async () => {
    const { calls } = await renderTasks();
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Levar o lixo'), 'Passar para outra pessoa'));
    const sheet = await screen.findByRole('dialog', { name: 'Passar para outra pessoa' });
    expect(options(sheet)).toEqual(['Marina', 'Theo', 'Lia']);
    await waitFor(() => expect(option(sheet, 'Marina').hasAttribute('disabled')).toBe(false));
    fireEvent.click(option(sheet, 'Marina'));
    await waitFor(async () => expect(titles(await group('Marina'))).toContain('Levar o lixo'));
    expect(titles(await group('Guilherme'))).not.toContain('Levar o lixo');
    expect(calls.updateTask.mock.calls[0]![0]).toMatchObject({ seriesId: 's-lixo', scope: 'this', changes: { assignment: { kind: 'members', memberIds: ['marina'] } }, expectedVersion: 1 });
  });

  it('[RF-TAR-CHORE-002] "Mudar a data" takes a pending task out of today', async () => {
    const { calls } = await renderTasks();
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Levar o carro à revisão'), 'Mudar a data'));
    await screen.findByRole('dialog', { name: 'Mudar a data' });
    pickDate('Data', '2026-12-10');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Salvar' }).hasAttribute('disabled')).toBe(false));
    press('Salvar');
    await waitFor(async () => expect(titles(await group('Guilherme'))).not.toContain('Levar o carro à revisão'));
    expect(calls.updateTask.mock.calls[0]![0]).toMatchObject({ seriesId: 's-carro', scope: 'this', changes: { date: '2026-12-10' } });
  });

  it('[RF-TAR-QUADRO-007] a change of somebody else in the meantime is not overwritten', async () => {
    await renderTasks('/tasks', { gateway: { updateTask: () => Promise.reject(new TaskRefusedError('changed')) } });
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Levar o lixo'), 'Passar para outra pessoa'));
    const sheet = await screen.findByRole('dialog', { name: 'Passar para outra pessoa' });
    await waitFor(() => expect(option(sheet, 'Marina').hasAttribute('disabled')).toBe(false));
    fireEvent.click(option(sheet, 'Marina'));
    expect(await screen.findByText(/^A tarefa mudou enquanto você editava/)).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
