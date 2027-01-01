// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { TaskRefusedError } from '../src/domain/tasks-gateway.ts';
import { circle, dialog, group, item, mark, option, press, renderNew, renderTasks, setOnline, titles, type } from './harness.tsx';

const familyId = 'familia-guilherme';
const refuse = (reason: ConstructorParameters<typeof TaskRefusedError>[0]) => async () => {
  throw new TaskRefusedError(reason);
};
const balance = async () => (await screen.findByRole('region', { name: 'Saldo' })).textContent;
const history = async () => [...(await screen.findByRole('list', { name: 'Histórico' })).querySelectorAll('li')].map((li) => ['title', 'meta', 'trailing'].map((part) => li.querySelector(`.mfp-list-item__${part}`)?.textContent).join(' | '));
const card = (title: string) => screen.findByRole('article', { name: title });
const foot = async (title: string) => (await card(title)).querySelector('.tk-reward__foot')?.textContent;
const use = async (title: string, verb: string) => fireEvent.click(within(await card(title)).getByRole('button', { name: verb }));
const inDialog = async (name: string, button: string) => fireEvent.click(within(await dialog(name)).getByRole('button', { name: button }));

const openHistory = async (member: string) => {
  press('Mais opções');
  fireEvent.click(await screen.findByText('Saldo e histórico de cada um'));
  fireEvent.click(await screen.findByRole('button', { name: member }));
};
const BED = 'Dobrar o cobertor';
const newRoutine = async (stars: number) => {
  const harness = await renderNew('routine');
  type('Título', BED);
  press('Lia');
  fireEvent.click(screen.getByText('Mais opções'));
  for (let i = 0; i < stars; i++) press('Mais uma estrela');
  press('Salvar');
  await waitFor(() => expect(harness.calls.createRoutine).toHaveBeenCalledOnce());
  await waitFor(async () => expect(titles(await group('Lia'))).toContain(BED));
  return { ...harness, bed: item(await group('Lia'), BED) };
};

describe('RF-TAR-ESTRELA-001 Dar estrelas a uma tarefa', () => {
  it('[RF-TAR-ESTRELA-001] C01 the task says on the board how many it is worth', async () => {
    const { bed, calls } = await newRoutine(2);
    expect(calls.createRoutine.mock.calls[0]![0]).toMatchObject({ stars: 2 });
    expect(bed.querySelector('.mfp-task-item__stars')?.textContent).toBe('2 estrelas');
  });

  it('[RF-TAR-ESTRELA-001] C02 without touching "Estrelas" there is nothing about them', async () => {
    const { bed, calls } = await newRoutine(0);
    expect(calls.createRoutine.mock.calls[0]![0].stars ?? 0).toBe(0);
    expect(bed.querySelector('.mfp-task-item__stars')).toBeNull();
    expect(bed.textContent).not.toMatch(/estrela/i);
  });

  it('[RF-TAR-ESTRELA-001] C04 another value is only for the next ones: what was earned stays', async () => {
    const state = createFakeTasksState();
    const { calls } = await renderTasks('/tasks/s-cama/edit?task=s-cama:2026-12-08:lia:morning', { state });
    const before = state.stars.accounts.get('lia');
    expect(before?.history.length).toBeGreaterThan(0);
    await screen.findByLabelText(/^Título/);
    press('Mais uma estrela');
    press('Salvar');
    // Today's is done, so the change is only for the next ones and nothing is asked.
    await waitFor(() => expect(calls.updateTask).toHaveBeenCalledOnce());
    expect(calls.updateTask.mock.calls[0]![0]).toMatchObject({ scope: 'thisAndFollowing', changes: { stars: 3 } });
    expect(state.stars.accounts.get('lia')).toEqual(before);
  });
});

