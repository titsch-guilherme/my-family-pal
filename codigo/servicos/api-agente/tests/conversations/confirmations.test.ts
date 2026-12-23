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
});
