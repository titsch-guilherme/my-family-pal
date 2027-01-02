import { describe, expect, it } from 'vitest';
import type { ActionRecord } from '../../src/domain/action-record.ts';
import { MemoryActionLog } from '../../src/adapters/outbound/memory/memory-action-log.ts';
import { cardOf, conversationOf, makeChat, type Service } from '../chat.ts';
import { contractErrors } from '../contract.ts';
import { GUILHERME, KEY, NOW, as } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';

const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active' },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult', role: 'member', status: 'active' },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent', role: null, status: 'active', isGuardianOf: true },
];

const family: Service = ({ query }) => {
  if (query === 'ListFamilyMembers') return Response.json({ items: MEMBERS });
  if (query === 'GetProgressHistory') return Response.json({ items: [{ weightKg: 71.4 }] });
  return Response.json({ result: {} });
};

const refusing =
  (...names: string[]): Service =>
  (made) =>
    names.includes(made.query) ? Response.json({ code: 'forbidden' }, { status: 403 }) : family(made);

const chatWith = (steps: ConstructorParameters<typeof ScriptedModel>, service: Service = family, overrides = {}) => makeChat(new ScriptedModel(...steps), { service, ...overrides });

describe('RF-IDF-MEMBRO-010 Ações conforme papel, em todos os canais', () => {
  const remove = call('remove_member', { memberId: 'marina' });

  it('[RF-IDF-MEMBRO-010] C02 Servidor recusa mesmo sem a interface: a member who asks to remove another adult gets no card', async () => {
    const chat = await chatWith([remove, say('Só quem administra pode.')], family, { members: { read: () => Promise.resolve({ ...GUILHERME, role: 'member' }) } });
    const { events } = await chat.send('remove a marina');
    expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
    expect(chat.calls.map(({ query }) => query)).not.toContain('RemoveMember');
    expect(chat.actions.all).toMatchObject([{ tool: 'remove_member', outcome: 'declined' }]);
  });

  it('[RF-IDF-MEMBRO-010] C02 Servidor recusa mesmo sem a interface: no longer an administrator when the card is touched', async () => {
    const chat = await chatWith([remove], refusing('RemoveMember'));
    const { events } = await chat.send('remove a marina');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('failed');
    expect(chat.actions.all).toMatchObject([{ tool: 'remove_member', outcome: 'declined' }]);
  });
});