describe('RF-TAR-ESTRELA-002 Ganhar estrelas', () => {
  it('[RF-TAR-ESTRELA-002] C01 what is marked on the board shows in the history', async () => {
    const state = createFakeTasksState();
    const { calls } = await renderTasks('/tasks', { state });
    mark(await group('Theo'), 'Lição de casa');
    await waitFor(() => expect(calls.complete).toHaveBeenCalledOnce());
    await screen.findByText('Livres');
    press('Mais opções');
    fireEvent.click(await screen.findByText('Saldo e histórico de cada um'));
    fireEvent.click(await screen.findByRole('button', { name: 'Theo' }));
    await waitFor(async () => expect((await history())[0]).toBe('Lição de casa | Agora · tarefa feita | +2'));
  });

  it('[RF-TAR-ESTRELA-002] C02 unmarked, they leave the balance in a line of their own', async () => {
    const { calls } = await renderTasks('/tasks/stars?member=theo');
    const before = await balance();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    const theo = await group('Theo');
    mark(theo, 'Lição de casa');
    await waitFor(() => expect(circle(theo, 'Lição de casa').getAttribute('aria-checked')).toBe('true'));
    await waitFor(() => expect(calls.complete).toHaveBeenCalledOnce());
    mark(theo, 'Lição de casa');
    await waitFor(() => expect(calls.reopen).toHaveBeenCalledOnce());
    await openHistory('Theo');
    await waitFor(async () => expect((await history()).slice(0, 2)).toEqual(['Lição de casa | Agora · tarefa desmarcada | −2', 'Lição de casa | Agora · tarefa feita | +2']));
    expect(await balance()).toBe(before);
  });

  it('[RF-TAR-ESTRELA-002] C04 the ones of an open task go to who did it', async () => {
    const { calls } = await renderTasks('/tasks', { which: 'dependent' });
    mark(await screen.findByRole('region', { name: 'Tarefas livres' }), 'Regar as plantas');
    await waitFor(() => expect(calls.complete).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole('link', { name: 'Minhas estrelas' }));
    await waitFor(async () => expect((await history())[0]).toBe('Regar as plantas | Agora · tarefa feita | +3'));
  });

  it('[RF-TAR-ESTRELA-002] C06 a balance below zero comes with the reason', async () => {
    await renderTasks('/tasks/stars?member=marina', { which: 'negative' });
    expect(await balance()).toBe('−2estrelas de Marina');
    expect(screen.getByText(/Uma tarefa foi desmarcada depois do resgate/)).toBeTruthy();
    expect((await history())[0]).toBe('Lavar o banheiro | Hoje · tarefa desmarcada | −3');
  });
});

