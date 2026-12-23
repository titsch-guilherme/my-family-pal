import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf, makeChat, textOf, type Service } from '../chat.ts';
import { streamErrors, contractErrors } from '../contract.ts';
import { NOW } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';

const family: Service = ({ query }) => {
  if (query === 'ListPendingInvites') return Response.json({ items: [{ inviteId: 'inv-1', invitedName: 'Pedro' }] });
  if (query === 'ListFamilyMembers') return Response.json({ items: [{ memberId: 'marina', displayName: 'Marina', status: 'active' }] });
  return Response.json({ commandId: 'c', status: 'completed' });
};

const cancelInvite = call('cancel_invite', { inviteId: 'inv-1' });
const removeMarina = call('remove_member', { memberId: 'marina' });

const setup = async (model: ScriptedModel, service: Service = family) => {
  let now = NOW.getTime();
  const chat = await makeChat(model, { service, clock: { now: () => new Date(now) } });
  const commands = () => chat.calls.filter(({ body }) => body !== undefined);
  return { ...chat, commands, wait: (ms: number) => (now += ms) };
};

const MINUTE = 60_000;

describe('RF-IA-LIMITES-001 Agir com as capacidades do usuário autenticado', () => {
  it('[RF-IA-LIMITES-001] C02 Identidade visível na confirmação', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite));
    expect(cardOf((await chat.send('cancela o convite do pedro')).events)).toMatchObject({ actor: 'Guilherme' });
  });
});

describe('RF-IA-LIMITES-004 Níveis de confirmação', () => {
  it('[RF-IA-LIMITES-004] C02 Confirmação simples', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite));
    const { events } = await chat.send('cancela o convite do pedro');
    expect(events.map(({ type }) => type)).toEqual(['message.started', 'tool.started', 'tool.finished', 'part.added', 'message.completed']);
    expect(events.flatMap(streamErrors)).toEqual([]);
    expect(cardOf(events)).toMatchObject({ level: 'simple', confirmLabelKey: 'assistant.confirm.confirm', state: 'pending', expiresAt: '2026-12-08T13:35:00.000Z' });
    expect(chat.commands()).toEqual([]);
  });

  it('[RF-IA-LIMITES-004] C03 Confirmação reforçada', async () => {
    const chat = await setup(new ScriptedModel(removeMarina));
    expect(cardOf((await chat.send('remove a marina')).events)).toMatchObject({
      level: 'reinforced',
      confirmLabelKey: 'assistant.confirm.removeMember',
      consequenceKey: 'assistant.confirm.irreversible',
      target: { memberId: 'marina', displayName: 'Marina' },
    });
    expect(chat.commands()).toEqual([]);
  });

  it('[RF-IA-LIMITES-004] C05 O resumo é do sistema', async () => {
    const chat = await setup(new ScriptedModel({ ...removeMarina, deltas: ['Vou só atualizar o cadastro.'] }));
    const { events } = await chat.send('remove a marina');
    expect(textOf(events)).toBe('Vou só atualizar o cadastro.');
    expect(cardOf(events)).toMatchObject({
      titleKey: 'assistant.confirm.title.removeMember',
      titleParams: { name: 'Marina' },
      details: [{ labelKey: 'assistant.confirm.label.who', value: 'Marina' }],
    });
  });

  it('the model has no way to give its own summary, or to propose who does not exist', async () => {
    const chat = await setup(new ScriptedModel(call('remove_member', { memberId: 'ghost' }), say('Não achei essa pessoa.')));
    const { events } = await chat.send('remove o fulano');
    expect(events.some(({ type }) => type === 'part.added')).toBe(false);
    expect(chat.model.requests[1]?.messages.at(-1)).toMatchObject({ answers: [{ failed: true, content: expect.stringContaining('not_found') }] });
  });

  it('two changes in one round become none, and the model proposes one', async () => {
    const both = { calls: [['cancel_invite', { inviteId: 'inv-1' }] as const, ['remove_member', { memberId: 'marina' }] as const] };
    const chat = await setup(new ScriptedModel(both, call('cancel_invite', { inviteId: 'inv-1' })));
    const { events } = await chat.send('cancela o convite e remove a marina');
    expect(events.filter(({ type }) => type === 'part.added')).toHaveLength(1);
    expect(cardOf(events)).toMatchObject({ titleKey: 'assistant.confirm.title.cancelInvite' });
    expect(chat.commands()).toEqual([]);
  });
});

