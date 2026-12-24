import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const marina = PEOPLE.marina.userId;
const lia = PEOPLE.lia.userId;

describe('the tools of each role, with the real services', () => {
  it('[RF-IA-FERRAMENTAS-004] C01 Membro não vê ferramentas de administrador', async () => {
    const world = await makeWorld(new ScriptedModel(say('Oi, Marina!')));
    await world.send('oi', marina);
    const offered = world.model.requests.at(-1)?.tools.map(({ name }) => name) ?? [];
    for (const name of ['create_invite', 'rename_family', 'promote_member_to_admin', 'revoke_admin_role']) expect(offered, name).not.toContain(name);
    expect(offered).toEqual(expect.arrayContaining(['add_dependent_member', 'remove_member', 'cancel_invite']));
  });

  it('[RF-IA-FERRAMENTAS-004] C02 Dependente com conta', async () => {
    const world = await makeWorld(new ScriptedModel());
    world.model.add(say('Oi, Lia!'));
    await world.send('oi', lia);
    const offered = world.model.requests.at(-1)?.tools.map(({ name }) => name);
    expect(offered).toEqual(expect.arrayContaining(['record_progress', 'list_family_members']));
    expect(offered).not.toEqual(expect.arrayContaining(['remove_member']));
    expect(offered).not.toEqual(expect.arrayContaining(['rename_family']));
  });

  it('[RF-IA-FERRAMENTAS-004] C03 Mudança de papel durante a conversa', async () => {
    const world = await makeWorld(new ScriptedModel());
    const offered = () => world.model.requests.at(-1)?.tools.map(({ name }) => name);
    world.model.add(say('Oi, Marina!'));
    const { events } = await world.send('oi', marina);
    expect(offered()).not.toContain('rename_family');

    world.model.add(call('promote_member_to_admin', { memberId: world.family.marinaId }));
    expect(await world.touch(cardOf((await world.send('marina agora é admin', guilherme)).events).pendingActionId, 'confirm', guilherme)).toBe('confirmed');

    world.model.add(say('Agora você pode.'));
    await world.send({ text: 'e agora?', conversationId: conversationOf(events) }, marina);
    expect(offered()).toContain('rename_family');
  });
});