describe('RF-TAR-ESTRELA-003 Ver saldo e histórico', () => {
  it('[RF-TAR-ESTRELA-003] C01 the balance, and what each change was', async () => {
    await renderTasks('/tasks/stars?member=lia');
    expect(await balance()).toBe('12estrelas de Lia');
    expect(await history()).toEqual([
      'Arrumar a cama | Hoje · tarefa feita | +2',
      'Guardar os brinquedos | Ontem · tarefa feita | +1',
      'Sorvete no parque | Dom., 6 de dez. · resgate feito por Marina | −10',
      'Arrumar a cama | Dom., 6 de dez. · tarefa feita | +2',
      'Lançadas por engano | Sáb., 5 de dez. · ajuste de Guilherme | −2',
    ]);
    expect(screen.queryByText(/Uma tarefa foi desmarcada/)).toBeNull();
  });

  it('[RF-TAR-ESTRELA-003] C01 the stars held by a request show apart', async () => {
    await renderTasks('/tasks/stars?member=theo', { which: 'request' });
    expect(await balance()).toBe('5estrelas de Theo · mais 10 reservadas num pedido');
    await waitFor(async () => expect((await history())[0]).toBe('Escolher o filme de sexta | Hoje · pedido esperando um adulto | 10 reservadas'));
  });

  it('[RF-TAR-ESTRELA-003] C01 the older lines come when asked for', async () => {
    const line = (entryId: string) => ({ entryId, at: '2026-12-07T12:00:00Z', kind: 'earned' as const, amount: 1, label: entryId, actorMemberId: 'marina' });
    const { calls } = await renderTasks('/tasks/stars?member=lia', { gateway: { getStars: async ({ nextToken }) => ({ members: [{ memberId: 'lia', balance: 1, reserved: 0 }], history: [line(nextToken ? 'velha' : 'nova')], nextToken: nextToken ? null : 'nova' }) } });
    expect(await balance()).toBe('1estrela de Lia');
    press('Carregar mais');
    await screen.findByText('velha');
    expect(calls.getStars).toHaveBeenLastCalledWith(expect.objectContaining({ memberId: 'lia', nextToken: 'nova' }), expect.anything());
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).toBeNull();
  });

  it('[RF-TAR-ESTRELA-003] C02 a dependent sees only their own, and changes nothing', async () => {
    const { calls } = await renderTasks('/tasks/stars?member=lia', { which: 'waiting' });
    expect(await balance()).toBe('5estrelas · mais 10 reservadas no seu pedido');
    expect(screen.getByRole('heading', { name: 'Minhas estrelas' })).toBeTruthy();
    expect(calls.getStars).toHaveBeenCalledWith({ familyId, memberId: 'theo' }, expect.anything());
    for (const name of ['Lia', 'Ajustar']) expect(screen.queryByRole('button', { name })).toBeNull();
  });

  it('[RF-TAR-ESTRELA-003] C04 one member at a time, in the order of the family', async () => {
    await renderTasks('/tasks/stars');
    expect(await screen.findByText('Nenhuma estrela ainda')).toBeTruthy();
    expect(await balance()).toBe('0estrelas suas');
    const members = within(screen.getByRole('group', { name: 'De quem são as estrelas' })).getAllByRole('button');
    expect(members.map((b) => b.getAttribute('aria-label') ?? b.lastChild?.textContent)).toEqual(['Você', 'Marina', 'Theo', 'Lia']);
    // The balance of the others is not next to their names, so there is nothing to compare.
    expect(document.body.textContent).not.toMatch(/\dº|pódio|lugar|quem tem mais/i);
    expect(screen.queryByText('12')).toBeNull();
  });

  it('says that it could not load, and tries again', async () => {
    let fail = true;
    const state = createFakeTasksState();
    await renderTasks('/tasks/stars?member=lia', { state, gateway: { getStars: async () => { if (fail) throw new Error('down'); return { members: [], history: [], nextToken: null }; } } });
    await screen.findByRole('alert');
    fail = false;
    press('Tentar de novo');
    expect(await balance()).toBe('0estrelas de Lia');
  });
});