describe('RF-IA-LIMITES-008 Auditoria das ações do assistente', () => {
  it('[RF-IA-LIMITES-008] C01 Registro de command', async () => {
    const chat = await chatWith([call('remove_member', { memberId: 'marina' })]);
    const { events } = await chat.send('remove a marina');
    expect(chat.actions.all).toEqual([]);
    const { pendingActionId } = cardOf(events);
    await chat.touch(pendingActionId);
    expect(chat.actions.all).toEqual([
      {
        actionId: `${pendingActionId}-01`,
        channel: 'assistant',
        kind: 'change',
        occurredAt: NOW.toISOString(),
        userId: 'guilherme',
        requestedBy: 'Guilherme',
        familyId: 'fam-1',
        conversationId: conversationOf(events),
        tool: 'remove_member',
        targetMemberId: 'marina',
        targetName: 'Marina',
        summary: 'Remover Marina da família',
        level: 'reinforced',
        confirmation: 'confirmed',
        confirmedAt: NOW.toISOString(),
        outcome: 'done',
      },
    ]);
  });

  it('[RF-IA-LIMITES-008] C01 Registro de command: sem confirmação, recusado, com erro e cancelado', async () => {
    const outcomes = async (service: Service, ...steps: ConstructorParameters<typeof ScriptedModel>) => {
      const chat = await chatWith(steps, service);
      const { events } = await chat.send('faz isso');
      return { chat, events, records: () => chat.actions.all.map(({ tool, outcome, confirmation }) => ({ tool, outcome, confirmation })) };
    };
    const add = call('add_dependent_member', { displayName: 'Theo' });
    const made = await outcomes(family, add, say('Pronto.'));
    expect(made.records()).toEqual([{ tool: 'add_dependent_member', outcome: 'done', confirmation: 'none' }]);
    expect(cardOf(made.events).actionId).toBe(made.chat.actions.all[0]?.actionId);

    expect((await outcomes(refusing('AddDependent'), add, say('Você não pode.'))).records()).toMatchObject([{ outcome: 'declined' }]);
    expect((await outcomes(({ query }) => new Response(null, { status: query === 'AddDependent' ? 503 : 200 }), add)).records()).toMatchObject([{ outcome: 'failed' }]);
    // Refused before the card: on record, without a line to show.
    expect((await outcomes(refusing('ListFamilyMembers'), call('remove_member', { memberId: 'marina' }), say('Você não pode.'))).records()).toEqual([{ tool: 'remove_member', outcome: 'declined', confirmation: 'none' }]);

    const cancelled = await outcomes(family, call('remove_member', { memberId: 'marina' }));
    await cancelled.chat.touch(cardOf(cancelled.events).pendingActionId, 'reject');
    expect(cancelled.records()).toEqual([{ tool: 'remove_member', outcome: 'cancelled', confirmation: 'none' }]);
  });

  it('in a list, what was not sent after the first failure is not on record', async () => {
    const chat = await chatWith([{ calls: [['rename_family', { name: 'Os Silva' }], ['remove_member', { memberId: 'marina' }], ['promote_member_to_admin', { memberId: 'marina' }]] }], refusing('RemoveMember'));
    const { events } = await chat.send('faz tudo');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('failed');
    expect(chat.actions.all.map(({ tool, outcome }) => [tool, outcome])).toEqual([
      ['rename_family', 'done'],
      ['remove_member', 'declined'],
    ]);
  });

  it('a change refused while a long list is put together is on record', async () => {
    const add = (n: number) => ['add_dependent_member', { displayName: `Dependente ${n}` }] as const;
    const chat = await chatWith([{ calls: [add(1), add(2), add(3), add(4), add(5), ['update_member_name', { memberId: 'ghost', displayName: 'Novo' }]] }, say('Não achei essa pessoa.')]);
    await chat.send('adiciona os cinco e muda o nome do fulano');
    expect(chat.actions.all).toMatchObject([{ kind: 'change', tool: 'update_member_name', targetMemberId: 'ghost', outcome: 'declined' }]);
  });

  it('what cannot be recorded does not go out', async () => {
    const down = new MemoryActionLog();
    down.write = () => Promise.reject(new Error('throttled'));
    const chat = await chatWith([call('add_dependent_member', { displayName: 'Theo' })], family, { actions: down });
    const { events } = await chat.send('adiciona o theo');
    expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.error.failed' } });
    expect(chat.calls.map(({ query }) => query)).not.toContain('AddDependent');

    const asking = await chatWith([call('get_progress_history', { memberId: 'marina', measureId: 'weight' })], family, { actions: down });
    expect((await asking.send('quanto a marina pesa?')).events.at(-1)).toMatchObject({ type: 'message.failed' });
    expect(asking.model.requests).toHaveLength(1);

    const touched = await chatWith([call('remove_member', { memberId: 'marina' })], family, { actions: down });
    const card = cardOf((await touched.send('remove a marina')).events);
    await touched.touch(card.pendingActionId);
    expect(touched.calls.map(({ query }) => query)).not.toContain('RemoveMember');
  });

  it('a result that could not be recorded is completed by the next touch, with the same key', async () => {
    let now = NOW.getTime();
    const actions = new MemoryActionLog();
    const write = actions.write.bind(actions);
    let failing = true;
    actions.write = (record) => (failing && record.outcome ? Promise.reject(new Error('throttled')) : write(record));
    const chat = await chatWith([call('remove_member', { memberId: 'marina' })], family, { actions, clock: { now: () => new Date(now) } });
    const { pendingActionId } = cardOf((await chat.send('remove a marina')).events);
    expect(await chat.touch(pendingActionId)).not.toBe('confirmed');
    expect((await chat.actionsOf()).items).toEqual([]);
    failing = false;
    now += 2 * 60_000;
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    expect((await chat.actionsOf()).items).toMatchObject([{ outcome: 'done' }]);
    const keys = chat.calls.filter(({ query }) => query === 'RemoveMember').map(({ headers }) => headers['idempotency-key']);
    expect(keys).toEqual([`agent-${pendingActionId}`, `agent-${pendingActionId}`]);
  });

  it('[RF-IA-LIMITES-008] C02 Consultas a dados sensíveis', async () => {
    const ask = (memberId?: string) => call('get_progress_history', { measureId: 'weight', ...(memberId ? { memberId } : {}) });
    const chat = await chatWith([ask(), ask('marina'), say('71,4 kg.')]);
    await chat.send('quanto a marina pesa?');
    expect(chat.actions.all).toHaveLength(1);
    expect(chat.actions.all[0]).toMatchObject({ kind: 'lookup', tool: 'get_progress_history', targetMemberId: 'marina', requestedBy: 'Guilherme', outcome: 'done' });
    // With the decimals: the ids are random and may carry a 71.
    expect(JSON.stringify(chat.actions.all)).not.toMatch(/71[.,]4/);
    // Not an action: the screen does not list it.
    expect((await chat.actionsOf()).items).toEqual([]);
  });

  it('a read by the id of a thing is on record when the thing is of someone else', async () => {
    const chat = await chatWith([call('get_goal', { goalId: 'g-1' }), say('Emagrecer.')], ({ query }) => Response.json(query === 'GetGoal' ? { goalId: 'g-1', memberId: 'marina' } : {}));
    await chat.send('qual é essa meta?');
    expect(chat.actions.all).toMatchObject([{ kind: 'lookup', tool: 'get_goal', targetMemberId: 'marina' }]);
  });

  it('[RF-IA-LIMITES-008] C03 Registro que não se apaga com a conversa', async () => {
    const chat = await chatWith([call('add_dependent_member', { displayName: 'Theo' }), say('Pronto.')]);
    await chat.send('adiciona o theo');
    await chat.post('DeleteAllConversations', {}, 'guilherme');
    expect(await chat.list()).toEqual([]);
    expect((await chat.actionsOf()).items).toHaveLength(1);
  });
});

