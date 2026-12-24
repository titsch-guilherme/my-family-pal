// @vitest-environment jsdom
// Mocked cases of the history (RF-IA-CONVERSA-009) and of the confirmation cards (RF-IA-LIMITES-005, -010, -011).
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AssistantAction } from '../src/domain/assistant-gateway.ts';
import type { ConfirmationPart, Conversation, MessagePart } from '../src/domain/conversation.ts';
import { button, DONE, field, open, says, ScriptedGateway, send, STARTED } from './harness.tsx';

const minutes = (count: number) => new Date(Date.now() + count * 60_000).toISOString();
const card = (more: Partial<ConfirmationPart> = {}): ConfirmationPart => ({
  type: 'confirmation',
  pendingActionId: 'p1',
  level: 'simple',
  titleKey: 'assistant.confirm.title.cancelInvite',
  titleParams: { name: 'Pedro' },
  details: [{ labelKey: 'assistant.confirm.label.who', value: 'Pedro' }],
  confirmLabelKey: 'assistant.confirm.confirm',
  actor: 'Guilherme',
  state: 'pending',
  expiresAt: minutes(5),
  ...more,
});
const removal = card({
  level: 'reinforced',
  titleKey: 'assistant.confirm.title.removeMember',
  titleParams: { name: 'Marina' },
  consequenceKey: 'assistant.confirm.irreversible',
  confirmLabelKey: 'assistant.confirm.removeMember',
});
const withCard = (part: MessagePart, ...after: readonly MessagePart[]): Conversation => ({
  conversationId: 'c1',
  messages: [
    { messageId: 'q', role: 'user', state: 'complete', parts: [{ type: 'text', text: 'cancela o convite do pedro' }] },
    { messageId: 'a', role: 'assistant', state: 'complete', parts: [part, ...after] },
  ],
});
const click = (name: string) => act(async () => void fireEvent.click(button(name)));

const history = () => {
  const gateway = new ScriptedGateway();
  gateway.history = [
    { conversationId: 'c1', title: 'Convite do Pedro', updatedAt: new Date().toISOString() },
    { conversationId: 'c2', title: 'Creme de abóbora', updatedAt: '2025-11-28T12:00:00Z' },
  ];
  gateway.stored = withCard(card({ state: 'expired' }));
  return gateway;
};
const openHistory = (gateway = history()) => open(gateway, undefined, '/assistant/conversations');