describe('RF-TAR-ESTRELA-006 Dar ou tirar estrelas', () => {
  const open = async () => {
    const harness = await renderTasks('/tasks/stars?member=theo');
    await balance();
    press('Ajustar');
    await screen.findByRole('dialog', { name: 'Ajustar estrelas de Theo' });
    return harness;
  };

  it('[RF-TAR-ESTRELA-006] C01 gives with a reason, and the history says who did it', async () => {
    const { calls } = await open();
    for (let i = 0; i < 4; i += 1) press('Mais uma');
    press('Dar 5 estrelas');
    expect(screen.getByText('Escreva o motivo.')).toBeTruthy();
    expect(calls.adjustStars).not.toHaveBeenCalled();
    type('Motivo', ' Ajudou a avó ');
    press('Dar 5 estrelas');
    await screen.findByText('Theo ganhou 5 estrelas.');
    expect(calls.adjustStars).toHaveBeenCalledExactlyOnceWith({ familyId, attempt: expect.any(String), memberId: 'theo', amount: 5, reason: 'Ajudou a avó' });
    await waitFor(async () => expect((await history())[0]).toBe('Ajudou a avó | Agora · ajuste de Guilherme | +5'));
    expect(await balance()).toBe('20estrelas de Theo');
  });

  it('[RF-TAR-ESTRELA-006] C02 takes one back in a new line', async () => {
    await open();
    press('Tirar');
    type('Motivo', 'Lançado por engano');
    press('Tirar 1 estrela');
    await screen.findByText('Theo perdeu 1 estrela.');
    await waitFor(async () => expect(await history()).toHaveLength(4));
  });

  it('trying again after an answer that did not arrive does not give them twice; another amount is another wish', async () => {
    const { calls } = await renderTasks('/tasks/stars?member=theo', { gateway: { adjustStars: async () => { throw new Error('lost'); } } });
    await balance();
    press('Ajustar');
    await screen.findByRole('dialog', { name: 'Ajustar estrelas de Theo' });
    type('Motivo', 'Ajudou');
    const send = async (button: string, times: number) => {
      await waitFor(() => expect(screen.getByRole('button', { name: button }).getAttribute('aria-busy')).not.toBe('true'));
      press(button);
      await waitFor(() => expect(calls.adjustStars).toHaveBeenCalledTimes(times));
      return calls.adjustStars.mock.calls.at(-1)![0].attempt as string;
    };
    const first = await send('Dar 1 estrela', 1);
    expect(await send('Dar 1 estrela', 2)).toBe(first);
    press('Mais uma');
    expect(await send('Dar 2 estrelas', 3)).not.toBe(first);
  });

  it('a double click gives them once', async () => {
    const { calls } = await open();
    type('Motivo', 'Ajudou');
    const button = screen.getByRole('button', { name: 'Dar 1 estrela' });
    act(() => {
      button.click();
      button.click();
    });
    await screen.findByText('Theo ganhou 1 estrela.');
    expect(calls.adjustStars).toHaveBeenCalledOnce();
    expect(await balance()).toBe('16estrelas de Theo');
  });

  it('without a connection nothing is sent, and what was written stays', async () => {
    const { calls } = await open();
    type('Motivo', 'Ajudou');
    act(() => setOnline(false));
    press('Dar 1 estrela');
    await screen.findByText('Sem conexão. Tente quando estiver online');
    expect(calls.adjustStars).not.toHaveBeenCalled();
    expect((screen.getByLabelText('Motivo') as HTMLInputElement).value).toBe('Ajudou');
  });
});