const at = (day: number, over: Partial<ActionRecord> = {}): ActionRecord => {
  const occurredAt = new Date(NOW.getTime() - day * 24 * 60 * 60_000).toISOString();
  return {
    actionId: `A${occurredAt.replace(/\D/g, '')}`,
    channel: 'assistant',
    kind: 'change',
    occurredAt,
    userId: 'guilherme',
    requestedBy: 'Guilherme',
    familyId: 'fam-1',
    conversationId: 'c',
    tool: 'rename_family',
    summary: 'Renomear a família',
    confirmation: 'confirmed',
    outcome: 'done',
    ...over,
  };
};

const listed = async (records: readonly ActionRecord[], overrides = {}) => {
  const chat = await chatWith([], family, overrides);
  for (const record of records) await chat.actions.write(record);
  return chat;
};

describe('RF-IA-LIMITES-013 Ações do assistente', () => {
  it('[RF-IA-LIMITES-013] C02 Resultado de cada ação', async () => {
    const outcomes = ['done', 'declined', 'failed', 'cancelled'] as const;
    // The last one went out and nobody knows how it ended: no result to show.
    const chat = await listed([...outcomes.map((outcome, day) => at(day, { outcome })), (({ outcome: _none, ...sent }) => sent)(at(5))]);
    const page = await chat.actionsOf();
    expect(page.items.map(({ outcome, confirmation }) => [outcome, confirmation])).toEqual(outcomes.map((outcome) => [outcome, 'confirmed']));
    expect(contractErrors('ListMyAssistantActions', page)).toEqual([]);
  });

  it('[RF-IA-LIMITES-013] C05 Sem valores de saúde', async () => {
    const chat = await chatWith([call('get_progress_history', { memberId: 'marina', measureId: 'weight' }), call('update_member_name', { memberId: 'lia', displayName: 'Lia Maria' }), say('Pronto.')]);
    await chat.send('vê o peso da marina e muda o nome da lia');
    const page = await chat.actionsOf();
    expect(page.items).toMatchObject([{ tool: 'update_member_name', target: { memberId: 'lia', displayName: 'Lia Maria' } }]);
    // The ids are random, and may have any digits.
    expect(JSON.stringify(page.items.map(({ actionId: _id, ...item }) => item))).not.toMatch(/71|conversationId/);
  });

  it('the dependents a person is responsible for, whoever asked; and never what another adult did', async () => {
    const lia = { targetMemberId: 'lia', targetName: 'Lia' };
    const chat = await listed([
      at(1, { userId: 'marina', requestedBy: 'Marina', ...lia }),
      at(2, { userId: 'marina', requestedBy: 'Marina' }),
      at(3, { userId: 'marina', requestedBy: 'Marina', targetMemberId: 'guilherme', targetName: 'Guilherme' }),
      at(4, lia),
      at(5, { userId: 'casey', requestedBy: 'Casey', familyId: 'fam-2', ...lia }),
    ]);
    const { items } = await chat.actionsOf();
    expect(items.map(({ requestedBy, target }) => ({ requestedBy, target }))).toEqual([
      { requestedBy: 'Marina', target: { memberId: 'lia', displayName: 'Lia' } },
      { requestedBy: undefined, target: { memberId: 'lia', displayName: 'Lia' } },
    ]);
  });

  it('a dependent, or who left the family, only sees their own', async () => {
    const own = at(1, { userId: 'lia', requestedBy: 'Lia', targetMemberId: 'lia', targetName: 'Lia' });
    const members = { read: () => Promise.resolve({ familyId: 'fam-1', memberId: 'lia', displayName: 'Lia', role: 'dependent' as const }) };
    const chat = await listed([own, at(2)], { members });
    expect((await chat.actionsOf('lia')).items).toMatchObject([{ actionId: own.actionId }]);
    expect(chat.calls).toEqual([]);
    const gone = await listed([at(1)], { members: { read: () => Promise.resolve(undefined) } });
    expect((await gone.actionsOf()).items).toHaveLength(1);
  });

  it('covers 90 days, in pages without gaps or repetition', async () => {
    const chat = await listed([1, 2, 3, 4, 89, 91].map((day) => at(day, day % 2 ? {} : { targetMemberId: 'lia', targetName: 'Lia' })));
    const seen: unknown[] = [];
    let cursor = '';
    do {
      const page = await chat.actionsOf('guilherme', `?limit=2${cursor}`);
      seen.push(...page.items.map(({ occurredAt }) => occurredAt));
      cursor = page.nextCursor ? `&cursor=${page.nextCursor}` : '';
    } while (cursor);
    expect(seen).toEqual([1, 2, 3, 4, 89].map((day) => at(day).occurredAt));
    const refused = await chat.app.inject({ url: '/agent/v1/queries/ListMyAssistantActions?cursor=%23', headers: { ...as('guilherme'), 'idempotency-key': KEY } });
    expect(refused.statusCode).toBe(400);
  });
});