describe('RF-IA-CONVERSA-009 Histórico de conversas', () => {
  it('[RF-IA-CONVERSA-009] C01 Lista de conversas: título e data, na ordem do serviço', async () => {
    await open(history());
    await act(async () => void fireEvent.click(screen.getByRole('link', { name: 'Conversas' })));
    const rows = (await screen.findAllByRole('listitem')).filter((row) => within(row).queryAllByRole('button').length > 0);
    expect(rows.map((row) => row.querySelector('.mfp-list-item__title')?.textContent)).toEqual(['Convite do Pedro', 'Creme de abóbora']);
    expect(rows[0]?.textContent).toMatch(/Hoje, \d\d:\d\d/);
    expect(rows[1]?.textContent).toContain('28 nov');
  });
  it('[RF-IA-CONVERSA-009] C02 Histórico privado e C07 Retenção: a tela diz quem vê e até quando', async () => {
    await openHistory();
    expect(await screen.findByText('Só você vê suas conversas. Elas são apagadas depois de 90 dias sem mensagens novas.')).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-009] C03 Retomar uma conversa: mensagens e cartões, sem botão de confirmar', async () => {
    const gateway = await openHistory();
    await act(async () => void fireEvent.click(await screen.findByRole('button', { name: /^Convite do Pedro/ })));
    expect(await screen.findByText('cancela o convite do pedro')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cancelar o convite de Pedro' })).toBeTruthy();
    expect(screen.getByText('Esta confirmação expirou')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    await send('e agora?');
    expect(gateway.requests).toMatchObject([{ conversationId: 'c1', text: 'e agora?' }]);
    await act(async () => void fireEvent.click(screen.getByRole('link', { name: 'Voltar' })));
    expect(screen.getByRole('heading', { name: 'Conversas' })).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-009] C04 Nova conversa: vazia, com as sugestões', async () => {
    await open(history(), withCard(card()));
    await act(async () => void fireEvent.click(screen.getByRole('link', { name: 'Conversas' })));
    await click('Nova conversa');
    expect(await screen.findByText('Como posso ajudar hoje?')).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Convidar alguém' })).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-009] C05 Apagar uma conversa: só depois de "Apagar", e ela sai da lista e da tela', async () => {
    const gateway = await open(history(), withCard(card()));
    await act(async () => void fireEvent.click(screen.getByRole('link', { name: 'Conversas' })));
    const row = (await screen.findAllByRole('listitem'))[0]!;
    await act(async () => void fireEvent.click(within(row).getByRole('button', { name: 'Apagar conversa' })));
    const dialog = screen.getByRole('alertdialog', { name: 'Apagar esta conversa?' });
    expect(gateway.history).toHaveLength(2);
    await act(async () => void fireEvent.click(within(dialog).getByRole('button', { name: 'Apagar' })));
    expect(await screen.findByText('Conversa apagada')).toBeTruthy();
    expect(screen.queryByText('Convite do Pedro')).toBeNull();
    expect(screen.getByText('Creme de abóbora')).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole('link', { name: 'Voltar' })));
    expect(screen.getByText('Como posso ajudar hoje?')).toBeTruthy();
  });
  it('[RF-IA-CONVERSA-009] C06 Apagar todas as conversas: a lista fica vazia', async () => {
    const gateway = await openHistory();
    await act(async () => void fireEvent.click(await screen.findByRole('button', { name: 'Apagar todas as conversas' })));
    await click('Apagar tudo');
    expect(await screen.findByText('Nenhuma conversa guardada')).toBeTruthy();
    expect(gateway.history).toEqual([]);
  });
  it('keeps the list when the service does not delete', async () => {
    const gateway = history();
    gateway.deleteAllConversations = () => Promise.reject(new Error('503'));
    await openHistory(gateway);
    await act(async () => void fireEvent.click(await screen.findByRole('button', { name: 'Apagar todas as conversas' })));
    await click('Apagar tudo');
    expect(await screen.findByText('Não consegui concluir. Nada foi alterado.')).toBeTruthy();
    expect(screen.getByText('Convite do Pedro')).toBeTruthy();
  });
});

describe('RF-IA-CONVERSA-005 Resultado da ação com cartão e atalho', () => {
  const weight = (over: object = {}) =>
    ({ type: 'result_card', actionId: 'act-1', domain: 'health', title: 'Peso', meta: '62 kg · Hoje', target: { memberId: 'marina', displayName: 'Marina' }, link: { destination: 'health.progress', entityId: 'marina' }, undo: { state: 'available' }, ...over }) as const;

  it('[RF-IA-CONVERSA-005] C02 Desfazer um registro simples: de quem é, "Abrir" nos dados dela, e "Desfeito" depois do toque', async () => {
    const gateway = await open(new ScriptedGateway(), withCard(weight()));
    expect(screen.getByText('Peso · Marina')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe('/measurements?member=marina');
    await click('Desfazer');
    expect(gateway.undone).toEqual(['act-1']);
    expect(document.activeElement).toBe(screen.getByText('Desfeito').parentElement);
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Abrir' })).toBeNull();
  });

  it('sends one touch at a time, and nothing else meanwhile', async () => {
    const answer = Promise.withResolvers<'done'>();
    const gateway = new ScriptedGateway();
    gateway.undoResult = answer.promise;
    await open(gateway, withCard(weight()));
    await click('Desfazer');
    expect((button('Desfazer') as HTMLButtonElement).disabled).toBe(true);
    await click('Desfazer');
    expect(gateway.undone).toHaveLength(1);
    await act(async () => answer.resolve('done'));
    expect(screen.getByText('Desfeito')).toBeTruthy();
  });

  it('says when it was not undone, and lets the person try again', async () => {
    const gateway = new ScriptedGateway();
    gateway.undoResult = Promise.resolve('refused');
    await open(gateway, withCard(weight()));
    await click('Desfazer');
    expect(screen.getByRole('alert').textContent).toBe('Não consegui concluir. Nada foi alterado.');
    gateway.undoResult = Promise.resolve('done');
    await click('Desfazer');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Desfeito')).toBeTruthy();
  });

  it('takes the button away when the time is over', async () => {
    const gateway = new ScriptedGateway();
    gateway.undoResult = Promise.resolve('expired');
    await open(gateway, withCard(weight()));
    await click('Desfazer');
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    expect(screen.queryByText('Desfeito')).toBeNull();
    expect(screen.getByRole('link', { name: 'Abrir' })).toBeTruthy();
  });

  it('takes the button away by itself when the time ends on the screen', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await open(new ScriptedGateway(), withCard(weight({ undo: { state: 'available', until: new Date(Date.now() + 60_000).toISOString() } })));
    expect(button('Desfazer')).toBeTruthy();
    await act(async () => void vi.advanceTimersByTime(61_000));
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Abrir' })).toBeTruthy();
  });

  it('reads the conversation again when no answer comes back', async () => {
    const gateway = new ScriptedGateway();
    gateway.undo = () => Promise.reject(new Error('offline'));
    gateway.stored = withCard(weight({ undo: { state: 'done' } }));
    await open(gateway, withCard(weight()));
    await click('Desfazer');
    expect(await screen.findByText('Desfeito')).toBeTruthy();
  });
});