describe('RF-TAR-ESTRELA-004 Criar e editar recompensas', () => {
  it('[RF-TAR-ESTRELA-004] C01 for the members chosen', async () => {
    const { calls, location } = await renderTasks('/tasks/rewards/new');
    await screen.findByLabelText('Título');
    type('Título', 'Noite do jogo');
    type('Custo em estrelas', '10');
    press('Você');
    press('Marina');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/rewards'));
    expect(calls.saveReward).toHaveBeenCalledExactlyOnceWith({ familyId, reward: { title: 'Noite do jogo', icon: null, description: null, cost: 10, memberIds: ['theo', 'lia'] } });
    expect((await card('Noite do jogo')).textContent).toContain('Theo e Lia');
  });

  it('[RF-TAR-ESTRELA-004] C01 with everybody chosen it is for everybody, also for who joins later', async () => {
    const { calls } = await renderTasks('/tasks/rewards/new');
    await screen.findByLabelText('Título');
    type('Título', 'Pizza');
    type('Custo em estrelas', '20');
    press('Salvar');
    await waitFor(() => expect(calls.saveReward).toHaveBeenCalledWith(expect.objectContaining({ reward: expect.objectContaining({ memberIds: null }) })));
  });

  it.each(['', '0', '1001', '2,5'])('[RF-TAR-ESTRELA-004] C02 points out the title and the cost %j', async (cost) => {
    const { calls } = await renderTasks('/tasks/rewards/new');
    await screen.findByLabelText('Título');
    type('Custo em estrelas', cost);
    press('Salvar');
    expect(screen.getByText('Escreva um título.')).toBeTruthy();
    expect(screen.getByText('Informe o custo, de 1 a 1.000.')).toBeTruthy();
    expect(calls.saveReward).not.toHaveBeenCalled();
  });

  it('[RF-TAR-ESTRELA-004] C03 changes the cost over what somebody else changed', async () => {
    const state = createFakeTasksState();
    const { calls, location } = await renderTasks('/tasks/rewards', { state });
    await card('Sorvete no parque');
    press('Opções de Sorvete no parque');
    fireEvent.click(option(await screen.findByRole('dialog', { name: 'Sorvete no parque' }), 'Editar'));
    await screen.findByLabelText('Título');
    const before = state.stars.rewards.get('r-sorvete')!;
    state.stars.rewards.set('r-sorvete', { ...before, title: 'Sorvete na praça', version: 2 });
    type('Custo em estrelas', '12');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/rewards'));
    expect(calls.saveReward).toHaveBeenLastCalledWith({ familyId, reward: expect.objectContaining({ title: 'Sorvete na praça', cost: 12 }), existing: { rewardId: 'r-sorvete', expectedVersion: 2 } });
  });

  it('[RF-TAR-ESTRELA-004] C03 what somebody else changed stays also when the list was read again with the form open', async () => {
    const state = createFakeTasksState();
    const { calls, location, queryClient } = await renderTasks('/tasks/rewards/r-sorvete/edit', { state });
    await screen.findByLabelText('Título');
    state.stars.rewards.set('r-sorvete', { ...state.stars.rewards.get('r-sorvete')!, title: 'Sorvete na praça', version: 2 });
    await act(() => queryClient.invalidateQueries());
    type('Custo em estrelas', '12');
    press('Salvar');
    await waitFor(() => expect(location()).toBe('/tasks/rewards'));
    expect(calls.saveReward).toHaveBeenLastCalledWith({ familyId, reward: expect.objectContaining({ title: 'Sorvete na praça', cost: 12 }), existing: { rewardId: 'r-sorvete', expectedVersion: 2 } });
  });

  it('[RF-TAR-ESTRELA-004] deleted by somebody else with the form open: it says so when saving', async () => {
    const state = createFakeTasksState();
    const { location, queryClient } = await renderTasks('/tasks/rewards/r-sorvete/edit', { state });
    await screen.findByLabelText('Título');
    type('Custo em estrelas', '12');
    state.stars.rewards.delete('r-sorvete');
    await act(() => queryClient.invalidateQueries());
    expect((screen.getByLabelText('Custo em estrelas') as HTMLInputElement).value).toBe('12');
    press('Salvar');
    await screen.findByText('Esta recompensa não existe mais.');
    expect(location()).toBe('/tasks/rewards');
  });

  it('[RF-TAR-ESTRELA-004] one that was only for whoever left asks for whom it is now', async () => {
    const state = createFakeTasksState();
    state.stars.rewards.set('r-sorvete', { ...state.stars.rewards.get('r-sorvete')!, memberIds: ['saiu'] });
    const { calls } = await renderTasks('/tasks/rewards/r-sorvete/edit', { state });
    await screen.findByLabelText('Título');
    type('Custo em estrelas', '12');
    press('Salvar');
    expect(document.querySelector('.tk-error')).not.toBeNull();
    expect(calls.saveReward).not.toHaveBeenCalled();
  });

  it('[RF-TAR-ESTRELA-004] C04 says what deleting does before it', async () => {
    const { calls } = await renderTasks('/tasks/rewards');
    await card('Sorvete no parque');
    press('Opções de Sorvete no parque');
    fireEvent.click(option(await screen.findByRole('dialog', { name: 'Sorvete no parque' }), 'Excluir'));
    expect(await screen.findByText(/pedidos sem resposta são cancelados, com as estrelas de volta/)).toBeTruthy();
    await inDialog('Excluir “Sorvete no parque”?', 'Excluir');
    await waitFor(() => expect(screen.queryByRole('article', { name: 'Sorvete no parque' })).toBeNull());
    expect(calls.deleteReward).toHaveBeenCalledExactlyOnceWith({ familyId, rewardId: 'r-sorvete' });
  });

  it('asks before leaving what was not saved, and says when there is no room', async () => {
    const { location } = await renderTasks('/tasks/rewards/new', { gateway: { saveReward: refuse('tooManyRewards') } });
    await screen.findByLabelText('Título');
    type('Título', 'Mais uma');
    type('Custo em estrelas', '1');
    press('Salvar');
    await screen.findByText('A família já tem 50 recompensas. Exclua uma para criar outra.');
    press('Voltar');
    await inDialog('Sair sem salvar?', 'Sair sem salvar');
    expect(location()).toBe('/tasks/rewards');
  });

  it('starts from an empty list, and a dependent creates nothing', async () => {
    const empty = await renderTasks('/tasks/rewards', { which: 'empty' });
    await screen.findByText('Criem a primeira recompensa');
    press('Nova recompensa');
    expect(empty.location()).toBe('/tasks/rewards/new');
  });

  it('a dependent has neither the options nor the form', async () => {
    const { location } = await renderTasks('/tasks/rewards/new', { which: 'dependent' });
    await card('Sorvete no parque');
    expect(location()).toBe('/tasks/rewards');
    expect(screen.queryByRole('button', { name: /Opções de|Nova recompensa/ })).toBeNull();
  });
});

