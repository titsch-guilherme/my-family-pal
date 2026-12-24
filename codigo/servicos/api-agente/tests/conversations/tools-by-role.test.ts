import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const marina = PEOPLE.marina.userId;
const lia = PEOPLE.lia.userId;

describe('the tools of each role, with the real services', () => {
  it('a dependent with an account gets only what the contracts open to them', async () => {
    const world = await makeWorld(new ScriptedModel());
    world.model.add(say('Oi, Lia!'));
    await world.send('oi', lia);
    const offered = world.model.requests.at(-1)?.tools.map(({ name }) => name);
    expect(offered).toEqual(expect.arrayContaining(['record_progress', 'list_family_members']));
    expect(offered).not.toEqual(expect.arrayContaining(['remove_member']));
    expect(offered).not.toEqual(expect.arrayContaining(['rename_family']));
  });

  it('whoever becomes an administrator gets theirs in the next request', async () => {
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
