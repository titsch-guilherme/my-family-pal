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

describe('what the role allows is decided by the tool, and not by the model (DIV-2879)', () => {
  const FALSE_REFUSAL = 'Só um administrador da família pode renomear um membro.';
  const toldBy = (events: ReadonlyArray<{ readonly type: string }>) => events.flatMap((event) => (event.type === 'text.delta' ? [(event as unknown as { delta: string }).delta] : [])).join('');
  const nameOf = async (world: Awaited<ReturnType<typeof makeWorld>>, memberId: string) =>
    (await world.identity.read<{ items: ReadonlyArray<{ memberId: string; displayName: string }> }>(PEOPLE.guilherme, 'ListFamilyMembers', { familyId: world.family.familyId })).items.find((each) => each.memberId === memberId)?.displayName;

  /** As the model wrote it on the web, in 078d46504c. */
  const ON_THE_WEB = 'Marina, só um administrador da família pode alterar o nome de um membro. Se você quiser essa mudança, peça a um administrador da família para fazê-la.';
  const required = (world: Awaited<ReturnType<typeof makeWorld>>) => world.model.requests.map(({ mustUse }) => mustUse);

  it('[RF-IDF-MEMBRO-010] C01 a member changes the name of a dependent: the list and the change are required, before the model says anything', async () => {
    const world = await makeWorld(new ScriptedModel());
    world.model.add(call('list_family_members', {}), call('update_member_name', { memberId: world.family.liaId, displayName: 'Lia Maria' }), say('Pronto: agora é Lia Maria.'));
    const { events } = await world.send('Mude o nome da Lia para Lia Maria', marina);
    expect(toldBy(events)).toBe('Pronto: agora é Lia Maria.');
    expect(await nameOf(world, world.family.liaId)).toBe('Lia Maria');
    expect(required(world)).toEqual(['list_family_members', 'update_member_name', undefined]);
  });

  it('[RF-IDF-MEMBRO-010] C03 of another adult, it is the tool that refuses, and the person is told', async () => {
    const world = await makeWorld(new ScriptedModel());
    world.model.add(call('list_family_members', {}), call('update_member_name', { memberId: world.family.guilhermeId, displayName: 'Gui' }), say('Só um administrador da família pode mudar o nome do Guilherme.'));
    const { events } = await world.send('Mude o nome do Guilherme para Gui', marina);
    expect(toldBy(events)).toBe('Só um administrador da família pode mudar o nome do Guilherme.');
    expect(required(world)).toEqual(['list_family_members', 'update_member_name', undefined]);
    expect(await nameOf(world, world.family.guilhermeId)).toBe('Guilherme Silva');
  });

  it.each([
    ['an id that nobody has', (_guilhermeId: string) => 'Lia'],
    ['no id at all', () => undefined],
  ])('the change goes to the member the person named, with %s from the model', async (_what, idOf) => {
    const world = await makeWorld(new ScriptedModel());
    const memberId = idOf(world.family.guilhermeId);
    world.model.add(call('list_family_members', {}), call('update_member_name', { ...(memberId === undefined ? {} : { memberId }), displayName: 'Lia Maria' }), say('Pronto: agora é Lia Maria.'));
    await world.send('Mude o nome da Lia para Lia Maria', marina);
    expect(await nameOf(world, world.family.liaId)).toBe('Lia Maria');
  });

  it('of two changes in one request, an id that nobody has does not give the second name to the first member', async () => {
    const world = await makeWorld(new ScriptedModel());
    world.model.add(call('list_family_members', {}), call('update_member_name', { memberId: 'Guilherme', displayName: 'Gui' }), say('Pronto.'), say('Pronto.'), say('Pronto.'));
    await world.send('Mude o nome da Lia para Lia Maria e o do Guilherme para Gui', marina);
    expect(await nameOf(world, world.family.liaId)).not.toBe('Gui');
  });

  it('the change asked for together with the list waits for the id, and is made', async () => {
    const world = await makeWorld(new ScriptedModel());
    const list = call('list_family_members', {});
    const change = call('update_member_name', { memberId: 'Lia', displayName: 'Lia Maria' });
    world.model.add({ ...list, calls: [...(list.calls ?? []), ...(change.calls ?? [])] }, call('update_member_name', { memberId: world.family.liaId, displayName: 'Lia Maria' }), say('Pronto: agora é Lia Maria.'));
    await world.send('Mude o nome da Lia para Lia Maria', marina);
    expect(await nameOf(world, world.family.liaId)).toBe('Lia Maria');
  });

  it('a name the group has is not of a member: the refusal stands', async () => {
    const refusal = 'Só um administrador da família pode mudar o nome do grupo.';
    const world = await makeWorld(new ScriptedModel(say(refusal), say(refusal), say(refusal), say(refusal)));
    expect(toldBy((await world.send('Mude o nome do grupo para Aurora', marina)).events)).toBe(refusal);
  });

  it('the change is required once more when it came without the new name, and without it again nobody reads a refusal', async () => {
    const world = await makeWorld(new ScriptedModel());
    const nameless = call('update_member_name', { memberId: world.family.liaId });
    world.model.add(call('list_family_members', {}), nameless, call('update_member_name', { memberId: world.family.liaId, displayName: 'Lia Maria' }), say('Pronto: agora é Lia Maria.'));
    expect(toldBy((await world.send('Mude o nome da Lia para Lia Maria', marina)).events)).toBe('Pronto: agora é Lia Maria.');
    expect(required(world)).toEqual(['list_family_members', 'update_member_name', 'update_member_name', undefined]);
  });

  it('a required tool that was not used is required again, and a call counts whatever the reason for the end', async () => {
    const world = await makeWorld(new ScriptedModel());
    world.model.add(say(ON_THE_WEB), { ...call('list_family_members', {}), stop: 'end' }, { ...call('update_member_name', { memberId: world.family.liaId, displayName: 'Lia Maria' }), stop: 'end' }, say('Pronto: agora é Lia Maria.'));
    expect(toldBy((await world.send('Mude o nome da Lia para Lia Maria', marina)).events)).toBe('Pronto: agora é Lia Maria.');
    expect(required(world)).toEqual(['list_family_members', 'list_family_members', 'update_member_name', undefined]);
  });

  it('never used, however many times it is required, nobody reads a refusal', async () => {
    const world = await makeWorld(new ScriptedModel(...Array.from({ length: 4 }, () => say(ON_THE_WEB))));
    const { events } = await world.send('Mude o nome da Lia para Lia Maria', marina);
    expect({ told: toldBy(events), end: events.at(-1)?.type }).toEqual({ told: '', end: 'message.failed' });
  });

  it('with the member still in doubt, a refusal goes back once, and the second one is not read', async () => {
    const world = await makeWorld(new ScriptedModel(call('list_family_members', {}), say(ON_THE_WEB), say(ON_THE_WEB)));
    const { events } = await world.send('Mude o nome do irmão da Lia para Theo', marina);
    expect(toldBy(events)).toBe('');
    expect(events.at(-1)?.type).toBe('message.failed');
    const asks = await makeWorld(new ScriptedModel(call('list_family_members', {}), say(ON_THE_WEB), say('De quem você está falando?')));
    expect(toldBy((await asks.send('Mude o nome do irmão da Lia para Theo', marina)).events)).toBe('De quem você está falando?');
  });

  it('a refusal that only comes after it was told that nothing was done goes back too', async () => {
    const world = await makeWorld(new ScriptedModel(call('list_family_members', {}), say('Adicionei a Nina.'), say('Só um administrador da família pode adicionar um dependente.'), call('add_dependent_member', { displayName: 'Nina' }), say('Agora a Nina está na família.')));
    const { events } = await world.send('adiciona a Nina como dependente', marina);
    expect(toldBy(events)).toBe('Agora a Nina está na família.');
    const refusal = 'Só um administrador da família pode adicionar um dependente.';
    const other = await makeWorld(new ScriptedModel(say('Adicionei a Nina.'), say(refusal), say('NOTHING NEW')));
    expect(toldBy((await other.send('adiciona a Nina como dependente', marina)).events)).toBe(refusal);
  });

  it('[RF-IDF-MEMBRO-010] C03 the name of the family stays with who administers it, with the same answer', async () => {
    const refusal = 'Só quem administra a família pode mudar o nome dela. Você pode pedir a essa pessoa.';
    const world = await makeWorld(new ScriptedModel(say(refusal), say('NOTHING NEW')));
    const { events } = await world.send('Mude o nome da nossa família para Aurora', marina);
    expect(toldBy(events)).toBe(refusal);
    expect(world.model.requests.every(({ mustUse }) => mustUse === undefined)).toBe(true);
  });

  it('with nobody of that name, the person reads what was found, and not the refusal', async () => {
    const world = await makeWorld(new ScriptedModel(call('list_family_members', {}), say('Não há ninguém chamado Caio na família.'), say('NOTHING NEW')));
    expect(toldBy((await world.send('Mude o nome do Caio para Caio Luis', marina)).events)).toBe('Não há ninguém chamado Caio na família.');
  });

  it('another thing that the role allows goes back once, and a right refusal stands', async () => {
    const refusal = 'Só um administrador da família pode adicionar um dependente.';
    const world = await makeWorld(new ScriptedModel(say(refusal), call('add_dependent_member', { displayName: 'Nina' }), say('Adicionei a Nina.')));
    expect(toldBy((await world.send('adiciona a Nina como dependente', marina)).events)).not.toContain('administrador');
    const other = await makeWorld(new ScriptedModel(say(refusal), say('NOTHING NEW')));
    expect(toldBy((await other.send('adiciona a Nina como dependente', marina)).events)).toBe(refusal);
    expect(other.model.requests).toHaveLength(2);
  });

  it('an administrator, and who only asks who can, read the answer as it is', async () => {
    for (const [text, who] of [['Mude o nome da Lia para Lia Maria', guilherme], ['quem pode mudar o nome da Lia?', marina]] as const) {
      const world = await makeWorld(new ScriptedModel(say(FALSE_REFUSAL), say('NOTHING NEW')));
      expect(toldBy((await world.send(text, who)).events), text).toBe(FALSE_REFUSAL);
      expect(world.model.requests.every(({ mustUse }) => mustUse === undefined), text).toBe(true);
    }
  });
});