describe('RF-IA-LIMITES-005 Como a confirmação acontece', () => {
  it('[RF-IA-LIMITES-005] C01 Confirmação por botão: vira "Confirmada", sem botões, e a conversa é lida do serviço', async () => {
    const gateway = new ScriptedGateway();
    gateway.stored = withCard(card({ state: 'confirmed' }), { type: 'result_card', actionId: 'x', domain: 'family', title: 'Convite do Pedro', meta: 'Cancelado', link: { destination: 'family' } });
    await open(gateway, withCard(card()));
    await click('Confirmar');
    expect(gateway.decisions).toEqual([['p1', 'confirm']]);
    expect(screen.getByText('Confirmada')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('region', { name: 'Cancelar o convite de Pedro' }));
    expect(await screen.findByText('Cancelado')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe('/family');
  });
  it('[RF-IA-LIMITES-005] C03 Confirmação expira: sem botões de decisão, e "Pedir de novo" repete o pedido', async () => {
    const gateway = await open(new ScriptedGateway(), withCard(card({ expiresAt: new Date(Date.now() + 80).toISOString() })));
    expect(button('Confirmar')).toBeTruthy();
    expect(await screen.findByText('Esta confirmação expirou')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    await click('Pedir de novo');
    expect(gateway.requests).toMatchObject([{ text: 'cancela o convite do pedro', conversationId: 'c1' }]);
    expect(gateway.decisions).toEqual([]);
  });
  it('[RF-IA-LIMITES-005] C05 Toque repetido: a decisão vai uma vez só', async () => {
    const gateway = new ScriptedGateway();
    let answer = (_: 'confirmed') => {};
    gateway.resolution = new Promise((resolve) => (answer = resolve));
    await open(gateway, withCard(card()));
    const confirm = button('Confirmar');
    await act(async () => {
      fireEvent.click(confirm);
      fireEvent.click(confirm);
    });
    await act(async () => void fireEvent.click(confirm));
    expect(gateway.decisions).toHaveLength(1);
    await act(async () => answer('confirmed'));
    expect(screen.getByText('Confirmada')).toBeTruthy();
  });
  it('[RF-IA-LIMITES-005] C06 Cancelar e C04 Outro pedido cancela a confirmação', async () => {
    const gateway = new ScriptedGateway();
    gateway.resolution = Promise.resolve('cancelled');
    await open(gateway, withCard(card()));
    await click('Cancelar');
    expect(gateway.decisions).toEqual([['p1', 'reject']]);
    expect(screen.getByText('Cancelada')).toBeTruthy();
    await send('cancela o convite do pedro de novo');
    await gateway.say(STARTED, says('Confirme.'), { type: 'part.added', messageId: 'a1', partIndex: 1, part: card({ pendingActionId: 'p2' }) }, DONE, 'end');
    expect(button('Confirmar')).toBeTruthy();
    await send('deixa');
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    expect(screen.getAllByText('Cancelada')).toHaveLength(2);
  });
  it('reads the conversation again when no answer to the touch comes back', async () => {
    const gateway = new ScriptedGateway();
    gateway.decide = () => Promise.reject(new TypeError('Failed to fetch'));
    gateway.stored = withCard(card({ state: 'confirmed' }));
    await open(gateway, withCard(card()));
    await click('Confirmar');
    expect(await screen.findByText('Confirmada')).toBeTruthy();
  });
  it('names the cards of the shopping list, and opens it', async () => {
    const clear = card({ titleKey: 'shopping.clear', titleParams: {}, details: [{ labelKey: 'assistant.confirm.label.data', value: '2 comprados: Leite, Ovos' }] });
    await open(new ScriptedGateway(), withCard(clear, { type: 'result_card', actionId: 'x', domain: 'nutrition', title: 'Lista de compras', meta: 'Pão', link: { destination: 'nutrition.shopping' } }));
    expect(screen.getByRole('heading', { name: 'Limpar comprados' })).toBeTruthy();
    expect(button('Confirmar').disabled).toBe(false);
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe('/menu/shopping');
  });
  it('does not confirm what this version cannot name', async () => {
    await open(new ScriptedGateway(), withCard(card({ titleKey: 'something.new' })));
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
    expect(button('Cancelar')).toBeTruthy();
    expect(screen.queryByText('something.new')).toBeNull();
  });
});

describe('RF-IA-LIMITES-004 Níveis de confirmação', () => {
  it('[RF-IA-LIMITES-004] C02 Confirmação simples: resumo, em nome de quem, "Confirmar" e "Cancelar"', async () => {
    const gateway = await open(new ScriptedGateway(), withCard(card()));
    const region = within(screen.getByRole('region', { name: 'Cancelar o convite de Pedro' }));
    expect(region.getByText('Confirmação necessária')).toBeTruthy();
    expect(region.getByText('Quem')).toBeTruthy();
    expect(region.getByText('Em nome de Guilherme')).toBeTruthy();
    expect(region.getAllByRole('button').map((each) => each.textContent)).toEqual(['Confirmar', 'Cancelar']);
    expect(gateway.decisions).toEqual([]);
  });
  it('[RF-IA-LIMITES-004] C03 Confirmação reforçada: a consequência e o nome da ação no botão', async () => {
    await open(new ScriptedGateway(), withCard(removal));
    const region = within(screen.getByRole('region', { name: 'Remover Marina da família' }));
    expect(region.getByText('Ação que não pode ser desfeita')).toBeTruthy();
    expect(region.getByText('Isso não pode ser desfeito.')).toBeTruthy();
    expect(region.getAllByRole('button').map((each) => each.textContent)).toEqual(['Remover Marina', 'Cancelar']);
  });
});

describe('RF-IA-LIMITES-010 Permissões atuais a cada pedido', () => {
  it('[RF-IA-LIMITES-010] C02 Papel muda entre o resumo e a confirmação: o aviso de permissão', async () => {
    const gateway = new ScriptedGateway();
    gateway.resolution = Promise.resolve('failed');
    gateway.stored = withCard({ ...removal, state: 'confirmed' }, { type: 'notice', kind: 'error', messageKey: 'assistant.error.permission' });
    await open(gateway, withCard(removal));
    await click('Remover Marina');
    expect(await screen.findByText('Você não tem mais permissão para isso.')).toBeTruthy();
  });
});

describe('RF-IA-LIMITES-011 Pedidos em lote', () => {
  const changes = ['Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis'];
  const batch = card({
    titleKey: 'assistant.confirm.title.batch',
    titleParams: { count: '6' },
    details: changes.map((value) => ({ labelKey: 'assistant.confirm.label.change', value })),
  });
  it('[RF-IA-LIMITES-011] C01 Muitas alterações em um pedido: uma por linha, e nada sai antes do toque', async () => {
    const gateway = await open(new ScriptedGateway(), withCard(batch));
    const region = within(screen.getByRole('region', { name: 'Fazer 6 alterações' }));
    expect(region.getAllByRole('listitem').map((item) => item.textContent)).toEqual(changes);
    expect(gateway.decisions).toEqual([]);
  });
  it('[RF-IA-LIMITES-011] C03 Falha no meio do lote: o que foi feito e o que não foi', async () => {
    const gateway = new ScriptedGateway();
    gateway.resolution = Promise.resolve('failed');
    gateway.stored = withCard(
      { ...batch, state: 'confirmed' },
      { type: 'result_card', actionId: 'p1-1', domain: 'family', title: 'Um' },
      { type: 'notice', kind: 'error', messageKey: 'assistant.error.partial', params: { item: 'Dois' } },
    );
    await open(gateway, withCard(batch));
    await click('Confirmar');
    await waitFor(() => expect(screen.getByText('Não foi salvo: Dois')).toBeTruthy());
    expect(screen.getAllByText('Um')).toHaveLength(2);
    expect(field().disabled).toBe(false);
  });
});

describe('RF-IA-LIMITES-004 Ação que só pode ser feita na interface', () => {
  it('[RF-IA-LIMITES-004] C04 Ação que só pode ser feita na interface: o impacto e "Abrir na tela", sem confirmar nada', async () => {
    await open(new ScriptedGateway(), {
      conversationId: 'c1',
      messages: [
        {
          messageId: 'a1',
          role: 'assistant',
          state: 'complete',
          parts: [
            { type: 'text', text: 'Excluir a família apaga os dados de todos.' },
            { type: 'device_action', action: 'open_screen', labelKey: 'assistant.card.openOnScreen', link: { destination: 'family.settings' } },
          ],
        },
      ],
    });
    expect(screen.getByText('Excluir a família apaga os dados de todos.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir na tela' }).getAttribute('href')).toBe('/family');
    expect(screen.queryByRole('button', { name: 'Confirmar' })).toBeNull();
  });
});

describe('RF-IA-LIMITES-013 Tela "Ações do assistente"', () => {
  const action = (actionId: string, summary: string, more: Partial<AssistantAction> = {}): AssistantAction => ({
    actionId,
    occurredAt: '2025-11-28T12:00:00Z',
    summary,
    outcome: 'done',
    confirmation: 'none',
    ...more,
  });
  const openActions = async (...done: AssistantAction[]) => {
    const gateway = history();
    gateway.done = done;
    await openHistory(gateway);
    await act(async () => void fireEvent.click(await screen.findByRole('link', { name: 'Ações do assistente' })));
    await screen.findByText(done.length > 0 ? /^Últimos 90 dias/ : 'O assistente ainda não fez nada em seu nome');
    return (screen.queryAllByRole('listitem') as HTMLElement[]).map((row) => [...row.querySelectorAll('.mfp-list-item__title, .mfp-list-item__meta, .mfp-badge')].map((each) => each.textContent));
  };

  it('[RF-IA-LIMITES-013] C01 Minhas ações, C05 Sem valores de saúde e C07 Período', async () => {
    const rows = await openActions(action('2', 'Registrou o peso', { target: { displayName: 'Marina' } }), action('1', 'Criou o convite da Ana'));
    expect(rows).toEqual([
      ['Registrou o peso', 'Para Marina · 28 nov', 'Feita'],
      ['Criou o convite da Ana', '28 nov', 'Feita'],
    ]);
    expect(screen.getByText('Últimos 90 dias. Valores de saúde não aparecem nesta lista.')).toBeTruthy();
  });
  it('[RF-IA-LIMITES-013] C02 Resultado de cada ação e "Confirmada por você"', async () => {
    const rows = await openActions(
      action('5', 'Cancelou o convite do Pedro', { confirmation: 'confirmed' }),
      action('4', 'Remover a Marina da família', { outcome: 'declined', confirmation: 'confirmed' }),
      action('3', 'Criar o Treino de sexta', { outcome: 'failed' }),
      action('2', 'Cancelar o convite da Ana', { outcome: 'cancelled' }),
      action('1', 'Registrou o peso', { undone: true }),
    );
    expect(rows.map(([, , outcome]) => outcome)).toEqual(['Feita', 'Recusada', 'Falhou', 'Cancelada', 'Desfeita']);
    expect(rows.map(([, line]) => line?.includes('Confirmada por você'))).toEqual([true, true, false, false, false]);
  });
  it('[RF-IA-LIMITES-013] C03 Ações sobre os dependentes: o nome de quem pediu, sem dizer que quem lê confirmou', async () => {
    const rows = await openActions(action('1', 'Excluiu o registro', { target: { displayName: 'Lia' }, requestedBy: 'Marina', confirmation: 'confirmed' }));
    expect(rows).toEqual([['Excluiu o registro', 'Para Lia · 28 nov · Pedido por Marina', 'Feita']]);
  });
  it('[RF-IA-LIMITES-013] C06 Nenhuma ação', async () => {
    expect(await openActions()).toEqual([]);
    expect(screen.getByText('O assistente ainda não fez nada em seu nome')).toBeTruthy();
  });
});