describe('RF-IA-LIMITES-005 Confirmação pelo botão, e o que o modelo sabe dela', () => {
  it('[RF-IA-LIMITES-005] C01 o que foi confirmado e feito volta ao modelo com a ferramenta; o que foi recusado, só pelo cartão (DIV-2835)', async () => {
    const afterTouch = async (decision: 'confirm' | 'reject') => {
      const model = new ScriptedModel(call('remove_member', { memberId: 'marina' }), say('Certo.'));
      const chat = await makeChat(model, { service: family });
      const { events } = await chat.send('remove a marina');
      await chat.touch(cardOf(events).pendingActionId, decision);
      await chat.send({ conversationId: conversationOf(events), text: 'você removeu?' });
      return model.requests.at(-1)?.messages ?? [];
    };
    expect(await afterTouch('confirm')).toMatchObject([
      { role: 'user' },
      { role: 'assistant', blocks: [{ type: 'tool_call', id: 'before-1-0', name: 'remove_member', input: { memberId: 'marina' } }] },
      { role: 'tools', answers: [{ callId: 'before-1-0', failed: false, content: expect.stringMatching(/"done":true.*touched its button/) }] },
      { role: 'assistant', blocks: [{ type: 'text' }] },
      { role: 'user', text: 'você removeu?' },
    ]);
    expect(await afterTouch('reject')).toMatchObject([{ role: 'user' }, { role: 'assistant', blocks: [{ type: 'text' }] }, { role: 'user' }]);
  });
});