describe('RF-TAR-ESTRELA-005 Resgatar uma recompensa', () => {
  it('[RF-TAR-ESTRELA-005] C01 the adult confirms, and the balance goes down', async () => {
    const { calls } = await renderTasks('/tasks/rewards?member=lia');
    expect(await foot('Sorvete no parque')).toBe('Já dá para resgatarResgatar');
    await use('Sorvete no parque', 'Resgatar');
    await screen.findByText('“Sorvete no parque” custa 10 estrelas. Lia tem 12 e fica com 2.');
    await inDialog('Resgatar para Lia?', 'Resgatar');
    await screen.findByText('Resgate feito. Lia ficou com 2 estrelas.');
    expect(calls.redeemReward).toHaveBeenCalledExactlyOnceWith({ familyId, attempt: expect.any(String), rewardId: 'r-sorvete', memberId: 'lia', expectedCost: 10 });
    await waitFor(async () => expect(await foot('Sorvete no parque')).toBe('Faltam 8 estrelasResgatar'));
  });

  it('[RF-TAR-ESTRELA-005] C02 the dependent asks, and it waits for an adult', async () => {
    const { calls } = await renderTasks('/tasks/rewards', { which: 'dependent' });
    await use('Escolher o filme de sexta', 'Pedir');
    await screen.findByText('Um adulto precisa aceitar. Até lá, 10 das suas 15 estrelas ficam reservadas.');
    await inDialog('Pedir “Escolher o filme de sexta”?', 'Pedir');
    await waitFor(async () => expect(await foot('Escolher o filme de sexta')).toBe('Aguardando um adulto'));
    expect(calls.redeemReward).toHaveBeenCalledWith(expect.objectContaining({ memberId: 'theo' }));
    expect(document.querySelector('.tk-sum')?.textContent).toBe('5 estrelasseu saldo · 10 reservadas');
  });

  it('[RF-TAR-ESTRELA-005] C03 the board says it quietly, and the adult accepts', async () => {
    const { calls, location } = await renderTasks('/tasks', { which: 'request' });
    await screen.findByText('Theo pediu “Escolher o filme de sexta”.');
    fireEvent.click(screen.getByRole('link', { name: 'Ver pedido' }));
    expect(location()).toBe('/tasks/rewards?requests=1');
    const request = (await screen.findAllByRole('article', { name: 'Escolher o filme de sexta' }))[0]!;
    expect(request.textContent).toContain('Theo pediu hoje às 9h05');
    fireEvent.click(within(request).getByRole('button', { name: 'Aceitar' }));
    await screen.findByText('Pedido aceito. Theo ficou com 5 estrelas.');
    expect(calls.decideRequest).toHaveBeenCalledExactlyOnceWith({ familyId, requestId: 'p-1', decision: 'accept' });
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Pedidos' })).toBeNull());
  });

  it('[RF-TAR-ESTRELA-005] C03 declined, the stars go back; who asked sees it', async () => {
    await renderTasks('/tasks/rewards?requests=1', { which: 'request' });
    fireEvent.click(await screen.findByRole('button', { name: 'Recusar' }));
    await screen.findByText('Pedido recusado. As 10 estrelas voltaram para Theo.');
  });

  it('[RF-TAR-ESTRELA-005] C03 the dependent reads the answer', async () => {
    await renderTasks('/tasks/rewards', { which: 'declined' });
    await screen.findByText('O pedido “Escolher o filme de sexta” não foi aceito. As 10 estrelas voltaram para você.');
    expect(await foot('Escolher o filme de sexta')).toContain('Pedir');
  });

  it.each([
    ['alreadyAnswered', 'Este pedido já teve resposta.'],
    ['notEnoughStars', 'As estrelas não dão mais. Falta 1 estrela.'],
  ] as const)('[RF-TAR-ESTRELA-005] C03 the answer is refused: %s', async (reason, said) => {
    const { calls } = await renderTasks('/tasks/rewards?requests=1', { which: 'request', gateway: { decideRequest: refuse(reason) } });
    fireEvent.click(await screen.findByRole('button', { name: 'Aceitar' }));
    await screen.findByText(said);
    await waitFor(() => expect(calls.listRewards.mock.calls.length).toBeGreaterThan(1));
  });

  it.each(['Aceitar', 'Recusar'])('[RF-TAR-ESTRELA-005] C03 a double click on "%s" answers once', async (name) => {
    const { calls } = await renderTasks('/tasks/rewards?requests=1', { which: 'request' });
    const button = await screen.findByRole('button', { name });
    act(() => {
      button.click();
      button.click();
    });
    await screen.findByText(/^Pedido (aceito|recusado)/);
    expect(calls.decideRequest).toHaveBeenCalledOnce();
    expect(screen.queryByText('Este pedido já teve resposta.')).toBeNull();
  });

  it('[RF-TAR-ESTRELA-005] C01 a double click redeems once', async () => {
    const state = createFakeTasksState();
    state.stars.accounts.set('lia', { ...state.stars.accounts.get('lia')!, total: 30 });
    const { calls } = await renderTasks('/tasks/rewards?member=lia', { state });
    await use('Sorvete no parque', 'Resgatar');
    const button = within(await dialog('Resgatar para Lia?')).getByRole('button', { name: 'Resgatar' });
    act(() => {
      button.click();
      button.click();
    });
    await screen.findByText('Resgate feito. Lia ficou com 20 estrelas.');
    expect(calls.redeemReward).toHaveBeenCalledOnce();
    expect(state.stars.accounts.get('lia')?.total).toBe(20);
  });

  it('[RF-TAR-ESTRELA-005] C04 says how many are missing, and does not offer it', async () => {
    await renderTasks('/tasks/rewards?member=lia');
    expect(await foot('Passeio no zoológico')).toBe('Faltam 48 estrelasResgatar');
    expect(within(await card('Passeio no zoológico')).getByRole<HTMLButtonElement>('button', { name: 'Resgatar' }).disabled).toBe(true);
  });

  it('[RF-TAR-ESTRELA-005] C05 the balance changed on another device: says it, and nothing is spent', async () => {
    const state = createFakeTasksState();
    await renderTasks('/tasks/rewards?member=lia', { state });
    await use('Sorvete no parque', 'Resgatar');
    state.stars.accounts.set('lia', { ...state.stars.accounts.get('lia')!, total: 2 });
    await inDialog('Resgatar para Lia?', 'Resgatar');
    await screen.findByText('Lia usou estrelas em outro aparelho e agora tem 2. Faltam 8 para “Sorvete no parque”. Nada foi descontado.');
    await inDialog('As estrelas não dão mais', 'Entendi');
    expect(await foot('Sorvete no parque')).toBe('Faltam 8 estrelasResgatar');
  });

  it('[RF-TAR-ESTRELA-005] C05 says the balance of the refusal, even with the reading still behind', async () => {
    const { calls } = await renderTasks('/tasks/rewards?member=lia', { gateway: { redeemReward: async () => { throw new TaskRefusedError('notEnoughStars', undefined, 2); } } });
    await use('Sorvete no parque', 'Resgatar');
    await inDialog('Resgatar para Lia?', 'Resgatar');
    await screen.findByText('Lia usou estrelas em outro aparelho e agora tem 2. Faltam 8 para “Sorvete no parque”. Nada foi descontado.');
    expect(calls.redeemReward).toHaveBeenCalledOnce();
  });

  it('[RF-TAR-ESTRELA-005] C01 the redemption is for whom it was opened, also when somebody else answers the request meanwhile', async () => {
    const state = createFakeTasksState('request');
    state.stars.accounts.set('theo', { ...state.stars.accounts.get('theo')!, total: 30 });
    const { calls, queryClient } = await renderTasks('/tasks/rewards?requests=1', { state });
    await use('Sorvete no parque', 'Resgatar');
    await dialog('Resgatar para Theo?');
    state.stars.requests.clear();
    await act(() => queryClient.invalidateQueries());
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'Pedidos', hidden: true })).toBeNull());
    await inDialog('Resgatar para Theo?', 'Resgatar');
    await waitFor(() => expect(calls.redeemReward).toHaveBeenCalledWith(expect.objectContaining({ memberId: 'theo' })));
  });

  it('[RF-TAR-ESTRELA-005] C05 the cost changed meanwhile: shows the new one instead of spending more', async () => {
    const state = createFakeTasksState();
    await renderTasks('/tasks/rewards?member=lia', { state });
    await use('Sorvete no parque', 'Resgatar');
    state.stars.rewards.set('r-sorvete', { ...state.stars.rewards.get('r-sorvete')!, cost: 11, version: 2 });
    await inDialog('Resgatar para Lia?', 'Resgatar');
    await screen.findByText('O custo desta recompensa mudou. Confira antes de continuar.');
    await waitFor(async () => expect((await card('Sorvete no parque')).textContent).toContain('11'));
    expect(state.stars.accounts.get('lia')?.total).toBe(12);
  });

  it('[RF-TAR-ESTRELA-005] C05 the reward stopped being for the member meanwhile: says so and spends nothing', async () => {
    const state = createFakeTasksState();
    await renderTasks('/tasks/rewards?member=lia', { state });
    await use('Sorvete no parque', 'Resgatar');
    state.stars.rewards.set('r-sorvete', { ...state.stars.rewards.get('r-sorvete')!, memberIds: ['theo'], version: 2 });
    await inDialog('Resgatar para Lia?', 'Resgatar');
    await screen.findByText('Os membros desta recompensa mudaram. Confira antes de continuar.');
    expect(state.stars.accounts.get('lia')?.total).toBe(12);
  });

  it('one that is not for the member is there to be changed, not redeemed', async () => {
    await renderTasks('/tasks/rewards?member=marina');
    expect(await foot('Sorvete no parque')).toBeUndefined();
    expect(await foot('Passeio no zoológico')).toBe('Faltam 56 estrelasResgatar');
  });
});