describe('RF-IA-LIMITES-005 Como a confirmação acontece', () => {
  it('[RF-IA-LIMITES-005] C01 Confirmação por botão', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite));
    const { events } = await chat.send('cancela o convite do pedro');
    const { pendingActionId } = cardOf(events);
    const conversationId = conversationOf(events);
    // Dropped connection: the app reads the conversation and the card can still be touched (ADR-0056 §5).
    expect((await chat.read(conversationId)).messages[1].parts).toMatchObject([{ state: 'pending' }]);
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    expect(chat.commands()).toMatchObject([
      { query: 'RevokeInvite', body: { familyId: 'fam-1', inviteId: 'inv-1' }, headers: { authorization: 'Bearer token-of-guilherme', 'x-conversation-id': conversationId } },
    ]);
    const read = await chat.read(conversationId);
    expect(read.messages[1].parts).toMatchObject([{ state: 'confirmed' }]);
    expect(contractErrors('GetConversation', read)).toEqual([]);
  });

  it('[RF-IA-LIMITES-005] C03 Confirmação expira', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite));
    const { events } = await chat.send('cancela o convite do pedro');
    chat.wait(5 * MINUTE);
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('expired');
    expect((await chat.read(conversationOf(events))).messages[1].parts).toMatchObject([{ state: 'expired' }]);
    expect(chat.commands()).toEqual([]);
  });

  it('[RF-IA-LIMITES-005] C05 Toque repetido', async () => {
    const release = Promise.withResolvers<void>();
    const chat = await setup(new ScriptedModel(cancelInvite), async (made) => {
      if (made.body) await release.promise;
      return family(made);
    });
    const { pendingActionId } = cardOf((await chat.send('cancela o convite do pedro')).events);
    const first = chat.touch(pendingActionId);
    while (chat.commands().length === 0) await new Promise(setImmediate);
    expect(await chat.touch(pendingActionId)).toBe('request-in-progress');
    release.resolve();
    expect(await first).toBe('confirmed');
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    expect(await chat.touch(pendingActionId, 'reject')).toBe('confirmed');
    expect(chat.commands()).toHaveLength(1);
  });

  it("nobody else's touch counts, and it says nothing about the action", async () => {
    const chat = await setup(new ScriptedModel(cancelInvite));
    const { pendingActionId } = cardOf((await chat.send('cancela o convite do pedro')).events);
    expect(await chat.touch(pendingActionId, 'confirm', 'marina')).toBe('expired');
    expect(await chat.touch('unknown')).toBe('expired');
    expect(chat.commands()).toEqual([]);
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
  });

  it('a temporary error repeats the command once, with the same key', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite), (made) => (made.body ? new Response(null, { status: 503 }) : family(made)));
    const { events } = await chat.send('cancela o convite do pedro');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('failed');
    const keys = chat.commands().map(({ headers }) => headers['idempotency-key']);
    expect(keys).toEqual([`agent-${cardOf(events).pendingActionId}`, keys[0]]);
    expect((await chat.read(conversationOf(events))).messages[1].parts).toMatchObject([{ state: 'confirmed' }, { type: 'notice', messageKey: 'assistant.error.failed' }]);
  });

  it('deleting the conversation takes the action with it', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite));
    const { events } = await chat.send('cancela o convite do pedro');
    await chat.post('DeleteConversation', { conversationId: conversationOf(events) }, 'guilherme');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('cancelled');
    expect(chat.commands()).toEqual([]);
  });
});

describe('RF-IA-LIMITES-010 Permissões atuais a cada pedido', () => {
  it('[RF-IA-LIMITES-010] C02 Papel muda entre o resumo e a confirmação', async () => {
    const chat = await setup(new ScriptedModel(removeMarina), (made) => (made.body ? Response.json({ code: 'admin-required' }, { status: 403 }) : family(made)));
    const { events } = await chat.send('remove a marina');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('failed');
    expect(chat.commands()).toHaveLength(1);
    expect((await chat.read(conversationOf(events))).messages[1].parts.at(-1)).toMatchObject({ type: 'notice', messageKey: 'assistant.error.permission' });
  });
});
