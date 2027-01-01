// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { TaskRefusedError } from '../src/domain/tasks-gateway.ts';
import { dialog, group, isPressed, openTask, option, press, renderNew, renderTasks, setOnline, tick, titles, type } from './harness.tsx';

const familyId = 'familia-guilherme';
const mala = 'Preparar a mala da escola';
const box = async () => screen.findByRole('list', { name: 'Caixa de tarefas' });
const names = (list: HTMLElement) => [...list.querySelectorAll('.mfp-list-item__title')].map((e) => e.textContent);
const metas = (list: HTMLElement) => [...list.querySelectorAll('.mfp-list-item__meta')].map((e) => e.textContent);
const value = (label: RegExp) => (screen.getByLabelText(label) as HTMLInputElement).value;
const keepToo = () => tick(/^Guardar na caixa de tarefas/);
const openOptions = async (title: string, choice: string) => {
  await box();
  press(`Opções de ${title}`);
  fireEvent.click(option(await screen.findByRole('dialog', { name: title }), choice));
};

describe('RF-TAR-MODELO-001 Guardar uma tarefa na caixa de tarefas', () => {
  it('[RF-TAR-MODELO-001] C01 the task is created and its template stays in the box, without date and members', async () => {
    const { calls, location } = await renderNew('chore');
    type('Título|Nome', 'Trocar o filtro');
    type('Hora', '18:30');
    keepToo();
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.saveTemplate).toHaveBeenCalledExactlyOnceWith({
      familyId,
      template: { type: 'chore', title: 'Trocar o filtro', icon: null, description: null, recurrence: null, dayParts: [], localTime: '18:30' },
    });
    expect(calls.createChore).toHaveBeenCalledOnce();
    expect(titles(await group('Guilherme'))).toContain('Trocar o filtro');
  });

  it('[RF-TAR-MODELO-001] C01 nothing goes to the box while it is off', async () => {
    const { calls, location } = await renderNew('chore');
    type('Título|Nome', 'Trocar o filtro');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.saveTemplate).not.toHaveBeenCalled();
  });

  it.each([
    ['Substituir', { replaceTemplateId: 'm-1' }],
    ['Guardar outro', { allowDuplicate: true }],
    ['Não guardar', null],
  ])('[RF-TAR-MODELO-001] C02 the title is there already: %s', async (choice, sent) => {
    const { calls, location } = await renderNew('chore');
    type('Título|Nome', mala.toUpperCase());
    keepToo();
    press('Salvar');
    const ask = await dialog(`Já existe um modelo “${mala.toUpperCase()}”`);
    expect(calls.createChore).not.toHaveBeenCalled();
    fireEvent.click(within(ask).getByRole('button', { name: choice }));
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.createChore).toHaveBeenCalledOnce();
    if (sent) expect(calls.saveTemplate).toHaveBeenLastCalledWith(expect.objectContaining(sent));
    else expect(calls.saveTemplate).toHaveBeenCalledOnce();
  });

  it('[RF-TAR-MODELO-001] with the box full the task is created, and the app says so', async () => {
    const { calls, location } = await renderNew('chore', { gateway: { saveTemplate: async () => Promise.reject(new TaskRefusedError('boxFull')) } });
    type('Título|Nome', 'Trocar o filtro');
    keepToo();
    press('Salvar');
    expect(await screen.findByText('Tarefa criada. A caixa já tem 100 modelos, e este não coube.')).toBeTruthy();
    expect(calls.createChore).toHaveBeenCalledOnce();
    await waitFor(() => expect(location()).toBe('/tasks'));
  });

  it('[RF-TAR-MODELO-001] with the box full, the app still says so when the task only goes in on the second try', async () => {
    let fails = true;
    const { calls } = await renderNew('chore', {
      gateway: { saveTemplate: async () => Promise.reject(new TaskRefusedError('boxFull')), createChore: async () => (fails ? Promise.reject(new Error('network')) : undefined) },
    });
    type('Título|Nome', 'Trocar o filtro');
    keepToo();
    press('Salvar');
    await screen.findByText(/Não foi possível concluir/);
    fails = false;
    press('Salvar');
    expect(await screen.findByText('Tarefa criada. A caixa já tem 100 modelos, e este não coube.')).toBeTruthy();
    expect(calls.saveTemplate).toHaveBeenCalledOnce();
  });

  it('[RF-TAR-MODELO-001] C02 the one to replace was deleted in the meantime: it is kept as a new one', async () => {
    const saveTemplate = async (input: { replaceTemplateId?: string; allowDuplicate?: boolean }) => {
      if (input.replaceTemplateId) throw new TaskRefusedError('gone');
      if (!input.allowDuplicate) throw new TaskRefusedError('templateExists');
    };
    const { calls, location } = await renderNew('chore', { gateway: { saveTemplate } });
    type('Título|Nome', mala);
    keepToo();
    press('Salvar');
    fireEvent.click(within(await dialog(`Já existe um modelo “${mala}”`)).getByRole('button', { name: 'Substituir' }));
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.saveTemplate).toHaveBeenLastCalledWith(expect.objectContaining({ allowDuplicate: true }));
    expect(calls.createChore).toHaveBeenCalledOnce();
  });

  it('trying again after the task failed does not keep it twice', async () => {
    let fails = true;
    const { calls, location } = await renderNew('chore', { gateway: { createChore: async () => (fails ? Promise.reject(new Error('network')) : undefined) } });
    type('Título|Nome', 'Trocar o filtro');
    keepToo();
    press('Salvar');
    await screen.findByText(/Não foi possível concluir/);
    fails = false;
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.saveTemplate).toHaveBeenCalledOnce();
  });

  it('[RF-TAR-MODELO-001] a task that exists goes to the box from its options', async () => {
    const { calls } = await renderTasks('/tasks');
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Levar o lixo'), 'Guardar na caixa de tarefas'));
    expect(names(await box())).toContain('Levar o lixo');
    expect(await screen.findByText('“Levar o lixo” está na caixa de tarefas.')).toBeTruthy();
    expect(calls.saveTemplate).toHaveBeenCalledWith({
      familyId,
      template: expect.objectContaining({ type: 'chore', icon: 'trash', recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU', 'FR'] }, localTime: expect.stringMatching(/^\d\d:30$/) }),
    });
  });

  it('[RF-TAR-MODELO-001] C02 from the options: asks, and "Não guardar" only closes', async () => {
    const { calls, location } = await renderTasks('/tasks', { gateway: { saveTemplate: async () => Promise.reject(new TaskRefusedError('templateExists')) } });
    fireEvent.click(option(await openTask(await group('Guilherme'), 'Levar o lixo'), 'Guardar na caixa de tarefas'));
    await dialog('Já existe um modelo “Levar o lixo”');
    press('Não guardar');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(calls.saveTemplate).toHaveBeenCalledOnce();
    expect(location()).toBe('/tasks');
  });
});

