import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf, makeChat, textOf, type Service } from '../chat.ts';
import { streamErrors, contractErrors } from '../contract.ts';
import { NOW } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';

const MEMBERS = [
  { memberId: 'guilherme', displayName: 'Guilherme', kind: 'adult', role: 'admin', status: 'active' },
  { memberId: 'marina', displayName: 'Marina', kind: 'adult', role: 'member', status: 'active' },
  { memberId: 'lia', displayName: 'Lia', kind: 'dependent', role: null, status: 'active', hasLinkedAccount: true },
];

const family: Service = ({ query, params }) => {
  if (query === 'GetFamily') return Response.json({ name: 'Família Silva' });
  if (query === 'GetRecipe') return Response.json({ name: `Receita ${params.recipeId}` });
  if (query === 'ListPendingInvites') return Response.json({ items: [{ inviteId: 'inv-1', invitedName: 'Pedro' }] });
  if (query === 'ListFamilyMembers') return Response.json({ items: MEMBERS });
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
  it('[RF-IA-LIMITES-004] C01 Ação sem confirmação', async () => {
    const chat = await setup(new ScriptedModel({ ...call('add_dependent_member', { displayName: 'Theo' }), deltas: ['Um momento.'] }, say('Pronto.')));
    const { events } = await chat.send('adiciona o theo, meu filho');
    expect(events.flatMap(streamErrors)).toEqual([]);
    expect(chat.commands()).toMatchObject([{ query: 'AddDependent', body: { familyId: 'fam-1', displayName: 'Theo' }, headers: { 'idempotency-key': expect.stringMatching(/^agent-/) } }]);
    expect(events.at(-2)).toMatchObject({ type: 'part.added', partIndex: 2, part: { type: 'result_card', domain: 'family', title: 'Theo', meta: 'Dependente', link: { destination: 'family' } } });
    const read = await chat.read(conversationOf(events));
    expect(contractErrors('GetConversation', read)).toEqual([]);
    expect(read.messages[1].parts.map(({ type }: { type: string }) => type)).toEqual(['text', 'text', 'result_card']);
  });

  it('the same change asked twice in a request is made once', async () => {
    const add = call('add_dependent_member', { displayName: 'Theo' });
    const chat = await setup(new ScriptedModel(add, add, say('Pronto.')));
    await chat.send('adiciona o theo');
    expect(chat.commands()).toHaveLength(1);
  });

  it('after a change, a failure does not say that nothing was changed', async () => {
    const chat = await setup(new ScriptedModel(call('add_dependent_member', { displayName: 'Theo' }), call('get_family')), (made) => (made.query === 'GetFamily' ? new Response(null, { status: 503 }) : family(made)));
    const { events } = await chat.send('adiciona o theo e me diz o nome da família');
    expect(events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.attempts.title' } });
    expect((await chat.read(conversationOf(events))).messages[1].parts).toMatchObject([{ type: 'result_card' }, { type: 'notice' }]);
  });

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
      details: [
        { labelKey: 'assistant.confirm.label.who', value: 'Marina' },
        { labelKey: 'assistant.confirm.label.effect', value: 'Marina perde o acesso agora, em todos os dispositivos e no assistente.' },
        { labelKey: 'assistant.confirm.label.data', value: 'Os dados pessoais de Marina (metas, objetivos, progresso, treinos) deixam a família.' },
        { labelKey: 'assistant.confirm.label.data', value: 'As receitas que Marina criou continuam na família.' },
      ],
    });
  });

  it('the model has no way to give its own summary, or to propose who does not exist', async () => {
    const chat = await setup(new ScriptedModel(call('remove_member', { memberId: 'ghost' }), say('Não achei essa pessoa.')));
    const { events } = await chat.send('remove o fulano');
    expect(events.some(({ type }) => type === 'part.added')).toBe(false);
    expect(chat.model.requests[1]?.messages.at(-1)).toMatchObject({ answers: [{ failed: true, content: expect.stringContaining('not_found') }] });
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

  it('what was confirmed on a card gets no other card, and what was not gets one (DIV-2814)', async () => {
    const chat = await setup(new ScriptedModel(cancelInvite, cancelInvite, cancelInvite, say('Sim, o convite foi cancelado.')));
    const first = (await chat.send('cancela o convite do pedro')).events;
    const conversationId = conversationOf(first);
    const { pendingActionId } = cardOf((await chat.send({ conversationId, text: 'cadê o botão?' })).events);
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    const { events } = await chat.send({ conversationId, text: 'cancelou mesmo?' });
    expect(events.at(-1)).toMatchObject({ type: 'message.completed' });
    expect(events.some(({ type }) => type === 'part.added')).toBe(false);
    expect(chat.commands()).toHaveLength(1);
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

  it('a touch to cancel never sends out an action whose execution was lost', async () => {
    let lost = true;
    const chat = await setup(new ScriptedModel(cancelInvite), (made) => (made.body && lost ? new Promise<Response>(() => undefined) : family(made)));
    const { pendingActionId } = cardOf((await chat.send('cancela o convite do pedro')).events);
    void chat.touch(pendingActionId);
    while (chat.commands().length === 0) await new Promise(setImmediate);
    lost = false;
    chat.wait(2 * MINUTE);
    expect(await chat.touch(pendingActionId, 'reject')).toBe('request-in-progress');
    expect(chat.commands()).toHaveLength(1);
    expect(await chat.touch(pendingActionId)).toBe('confirmed');
    expect(chat.commands()).toHaveLength(2);
  });

  it('reopened after its execution was lost, the conversation does not leave the action as simply confirmed', async () => {
    let lost = true;
    const chat = await setup(new ScriptedModel(cancelInvite, say('Confira na família.')), (made) => (made.body && lost ? new Promise<Response>(() => undefined) : family(made)));
    const { events } = await chat.send('cancela o convite do pedro');
    const conversationId = conversationOf(events);
    void chat.touch(cardOf(events).pendingActionId);
    while (chat.commands().length === 0) await new Promise(setImmediate);
    expect((await chat.read(conversationId)).messages[1]).toMatchObject({ state: 'complete', parts: [{ state: 'confirmed' }] });
    chat.wait(2 * MINUTE);
    const read = await chat.read(conversationId);
    expect(contractErrors('GetConversation', read)).toEqual([]);
    expect(read.messages[1]).toMatchObject({ state: 'interrupted', parts: [{ state: 'confirmed' }] });
    expect(read.messages[1]).not.toHaveProperty('executingUntil');
    // The model does not say that it was done either.
    await chat.send({ conversationId, text: 'deu certo?' });
    expect(JSON.stringify(chat.model.requests.at(-1)?.messages)).toContain('unknown');
    // The touch sent again gets the result, and the answer is whole.
    lost = false;
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('confirmed');
    expect((await chat.read(conversationId)).messages[1]).toMatchObject({ state: 'complete', parts: [{ state: 'confirmed' }] });
  });

  it('asked while the touch is still being executed, the model does not get it as done (DIV-2833)', async () => {
    const release = Promise.withResolvers<undefined>();
    const chat = await setup(new ScriptedModel(cancelInvite, say('Ainda não sei.'), say('Sim.')), async (made) => {
      if (made.body) await release.promise;
      return family(made);
    });
    const { events } = await chat.send('cancela o convite do pedro');
    const conversationId = conversationOf(events);
    const touched = chat.touch(cardOf(events).pendingActionId);
    while (chat.commands().length === 0) await new Promise(setImmediate);
    const sent = (): string => JSON.stringify(chat.model.requests.at(-1)?.messages).replaceAll('\\', '');
    await chat.send({ conversationId, text: 'quem está na família?' });
    expect(sent()).toContain('"state":"unknown"');
    expect(sent()).not.toContain('"state":"done"');
    release.resolve(undefined);
    expect(await touched).toBe('confirmed');
    await chat.send({ conversationId, text: 'quem mais?' });
    expect(sent()).toContain('"state":"done"');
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
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('expired');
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

describe('cards of the other actions', () => {
  const proposed = async (tool: string, args: object, service: Service = family) => {
    const chat = await setup(new ScriptedModel(call(tool, args), say('Entendi.')), service);
    const { events } = await chat.send('faz isso');
    expect(events.flatMap(streamErrors)).toEqual([]);
    const refused = JSON.stringify(chat.model.requests[1]?.messages.at(-1) ?? '');
    return { chat, refused, card: events.some(({ type }) => type === 'part.added') ? cardOf(events) : undefined };
  };

  it.each([
    ['promote_member_to_admin', { memberId: 'marina' }, 'simple', 'adult.promoteTitle', 'poderá convidar e remover adultos'],
    ['unlink_dependent_account', { memberId: 'lia' }, 'simple', 'dependent.unlinkTitle', 'deixa de entrar no app com a própria conta'],
    ['convert_dependent_to_adult', { memberId: 'lia' }, 'reinforced', 'dependent.convertTitle', 'controla os próprios dados'],
    ['remove_member', { memberId: 'lia' }, 'reinforced', 'dependent.removeTitle', 'serão apagados'],
    ['rename_family', { name: 'Os Silva' }, 'simple', 'family.rename', 'Família Silva → Os Silva'],
    ['delete_recipe', { recipeId: '7' }, 'simple', 'nutrition.deleteNamed', 'Os cardápios já planejados não mudam'],
  ])('%s says what changes', async (tool, args, level, titleKey, impact) => {
    const { card } = await proposed(tool, args);
    expect(card).toMatchObject({ level, titleKey });
    expect(JSON.stringify(card?.details)).toContain(impact);
  });

  it("the workout of someone else says whose it is, and one's own does not", async () => {
    const workoutOf = (memberId: string): Service => (made) => (made.query === 'GetWorkout' ? Response.json({ name: 'Treino A', memberId }) : family(made));
    const { card } = await proposed('delete_workout', { workoutId: 'w-1' }, workoutOf('marina'));
    expect(card).toMatchObject({ target: { memberId: 'marina', displayName: 'Marina' }, titleParams: { name: 'Treino A' } });
    expect(card?.details).toContainEqual({ labelKey: 'assistant.confirm.label.who', value: 'Marina' });
    expect((await proposed('delete_workout', { workoutId: 'w-1' }, workoutOf('guilherme'))).card).not.toHaveProperty('target');
  });

  it('the role goes with the tool, and the model cannot choose another', async () => {
    const { chat, card } = await proposed('promote_member_to_admin', { memberId: 'marina' });
    expect(await chat.touch(card?.pendingActionId ?? '')).toBe('confirmed');
    expect(chat.commands()).toMatchObject([{ query: 'ChangeMemberRole', body: { familyId: 'fam-1', memberId: 'marina', role: 'admin' } }]);
    expect((await proposed('promote_member_to_admin', { memberId: 'marina', role: 'member' })).card).toBeUndefined();
  });

  it('what would change nothing, or something else, has no card and the model knows why', async () => {
    expect((await proposed('revoke_admin_role', { memberId: 'marina' })).refused).toContain('already has this role');
    expect((await proposed('convert_dependent_to_adult', { memberId: 'marina' })).refused).toContain('Only a dependent');
  });

  it('leaving is not offered when it would delete the family, or leave it without an administrator (RN-IA-LIMITES-006)', async () => {
    const withMembers = (members: readonly object[]): Service => (made) => (made.query === 'ListFamilyMembers' ? Response.json({ items: members }) : family(made));
    expect((await proposed('leave_family', {}, withMembers(MEMBERS.filter(({ memberId }) => memberId !== 'marina')))).refused).toContain('deletes the family');
    expect((await proposed('leave_family', {})).refused).toContain('only administrator');
    const admins = MEMBERS.map((member) => (member.memberId === 'marina' ? { ...member, role: 'admin' } : member));
    let members = admins;
    const { chat, card } = await proposed('leave_family', {}, (made) => withMembers(members)(made));
    expect(card).toMatchObject({ level: 'reinforced', titleParams: { family: 'Família Silva' }, confirmLabelKey: 'adult.leave' });
    // Everyone else left between the card and the touch.
    members = admins.slice(0, 1);
    expect(await chat.touch(card?.pendingActionId ?? '')).toBe('failed');
    expect(chat.commands()).toEqual([]);
  });
});

describe('RF-IA-LIMITES-011 Pedidos em lote', () => {
  const recipes = (count: number, first = 1) => ({ calls: Array.from({ length: count }, (_, index) => ['delete_recipe', { recipeId: String(first + index) }] as const) });

  it('[RF-IA-LIMITES-011] C01 Muitas alterações em um pedido', async () => {
    const chat = await setup(new ScriptedModel(recipes(12)));
    const { events } = await chat.send('apaga essas receitas');
    const card = cardOf(events);
    expect(events.flatMap(streamErrors)).toEqual([]);
    expect(card).toMatchObject({ level: 'simple', titleKey: 'assistant.confirm.title.batch', titleParams: { count: '12' } });
    expect(card.details).toHaveLength(12);
    expect(card.details).toContainEqual({ labelKey: 'assistant.confirm.label.change', value: 'Excluir “Receita 3”' });
    expect(chat.commands()).toEqual([]);
    expect(await chat.touch(card.pendingActionId)).toBe('confirmed');
    expect(chat.commands().map(({ body }) => (body as { recipeId: string }).recipeId)).toEqual(Array.from({ length: 12 }, (_, index) => String(index + 1)));
    expect(new Set(chat.commands().map(({ headers }) => headers['idempotency-key'])).size).toBe(12);
  });

  it('more than 5 changes are confirmed as a list, even the ones that need no confirmation alone', async () => {
    const add = (count: number) => ({ calls: Array.from({ length: count }, (_, index) => ['add_dependent_member', { displayName: `Filho ${index + 1}` }] as const) });
    const few = await setup(new ScriptedModel(add(5), say('Pronto.')));
    await few.send('adiciona os cinco');
    expect(few.commands()).toHaveLength(5);
    const many = await setup(new ScriptedModel(add(6)));
    const card = cardOf((await many.send('adiciona os seis')).events);
    expect(many.commands()).toEqual([]);
    expect(card).toMatchObject({ level: 'simple', titleParams: { count: '6' } });
    expect(card.details).toContainEqual({ labelKey: 'assistant.confirm.label.change', value: 'Adicionar dependente: Filho 6' });
    expect(await many.touch(card.pendingActionId)).toBe('confirmed');
    expect(many.commands()).toHaveLength(6);
  });

  it('every change of the request counts for the list, whatever its level alone (RN-IA-LIMITES-013)', async () => {
    const dependents = [1, 2, 3].map((n) => ['add_dependent_member', { displayName: `Filho ${n}` }] as const);
    const chat = await setup(new ScriptedModel({ calls: [...dependents, ...recipes(3).calls] }));
    const card = cardOf((await chat.send('adiciona os três e apaga as receitas')).events);
    expect(chat.commands()).toEqual([]);
    expect(card).toMatchObject({ type: 'confirmation', titleParams: { count: '6' } });
  });

  it('a list that had a problem can be proposed again without it', async () => {
    const dependents = Array.from({ length: 6 }, (_, index) => ['add_dependent_member', { displayName: `Filho ${index + 1}` }] as const);
    const chat = await setup(new ScriptedModel({ calls: [...dependents, ['remove_member', { memberId: 'ghost' }]] }, { calls: dependents }));
    expect(cardOf((await chat.send('adiciona os seis e remove o fulano')).events)).toMatchObject({ titleParams: { count: '6' } });
  });

  it('the line of a new family name says the name', async () => {
    const chat = await setup(new ScriptedModel({ calls: [['cancel_invite', { inviteId: 'inv-1' }], ['rename_family', { name: 'Os Silva' }]] }));
    expect(cardOf((await chat.send('cancela o convite e muda o nome da família')).events).details).toContainEqual({ labelKey: 'assistant.confirm.label.change', value: 'Renomear a família: Família Silva → Os Silva' });
  });

  it('a long name does not break the contract of what was not made', async () => {
    const name = 'R'.repeat(120);
    const chat = await setup(new ScriptedModel(recipes(3)), (made) => {
      if (made.query === 'GetRecipe') return Response.json({ name });
      return made.body && (made.body as { recipeId: string }).recipeId === '2' ? Response.json({}, { status: 422 }) : family(made);
    });
    const { events } = await chat.send('apaga essas receitas');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('failed');
    expect(contractErrors('GetConversation', await chat.read(conversationOf(events)))).toEqual([]);
  });

  it('a list with one reinforced action is reinforced, and the same change twice is one', async () => {
    const chat = await setup(new ScriptedModel({ calls: [['cancel_invite', { inviteId: 'inv-1' }], ['remove_member', { memberId: 'marina' }], ['cancel_invite', { inviteId: 'inv-1' }]] }));
    const card = cardOf((await chat.send('cancela o convite e remove a marina')).events);
    expect(card).toMatchObject({ level: 'reinforced', titleParams: { count: '2' }, consequenceKey: 'assistant.confirm.irreversible' });
  });

  it('a new name in a list says whose name it is', async () => {
    const rename = ['update_member_name', { memberId: 'lia', displayName: 'Nome novo' }] as const;
    const chat = await setup(new ScriptedModel({ calls: [...recipes(5).calls, rename] }));
    const card = cardOf((await chat.send('apaga as receitas e muda o nome')).events);
    expect(card.details).toContainEqual({ labelKey: 'assistant.confirm.label.change', value: 'Editar nome: Lia → Nome novo' });
    expect(chat.commands()).toEqual([]);
  });

  it('[RF-IA-LIMITES-011] C03 Falha no meio do lote', async () => {
    const chat = await setup(new ScriptedModel(recipes(6), say('Faltaram quatro.')), (made) =>
      made.body && (made.body as { recipeId: string }).recipeId === '3' ? Response.json({}, { status: 422 }) : family(made),
    );
    const { events } = await chat.send('apaga essas receitas');
    expect(await chat.touch(cardOf(events).pendingActionId)).toBe('failed');
    expect(chat.commands()).toHaveLength(3);
    const read = await chat.read(conversationOf(events));
    expect(contractErrors('GetConversation', read)).toEqual([]);
    const [, ...outcome] = read.messages[1].parts;
    expect(outcome.map((part: { type: string; title?: string; params?: { item: string } }) => part.title ?? part.params?.item)).toEqual([1, 2, 3, 4, 5, 6].map((n) => `Excluir “Receita ${n}”`));
    expect(outcome.map(({ type }: { type: string }) => type)).toEqual(['result_card', 'result_card', 'notice', 'notice', 'notice', 'notice']);
    // The model does not say that everything was done.
    await chat.send({ conversationId: conversationOf(events), text: 'deu certo?' });
    expect(JSON.stringify(chat.model.requests.at(-1)?.messages)).toContain('notDone');
  });

  it('no card while one of the changes cannot be made: the model solves it first', async () => {
    const good = ['cancel_invite', { inviteId: 'inv-1' }] as const;
    const chat = await setup(new ScriptedModel({ calls: [good, ['remove_member', { memberId: 'ghost' }]] }, { calls: [good] }));
    const { events } = await chat.send('cancela o convite e remove o fulano');
    expect(cardOf(events)).toMatchObject({ titleKey: 'assistant.confirm.title.cancelInvite' });
    expect(chat.model.requests[1]?.messages.at(-1)).toMatchObject({ answers: [{ failed: true, content: expect.stringContaining('not_executed') }, { failed: true, content: expect.stringContaining('not_found') }] });
  });

  it('more than 20 changes end the request', async () => {
    const chat = await setup(new ScriptedModel(recipes(21)));
    expect((await chat.send('apaga tudo')).events.at(-1)).toMatchObject({ type: 'message.failed', notice: { messageKey: 'assistant.attempts.title' } });
    expect(chat.calls.filter(({ query }) => query === 'GetRecipe')).toEqual([]);
  });
});
