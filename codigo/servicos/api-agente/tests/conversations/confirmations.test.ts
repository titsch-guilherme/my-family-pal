import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const marina = PEOPLE.marina.userId;

const invited = async () => {
  const world = await makeWorld(new ScriptedModel());
  const { inviteId } = await world.identity.commands.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: world.family.familyId, invitedName: 'Pedro' });
  await world.identity.sync();
  const pending = async () => (await world.identity.read<{ items: unknown[] }>(PEOPLE.guilherme, 'ListPendingInvites', { familyId: world.family.familyId })).items.length;
  const statusOf = (memberId: string) => world.identity.commands.member(world.family.familyId, memberId)?.status;
  const propose = async (text = 'cancela o convite do pedro') => {
    world.model.add(call('cancel_invite', { inviteId }));
    return (await world.send(text, guilherme)).events;
  };
  return { ...world, inviteId, pending, statusOf, propose };
};

describe('actions confirmed by touch, with the real services', () => {
  it('[RF-IA-LIMITES-001] C02 Identidade visível na confirmação', async () => {
    const world = await invited();
    expect(cardOf(await world.propose())).toMatchObject({ actor: 'Guilherme Silva', titleParams: { name: 'Pedro' } });
  });

  it('[RF-IA-LIMITES-004] C01 Ação sem confirmação', async () => {
    const world = await invited();
    world.model.add(call('add_dependent_member', { displayName: 'Theo' }), say('Pronto.'));
    const { events } = await world.send('adiciona o theo, meu filho', marina);
    expect(cardOf(events)).toMatchObject({ type: 'result_card', title: 'Theo' });
    const { items } = await world.identity.read<{ items: Array<{ displayName: string; kind: string }> }>(PEOPLE.guilherme, 'ListFamilyMembers', { familyId: world.family.familyId });
    expect(items).toContainEqual(expect.objectContaining({ displayName: 'Theo', kind: 'dependent' }));
  });

  it('[RF-IA-LIMITES-004] C02 Confirmação simples', async () => {
    const world = await invited();
    const card = cardOf(await world.propose());
    expect(card).toMatchObject({ level: 'simple', state: 'pending' });
    expect(await world.pending()).toBe(1);
  });

  it('[RF-IA-LIMITES-004] C03 Confirmação reforçada', async () => {
    const world = await invited();
    world.model.add(call('remove_member', { memberId: world.family.marinaId }));
    const card = cardOf((await world.send('remove a marina', guilherme)).events);
    expect(card).toMatchObject({ level: 'reinforced', titleParams: { name: 'Marina' } });
    expect(world.statusOf(world.family.marinaId)).toBe('active');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(world.statusOf(world.family.marinaId)).not.toBe('active');
  });

  it('[RF-IA-LIMITES-004] C05 O resumo é do sistema', async () => {
    const world = await invited();
    world.model.add({ ...call('cancel_invite', { inviteId: world.inviteId }), deltas: ['Vou renovar o convite da Ana.'] });
    expect(cardOf((await world.send('renova o convite', guilherme)).events)).toMatchObject({ titleKey: 'assistant.confirm.title.cancelInvite', titleParams: { name: 'Pedro' } });
  });

  it('[RF-IA-LIMITES-005] C01 Confirmação por botão', async () => {
    const world = await invited();
    const events = await world.propose();
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await world.pending()).toBe(0);
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts).toMatchObject([{ state: 'confirmed' }]);
  });

  it('tells the model that what the person confirmed with a touch is done, and lets it say so (DIV-2833)', async () => {
    const world = await invited();
    const events = await world.propose();
    await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme);
    world.model.add(say('Sim, o convite foi cancelado.'), say('Sim.'));
    const answer = await world.send({ conversationId: conversationOf(events), text: 'você cancelou?' }, guilherme);
    expect(world.model.requests.at(-1)?.messages.map((each) => (each.role === 'assistant' ? JSON.stringify(each.blocks) : ''))).toContainEqual(expect.stringContaining(JSON.stringify('"state":"done"').slice(1, -1)));
    expect(answer.events.at(-1)?.type).toBe('message.completed');
  });

  it('[RF-IA-LIMITES-005] C02 Resposta em texto não confirma', async () => {
    const world = await invited();
    const first = await world.propose();
    world.model.add(call('cancel_invite', { inviteId: world.inviteId }));
    const second = (await world.send({ conversationId: conversationOf(first), text: 'sim, pode' }, guilherme)).events;
    expect(cardOf(second)).toMatchObject({ state: 'pending' });
    expect(cardOf(second).pendingActionId).not.toBe(cardOf(first).pendingActionId);
    expect(await world.pending()).toBe(1);
    // The model knows the card was never touched.
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('superseded');
  });

  it('[RF-IA-LIMITES-005] C03 Confirmação expira', async () => {
    const world = await invited();
    const events = await world.propose();
    world.wait(5 * 60_000);
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('expired');
    expect(await world.pending()).toBe(1);
  });

  it('[RF-IA-LIMITES-005] C04 Outro pedido cancela a confirmação', async () => {
    const world = await invited();
    const events = await world.propose();
    world.model.add(say('Três pessoas.'));
    await world.send({ conversationId: conversationOf(events), text: 'quantos somos?' }, guilherme);
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('cancelled');
    expect(await world.pending()).toBe(1);
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts).toMatchObject([{ state: 'superseded' }]);
  });

  it('[RF-IA-LIMITES-005] C05 Toque repetido', async () => {
    const world = await invited();
    const { pendingActionId } = cardOf(await world.propose());
    await Promise.all([world.touch(pendingActionId, 'confirm', guilherme), world.touch(pendingActionId, 'confirm', guilherme)]);
    expect(await world.touch(pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(world.lookups().filter(({ query }) => query === 'RevokeInvite')).toEqual([{ query: 'RevokeInvite', status: 200 }]);
  });

  it('[RF-IA-LIMITES-005] C06 Cancelar', async () => {
    const world = await invited();
    const events = await world.propose();
    expect(await world.touch(cardOf(events).pendingActionId, 'reject', guilherme)).toBe('cancelled');
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('cancelled');
    expect(await world.pending()).toBe(1);
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts).toMatchObject([{ state: 'cancelled' }]);
  });

  it('[RF-IA-LIMITES-010] C02 Papel muda entre o resumo e a confirmação', async () => {
    const world = await invited();
    const { familyId, marinaId } = world.family;
    const setRole = (role: string) => world.identity.commands.ok(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role });
    await setRole('admin');
    await world.identity.sync();
    world.model.add(call('cancel_invite', { inviteId: world.inviteId }));
    const { events } = await world.send('cancela o convite do pedro', marina);
    await setRole('member');
    await world.identity.sync();
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', marina)).toBe('failed');
    expect(await world.pending()).toBe(1);
    expect((await world.read(conversationOf(events), marina)).messages[1].parts.at(-1)).toMatchObject({ messageKey: 'assistant.error.permission' });
  });

  it('[RF-IA-LIMITES-011] C01 Muitas alterações em um pedido', async () => {
    const world = await invited();
    const { family, identity } = world;
    const inviteIds = [world.inviteId];
    for (const invitedName of ['Ana', 'Bia', 'Caio', 'Davi', 'Eva']) {
      inviteIds.push((await identity.commands.ok<{ inviteId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId: family.familyId, invitedName })).inviteId);
    }
    await identity.sync();
    world.model.add({ calls: inviteIds.map((inviteId) => ['cancel_invite', { inviteId }] as const) });
    const card = cardOf((await world.send('cancela todos os convites', guilherme)).events);
    expect(card.details).toHaveLength(6);
    expect(card.details).toContainEqual({ labelKey: 'assistant.confirm.label.change', value: 'Cancelar o convite de Davi' });
    expect(await world.pending()).toBe(6);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await world.pending()).toBe(0);
  });

  it('[RF-IA-LIMITES-011] C03 Falha no meio do lote', async () => {
    const world = await invited();
    const { familyId, marinaId } = world.family;
    world.model.add({ calls: [['cancel_invite', { inviteId: world.inviteId }], ['promote_member_to_admin', { memberId: marinaId }], ['rename_family', { name: 'Os Silva' }]] });
    const { events } = await world.send('cancela o convite, promove a marina e muda o nome da família', guilherme);
    // Marina leaves between the card and the touch: the second change is refused.
    await world.identity.commands.ok(PEOPLE.guilherme, 'RemoveMember', { familyId, memberId: marinaId });
    await world.identity.sync();
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('failed');
    expect(await world.pending()).toBe(0);
    expect((await world.identity.read<{ name: string }>(PEOPLE.guilherme, 'GetFamily', { familyId })).name).not.toBe('Os Silva');
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts).toMatchObject([
      { state: 'confirmed' },
      { type: 'result_card', title: 'Cancelar o convite de Pedro' },
      { type: 'notice', params: { item: 'Tornar Marina administrador' } },
      { type: 'notice', params: { item: expect.stringMatching(/^Renomear a família: .+ → Os Silva$/) } },
    ]);
  });

  it('[RF-IA-LIMITES-008] C01 Registro de command', async () => {
    const world = await invited();
    const { pendingActionId } = cardOf(await world.propose());
    await world.touch(pendingActionId, 'confirm', guilherme);
    // Marina is not an administrator: refused before there is a card, and on record too.
    world.model.add(call('remove_member', { memberId: world.family.guilhermeId }), say('Você não tem permissão.'));
    await world.send('remove o guilherme da família', marina);
    expect(world.actions.all).toMatchObject([
      { actionId: `${pendingActionId}-01`, tool: 'cancel_invite', summary: 'Cancelar o convite de Pedro', requestedBy: 'Guilherme Silva', familyId: world.family.familyId, confirmation: 'confirmed', outcome: 'done' },
      { tool: 'remove_member', outcome: 'declined' },
    ]);
  });

  it('[RF-IA-LIMITES-008] C02 Consultas a dados sensíveis', async () => {
    const world = await invited();
    const { liaId } = world.family;
    world.model.add(call('get_dietary_restrictions', { memberId: liaId }), say('Nenhuma.'));
    await world.send('a lia tem alguma restrição?', guilherme);
    expect(world.actions.all).toMatchObject([{ kind: 'lookup', tool: 'get_dietary_restrictions', targetMemberId: liaId, requestedBy: 'Guilherme Silva' }]);
    expect(world.actions.all[0]).not.toHaveProperty('summary');
  });

  it('[RF-IA-LIMITES-008] C03 Registro que não se apaga com a conversa', async () => {
    const world = await invited();
    const { liaId } = world.family;
    world.model.add(call('update_member_name', { memberId: liaId, displayName: 'Lia Maria' }), say('Pronto.'));
    const { events } = await world.send('a lia agora é lia maria', marina);
    await world.post('DeleteConversation', { conversationId: conversationOf(events) }, marina);
    expect((await world.actionsOf(marina)).items).toHaveLength(1);
    // Guilherme is responsible for Lia too, by the real family service.
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ tool: 'update_member_name', target: { memberId: liaId }, requestedBy: expect.any(String) as string }]);
  });

  it('the other actions of the family go through the real service after the touch', async () => {
    const world = await invited();
    const { familyId, marinaId, liaId } = world.family;
    const confirm = async (tool: string, args: object) => {
      world.model.add(call(tool, args));
      return world.touch(cardOf((await world.send('faz isso', guilherme)).events).pendingActionId, 'confirm', guilherme);
    };
    expect(await confirm('rename_family', { name: 'Os Silva' })).toBe('confirmed');
    expect(await confirm('promote_member_to_admin', { memberId: marinaId })).toBe('confirmed');
    expect(await confirm('convert_dependent_to_adult', { memberId: liaId })).toBe('confirmed');
    expect(await confirm('leave_family', {})).toBe('confirmed');
    const { items } = await world.identity.read<{ items: Array<{ memberId: string; kind: string; role: string }> }>(PEOPLE.marina, 'ListFamilyMembers', { familyId });
    expect(items.find(({ memberId }) => memberId === marinaId)).toMatchObject({ role: 'admin' });
    expect(items.find(({ memberId }) => memberId === liaId)).toMatchObject({ kind: 'adult' });
    expect((await world.identity.read<{ name: string }>(PEOPLE.marina, 'GetFamily', { familyId })).name).toBe('Os Silva');
  });
});