describe('RF-TAR-MODELO-002 Criar uma tarefa a partir da caixa', () => {
  it('[RF-TAR-MODELO-002] the box is in "Adicionar tarefa" and in the menu, with what each template is', async () => {
    await renderTasks('/tasks');
    await group('Guilherme');
    press('Adicionar tarefa');
    expect(within(await screen.findByRole('dialog')).getByText('Da caixa de tarefas').closest('a')?.getAttribute('href')).toBe('/tasks/box');
    press('Fechar');
    press('Mais opções');
    fireEvent.click(within(await screen.findByRole('dialog')).getByText('Caixa de tarefas'));
    const list = await box();
    expect(names(list)).toEqual([mala, 'Faxina de verão', 'Limpar a geladeira', 'Escovar os dentes', 'Dar banho no cachorro', 'Ler antes de dormir']);
    expect(metas(list)).toEqual([
      'Tarefa doméstica · domingo a quinta-feira, 20h',
      'Tarefa doméstica · sem repetição',
      'Tarefa doméstica · toda última terça-feira do mês',
      'Rotina · todo dia, manhã e noite',
      'Tarefa doméstica · 30 dias depois de feita',
      'Rotina · todo dia, à noite',
    ]);
  });

  it('[RF-TAR-MODELO-002] C01 the form opens filled in, for today and with nobody chosen; nothing is created before saving', async () => {
    const { calls, location } = await renderTasks('/tasks/box');
    fireEvent.click(within(await box()).getByText(mala));
    await screen.findByText('Preenchido com um modelo da caixa. Nada é criado até você salvar.');
    expect(value(/^Título|^Nome/)).toBe(mala);
    expect(value(/^Hora/)).toBe('20:00');
    expect(isPressed('Domingo')).toBe(true);
    expect(isPressed('Sexta-feira')).toBe(false);
    for (const member of ['Você', 'Marina', 'Theo', 'Lia']) expect(isPressed(member)).toBe(false);
    expect(screen.queryByRole('checkbox', { name: /Guardar na caixa/ })).toBeNull();
    press('Salvar');
    expect(await screen.findByText('Escolha pelo menos um membro.')).toBeTruthy();
    expect(calls.createChore).not.toHaveBeenCalled();
    press('Theo');
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledOnce());
    expect(calls.createChore.mock.calls[0]?.[0]).toMatchObject({ title: mala, date: '2026-12-08', assignment: { kind: 'members', memberIds: ['theo'] } });
    await waitFor(() => expect(location()).toBe('/tasks'));
  });

  it('[RF-TAR-MODELO-002] C01 a routine opens as a routine, with its parts of the day', async () => {
    await renderTasks('/tasks/new?template=m-4');
    expect(await screen.findByRole('heading', { name: 'Nova rotina' })).toBeTruthy();
    await screen.findByLabelText(/^Título|^Nome/);
    expect([isPressed('Manhã'), isPressed('Tarde'), isPressed('Noite')]).toEqual([true, false, true]);
  });

  it('[RF-TAR-MODELO-002] C02 the empty box says how to keep the first one', async () => {
    await renderTasks('/tasks/box', { which: 'empty' });
    expect(await screen.findByText('Guarde o que se repete de vez em quando')).toBeTruthy();
    press('Adicionar tarefa');
    expect(await screen.findByRole('dialog', { name: 'Adicionar tarefa' })).toBeTruthy();
  });

  it('[RF-TAR-MODELO-002] what was filled in stays when somebody deletes the template in the meantime', async () => {
    const state = createFakeTasksState();
    const { calls, location, queryClient } = await renderTasks('/tasks/new?template=m-1', { state });
    await screen.findByLabelText(/^Título|^Nome/);
    type('Título|Nome', 'Mala da natação');
    press('Theo');
    state.templates.delete('m-1');
    const reads = calls.listTemplates.mock.calls.length;
    // Back to the tab: the box is read again.
    await act(async () => queryClient.invalidateQueries());
    await waitFor(() => expect(calls.listTemplates.mock.calls.length).toBeGreaterThan(reads));
    expect(value(/^Título|^Nome/)).toBe('Mala da natação');
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledOnce());
    await waitFor(() => expect(location()).toBe('/tasks'));
  });

  it('a template that is gone leads to the box', async () => {
    const gone = await renderTasks('/tasks/new?template=m-99');
    await waitFor(() => expect(gone.location()).toBe('/tasks/box'));
  });

  it.each(['/tasks/box', '/tasks/box/m-1/edit'])('a dependent does not open %s', async (path) => {
    const { calls, location } = await renderTasks(path, { which: 'dependent' });
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(calls.listTemplates).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Mais opções' })).toBeNull();
  });
});

describe('RF-TAR-MODELO-003 Mudar e excluir modelos', () => {
  const edit = async (...args: Parameters<typeof renderTasks>) => {
    const harness = await renderTasks(...args);
    await screen.findByLabelText(/^Título|^Nome/);
    return harness;
  };

  it('[RF-TAR-MODELO-003] C01 sends only what changed, and the box shows it', async () => {
    const { calls, location } = await renderTasks('/tasks/box');
    await openOptions(mala, 'Mudar modelo');
    expect(await screen.findByText('Tarefa doméstica. O tipo de um modelo não muda.')).toBeTruthy();
    expect(value(/^Descrição/)).toBe('Conferir a agenda e a garrafa de água.');
    press('Escolher o ícone');
    press('Livro');
    type('Descrição', '');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/box'));
    expect(calls.updateTemplate).toHaveBeenCalledExactlyOnceWith({ familyId, templateId: 'm-1', changes: { icon: 'book', description: null }, expectedVersion: 1 });
    expect(calls.updateTask).not.toHaveBeenCalled();
  });

  it('[RF-TAR-MODELO-003] C01 a tap on the template right after the change, with the box still being read, fills in what was saved', async () => {
    const { calls, location } = await edit('/tasks/box/m-1/edit');
    calls.listTemplates.mockImplementation(() => new Promise(() => undefined));
    type('Título|Nome', 'Mala da escola');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/box'));
    expect(names(await box())).toContain('Mala da escola');
    fireEvent.click(within(await box()).getByText('Mala da escola'));
    await waitFor(() => expect(location()).toContain('/tasks/new?template=m-1'));
    await screen.findByLabelText(/^Título|^Nome/);
    expect(value(/^Título|^Nome/)).toBe('Mala da escola');
  });

  it('[RF-TAR-MODELO-003] C01 the box is read again after the change, with the time the app trusts a read for', async () => {
    const state = createFakeTasksState();
    const { calls, location, queryClient } = await edit('/tasks/box/m-1/edit', { state });
    queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 30_000 } });
    state.templates.set('m-4', { ...state.templates.get('m-4')!, title: 'Dentes do Theo', version: 2 });
    // A read takes longer than leaving the form.
    calls.listTemplates.mockImplementation(() => new Promise((answer) => setTimeout(() => answer([...state.templates.values()]), 50)));
    type('Título|Nome', 'Mala da escola');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/box'));
    await waitFor(async () => expect(names(await box())).toEqual(expect.arrayContaining(['Mala da escola', 'Dentes do Theo'])));
  });

  it('[RF-TAR-MODELO-003] C01 what somebody else changed in the meantime stays', async () => {
    const state = createFakeTasksState();
    const { location } = await edit('/tasks/box/m-1/edit', { state });
    state.templates.set('m-1', { ...state.templates.get('m-1')!, localTime: '19:00', version: 2 });
    type('Título|Nome', 'Mala da escola');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/box'));
    expect(state.templates.get('m-1')).toMatchObject({ title: 'Mala da escola', localTime: '19:00', version: 3 });
  });

  it('[RF-TAR-MODELO-003] C03 a template of every month shows the way it was kept, and changes it', async () => {
    const state = createFakeTasksState();
    state.templates.set('m-1', { ...state.templates.get('m-1')!, recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'third', weekday: 'FR' } });
    const { calls } = await edit('/tasks/box/m-1/edit', { state });
    expect(screen.getByRole('button', { name: 'Terceira' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Sexta-feira' }).getAttribute('aria-pressed')).toBe('true');
    press('Última');
    expect(screen.getByText('Toda última sexta-feira do mês.')).toBeTruthy();
    press('Salvar');
    await waitFor(() => expect(calls.updateTemplate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ changes: { recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'last', weekday: 'FR' } } })));
  });

  it('[RF-TAR-MODELO-003] C01 an end of the repetition, which the screen does not show, does not hold the change', async () => {
    const state = createFakeTasksState();
    state.templates.set('m-1', { ...state.templates.get('m-1')!, recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1, until: '2026-12-01' } });
    const { calls, location } = await edit('/tasks/box/m-1/edit', { state });
    type('Título|Nome', 'Mala da escola');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/box'));
    expect(calls.updateTemplate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ changes: { title: 'Mala da escola' } }));
  });

  it('asks before leaving, points out what is missing and keeps the form without a connection', async () => {
    const { calls } = await edit('/tasks/box/m-4/edit');
    type('Título|Nome', '');
    press('Manhã');
    press('Noite');
    press('Salvar');
    expect(await screen.findByText('Escolha pelo menos uma parte do dia.')).toBeTruthy();
    type('Título|Nome', 'Dentes');
    press('Tarde');
    act(() => setOnline(false));
    press('Salvar');
    expect(await screen.findByText(/O que você preencheu continua aqui/)).toBeTruthy();
    expect(calls.updateTemplate).not.toHaveBeenCalled();
    press('Voltar');
    expect(await dialog('Sair sem salvar?')).toBeTruthy();
  });

  it('[RF-TAR-MODELO-003] C02 asks, and the tasks created with it stay', async () => {
    const { calls } = await renderTasks('/tasks/box');
    await openOptions('Escovar os dentes', 'Excluir modelo');
    await dialog('Excluir o modelo “Escovar os dentes”?');
    expect(calls.deleteTemplate).not.toHaveBeenCalled();
    press('Excluir modelo');
    expect(await screen.findByText('Modelo excluído. As tarefas criadas com ele continuam no quadro.')).toBeTruthy();
    await waitFor(async () => expect(names(await box())).not.toContain('Escovar os dentes'));
    expect(calls.deleteTask).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(titles(await group('Theo'))).toContain('Escovar os dentes');
  });

  it('one that somebody deleted first is out all the same; without a connection nothing is sent', async () => {
    const { calls } = await renderTasks('/tasks/box', { gateway: { deleteTemplate: async () => Promise.reject(new TaskRefusedError('gone')) } });
    await openOptions('Escovar os dentes', 'Excluir modelo');
    act(() => setOnline(false));
    press('Excluir modelo');
    expect(calls.deleteTemplate).not.toHaveBeenCalled();
    act(() => setOnline(true));
    press('Excluir modelo');
    expect(await screen.findByText(/^Modelo excluído/)).toBeTruthy();
  });
});
