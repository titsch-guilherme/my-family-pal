import { describe, expect, it } from 'vitest';
import type { MessagePart } from '../../src/domain/conversation.ts';
import type { StreamEvent } from '../../src/domain/stream-event.ts';
import { contractErrors, streamErrors } from '../contract.ts';
import { cardOf, conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const marina = PEOPLE.marina.userId;
const lia = PEOPLE.lia.userId;
const DAY = 24 * 60 * 60_000;

type Persona = (typeof PEOPLE)[keyof typeof PEOPLE];
type World = Awaited<ReturnType<typeof makeWorld>>;

interface Invite {
  readonly inviteId: string;
  readonly targetMemberId: string;
  readonly invitedName: string;
  readonly state: string;
}

const partsOf = (events: readonly StreamEvent[]): MessagePart[] => events.flatMap((event) => (event.type === 'part.added' ? [event.part] : []));
const invitesOf = async ({ identity, family }: World) => (await identity.read<{ items: Invite[] }>(PEOPLE.guilherme, 'ListPendingInvites', { familyId: family.familyId })).items;
const preferencesOf = async ({ identity }: World, person: Persona = PEOPLE.guilherme) => identity.read<{ language?: { value: unknown }; units?: { value: unknown } }>(person, 'GetMyPreferences');
const shareButton = (inviteId: unknown) => ({ type: 'device_action', action: 'share_invite', labelKey: 'assistant.card.shareInvite', payloadRef: inviteId, state: 'available' });

/** Nothing the model reads, the conversation keeps or the record says can have the link. */
const expectNoLink = async (world: World, conversationId: string, user: string = guilherme) => {
  const everywhere = JSON.stringify([world.model.requests.map(({ messages, context }) => [messages, context]), await world.read(conversationId, user), world.actions.all]);
  expect(everywhere).not.toContain('/invite/');
};

describe('invites by the conversation, with the real services', () => {
  it('[RF-IA-CONVERSA-010] C01 Compartilhar convite pelo assistente', async () => {
    const world = await makeWorld(new ScriptedModel(call('create_invite', { invitedName: 'Ana' }), say('Criei o convite da Ana.')));
    const { events } = await world.send('convida a ana', guilherme);
    const [invite] = await invitesOf(world);
    expect(invite).toMatchObject({ invitedName: 'Ana', state: 'open' });
    expect(partsOf(events)).toMatchObject([{ type: 'result_card', domain: 'family', title: 'Convite: Ana', meta: 'Vale até 15 de dezembro', link: { destination: 'family' } }, shareButton(invite?.inviteId)]);
    for (const event of events) expect(streamErrors(event)).toEqual([]);
    expect(contractErrors('GetConversation', await world.read(conversationOf(events), guilherme))).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('nothing was sent');
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ summary: 'Convidar alguém: Ana', outcome: 'done' }]);
    await expectNoLink(world, conversationOf(events));
  });

  it('who is not an administrator invites nobody', async () => {
    const world = await makeWorld(new ScriptedModel(call('create_invite', { invitedName: 'Ana' }), say('Só administradores convidam.')));
    const { events } = await world.send('convida a ana', marina);
    // The tool is not even offered to them (RN-IA-FERRAMENTAS-004); the family service refuses it too.
    expect(world.lastAnswers()[0]?.content).toContain('does not exist');
    expect(partsOf(events)).toEqual([]);
    expect(await invitesOf(world)).toEqual([]);
  });

  it('shares the same link again by the button, and says when there is none', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { inviteId } = await world.onScreen<{ inviteId: string }>(PEOPLE.guilherme, 'family', 'CreateInvite', { invitedName: 'Ana' });
    world.model.add(call('share_invite_again', { inviteId }), say('Toque em Compartilhar convite.'));
    const { events } = await world.send('manda o convite da ana de novo', guilherme);
    expect(partsOf(events)).toEqual([shareButton(inviteId)]);
    expect(world.actions.all).toEqual([]);
    await expectNoLink(world, conversationOf(events));

    // The model knows, in the next request, that the button is there.
    world.model.add(say('O botão está acima.'));
    await world.send({ conversationId: conversationOf(events), text: 'cadê?' }, guilherme);
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('share_invite');

    world.identity.commands.clock.current = new Date(world.identity.commands.clock.now().getTime() + 8 * DAY);
    world.model.add(call('share_invite_again', { inviteId }), say('Expirou.'));
    expect(partsOf((await world.send('e agora?', guilherme)).events)).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('no valid link');
  });

  it('renews only an expired invite', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { inviteId, memberId } = await world.onScreen<{ inviteId: string; memberId: string }>(PEOPLE.guilherme, 'family', 'CreateInvite', { invitedName: 'Ana' });
    world.model.add(call('renew_invite', { memberId }), say('Ainda vale.'));
    await world.send('renova o convite da ana', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('still valid');
    expect(world.reached.map(({ query }) => query)).not.toContain('RenewInvite');

    world.identity.commands.clock.current = new Date(world.identity.commands.clock.now().getTime() + 8 * DAY);
    world.model.add(call('renew_invite', { memberId }), say('Renovei.'));
    const parts = partsOf((await world.send('renova o convite da ana', guilherme)).events);
    const [renewed] = await invitesOf(world);
    expect(renewed?.inviteId).not.toBe(inviteId);
    expect(parts).toMatchObject([{ title: 'Convite: Ana', meta: 'Vale até 23 de dezembro' }, shareButton(renewed?.inviteId)]);
  });

  it('links the account of a dependent, by any adult, without breaking a link already sent', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { memberId } = await world.onScreen<{ memberId: string }>(PEOPLE.marina, 'family', 'AddDependent', { displayName: 'Theo' });
    world.model.add(call('create_dependent_link_invite', { memberId }), say('Criei.'));
    const { events } = await world.send('quero que o theo entre com a conta dele', marina);
    const [invite] = await invitesOf(world);
    expect(partsOf(events)).toMatchObject([{ title: 'Convite: Theo', meta: 'Vínculo pendente · Vale até 15 de dezembro' }, shareButton(invite?.inviteId)]);
    expect((await world.actionsOf(marina)).items).toMatchObject([{ summary: 'Compartilhar convite de vínculo: Theo' }]);
    await expectNoLink(world, conversationOf(events), marina);

    world.model.add(call('create_dependent_link_invite', { memberId }), say('Ainda vale.'));
    await world.send('cria outro', marina);
    expect(world.lastAnswers()[0]?.content).toContain('still valid');
    expect(await invitesOf(world)).toEqual([invite]);

    for (const [tool, target, reason] of [['renew_invite', memberId, 'new link invite'], ['create_dependent_link_invite', world.family.guilhermeId, 'Only a dependent']] as const) {
      world.model.add(call(tool, { memberId: target }), say('Não dá.'));
      await world.send('e este?', marina);
      expect(world.lastAnswers()[0]?.content).toContain(reason);
    }
  });

  it('to cancel the link invite of a dependent does not say that they leave the family', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { memberId } = await world.onScreen<{ memberId: string }>(PEOPLE.marina, 'family', 'AddDependent', { displayName: 'Theo' });
    const { inviteId } = await world.onScreen<{ inviteId: string }>(PEOPLE.marina, 'family', 'CreateAccountLinkInvite', { memberId });
    world.model.add(call('cancel_invite', { inviteId }));
    const card = cardOf((await world.send('cancela o convite do theo', marina)).events);
    expect(card).toMatchObject({ titleKey: 'dependent.cancelLinkTitle', details: [{ value: 'Theo' }, { value: 'O link deixa de funcionar e o perfil de Theo volta a ficar sem conta.' }] });
    expect(await world.touch(card.pendingActionId, 'confirm', marina)).toBe('confirmed');
    expect(await invitesOf(world)).toEqual([]);
    expect(world.identity.commands.member(world.family.familyId, memberId)?.status).toBe('active');
  });

  it('a long list is confirmed first, and then each invite has its button', async () => {
    const world = await makeWorld(new ScriptedModel());
    const names = ['Ana', 'Bia', 'Caio', 'Davi', 'Eva', 'Fábio'];
    world.model.add({ calls: names.map((invitedName) => ['create_invite', { invitedName }] as const) });
    const { events } = await world.send('convida todo mundo', guilherme);
    const card = cardOf(events);
    expect((card.details as Array<{ value: string }>)[0]?.value).toBe('Convidar alguém: Ana');
    expect(await invitesOf(world)).toEqual([]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    const conversation = await world.read(conversationOf(events), guilherme);
    expect(contractErrors('GetConversation', conversation)).toEqual([]);
    const invites = await invitesOf(world);
    expect(conversation.messages[1].parts.slice(1)).toMatchObject(names.flatMap((name) => [{ type: 'result_card', title: `Convidar alguém: ${name}` }, shareButton(invites.find(({ invitedName }) => invitedName === name)?.inviteId)]));
    await expectNoLink(world, conversationOf(events));
  });

  it('the longest list fits in the message: every invite shows, and only the last buttons are left out', async () => {
    const world = await makeWorld(new ScriptedModel());
    const names = Array.from('ABCDEFGHIJKLMNOPQRST', (letter) => `Pessoa ${letter}`);
    world.model.add({ calls: names.map((invitedName) => ['create_invite', { invitedName }] as const) });
    const { events } = await world.send('convida todo mundo', guilherme);
    expect(await world.touch(cardOf(events).pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    const conversation = await world.read(conversationOf(events), guilherme);
    expect(contractErrors('GetConversation', conversation)).toEqual([]);
    const types = conversation.messages[1].parts.map(({ type }: MessagePart) => type);
    expect(types).toHaveLength(40);
    expect(types.filter((type: string) => type === 'result_card')).toHaveLength(names.length);
    expect(types.at(-1)).toBe('result_card');
  });
});

describe('actions of the device', () => {
  const scan = async (platform?: string) => {
    const world = await makeWorld(new ScriptedModel(call('lookup_food_by_barcode', {}), say('Certo.')));
    const answer = await world.send('escaneia este alimento', guilherme, platform ? { 'x-client-platform': platform } : {});
    return { ...answer, world };
  };

  it('[RF-IA-CONVERSA-010] C02 Ler código de barras', async () => {
    for (const platform of ['android', 'ios']) {
      const { events, world } = await scan(platform);
      expect(partsOf(events)).toEqual([{ type: 'device_action', action: 'open_barcode_scanner', labelKey: 'assistant.card.openScanner', state: 'available' }]);
      for (const event of events) expect(streamErrors(event)).toEqual([]);
      expect(world.lookups()).toEqual([]);
    }
  });

  it('[RF-IA-CONVERSA-010] C03 No web-app sem câmera', async () => {
    for (const platform of [undefined, 'web']) {
      const { events, world } = await scan(platform);
      expect(partsOf(events)).toEqual([]);
      expect(world.lastAnswers()[0]?.content).toContain('searching for the food by name');
    }
    expect((await scan('toaster')).status).toBe(400);
  });

  it('a typed code is looked up as before', async () => {
    const world = await makeWorld(new ScriptedModel(call('lookup_food_by_barcode', { barcode: '7891234567895' }), say('Não achei.')));
    await world.send('7891234567895', guilherme);
    expect(world.lookups()).toEqual([{ query: 'LookupFoodByBarcode', status: 200 }]);
  });
});

describe('preferences by the conversation, with the real services', () => {
  const change = async (world: World, args: object, user: string = guilherme, headers: Record<string, string> = {}, locale = 'pt-BR') => {
    world.model.add(call('update_my_preferences', args), say('Certo.'));
    return partsOf((await world.send({ text: 'muda', locale }, user, headers)).events);
  };

  /** The most recent change of a field is the one that stays. */
  const aMinuteLater = ({ identity }: World) => {
    const { clock } = identity.commands;
    clock.current = new Date(clock.now().getTime() + 60_000);
  };

  it('changes one unit and leaves the others as they were', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await change(world, { trainingLoad: 'lb' })).toMatchObject([{ type: 'result_card', domain: 'family', title: 'Preferências', meta: 'Carga dos treinos: lb', link: { destination: 'family.preferences' } }]);
    expect((await preferencesOf(world)).units?.value).toEqual({ bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'metric' });
    aMinuteLater(world);
    expect(await change(world, { food: 'us' })).toMatchObject([{ meta: 'Alimentos: oz, fl oz' }]);
    expect((await preferencesOf(world)).units?.value).toEqual({ bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'us' });
    expect((await preferencesOf(world)).language).toBeUndefined();
    expect((await world.actionsOf(guilherme)).items.map(({ summary }) => summary)).toContain('Preferências: Carga dos treinos: lb');
  });

  it('two calls of the same round keep both units, alone or in a long list', async () => {
    const both = { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'us' };
    const calls = [['update_my_preferences', { trainingLoad: 'lb' }], ['update_my_preferences', { food: 'us' }]] as const;
    const world = await makeWorld(new ScriptedModel({ calls }, say('Certo.')));
    expect(partsOf((await world.send('carga em libras e alimentos em onças', guilherme)).events)).toMatchObject([{ meta: 'Carga dos treinos: lb' }, { meta: 'Alimentos: oz, fl oz' }]);
    expect((await preferencesOf(world)).units?.value).toEqual(both);

    const invites = ['Ana', 'Bia', 'Caio', 'Davi'].map((invitedName) => ['create_invite', { invitedName }] as const);
    const other = await makeWorld(new ScriptedModel({ calls: [...calls, ...invites] }));
    const card = cardOf((await other.send('e convida todo mundo', guilherme)).events);
    expect(await other.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await preferencesOf(other)).units?.value).toEqual(both);
  });

  it('who never chose starts from the units of the language of the app', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await change(world, { bodyWeight: 'kg' }, guilherme, {}, 'en-US')).toMatchObject([{ title: 'Preferences', meta: 'Body weight: kg' }]);
    expect((await preferencesOf(world)).units?.value).toEqual({ bodyWeight: 'kg', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' });
  });

  it('a whole system goes by its name, with the language, and a dependent changes only their own', async () => {
    const world = await makeWorld(new ScriptedModel());
    const imperial = { bodyWeight: 'lb', bodyMeasures: 'in', trainingLoad: 'lb', food: 'us' };
    expect(await change(world, { language: 'en-US', ...imperial }, lia)).toMatchObject([{ meta: 'Idioma: English (US) · Unidades: Imperial (EUA)' }]);
    expect(await preferencesOf(world, PEOPLE.lia)).toMatchObject({ language: { value: 'en-US' }, units: { value: imperial } });
    expect(await preferencesOf(world)).toEqual({ dismissedNotices: [] });
    aMinuteLater(world);
    expect(await change(world, { language: 'system' }, lia)).toMatchObject([{ meta: 'Idioma: Idioma do sistema' }]);
    expect(await preferencesOf(world, PEOPLE.lia)).toMatchObject({ language: { value: null }, units: { value: imperial } });
  });

  it('on the iPhone the language stays with the Settings; the units change', async () => {
    const world = await makeWorld(new ScriptedModel());
    const iphone = { 'x-client-platform': 'ios' };
    expect(await change(world, { language: 'en-US' }, guilherme, iphone)).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('Settings > My Family Pal');
    expect(await preferencesOf(world)).toEqual({ dismissedNotices: [] });
    expect(await change(world, { bodyWeight: 'lb' }, guilherme, iphone)).toHaveLength(1);
  });

  const guilhermeHas = async (world: World) => {
    const { navigationOrder, homeShortcuts } = (await preferencesOf(world)) as { navigationOrder?: { value: unknown }; homeShortcuts?: { value: unknown } };
    return { order: navigationOrder?.value, shortcuts: homeShortcuts?.value };
  };

  /** Who never chose has the destinations of "Mais" as shortcuts (RN-INI-ATALHO-003): this person took them all out. */
  const withoutShortcuts = async (model: ScriptedModel) => {
    const world = await makeWorld(model);
    await change(world, { removeShortcuts: ['family', 'tasks', 'calendar'] });
    aMinuteLater(world);
    return world;
  };

  it('[UA-APP-NAV] Mudar a ordem da navegação pela conversa', async () => {
    const world = await makeWorld(new ScriptedModel());
    const [card] = await change(world, { navigationOrder: ['health'] });
    expect(card).toMatchObject({ type: 'result_card', title: 'Personalizar navegação', meta: 'Início, Saúde, Alimentação, Assistente, Família, Tarefas, Calendário', link: { destination: 'family.navigation' } });
    expect(await guilhermeHas(world)).toEqual({ order: ['health', 'nutrition', 'assistant', 'family', 'tasks', 'calendar'], shortcuts: undefined });
    aMinuteLater(world);
    // The others stay as they were, and not as the default has them.
    expect(await change(world, { navigationOrder: ['home', 'family'] })).toMatchObject([{ meta: 'Início, Família, Saúde, Alimentação, Assistente, Tarefas, Calendário' }]);
    aMinuteLater(world);
    expect(await change(world, { restoreDefault: ['navigationOrder'] })).toMatchObject([{ meta: 'Início, Alimentação, Saúde, Assistente, Família, Tarefas, Calendário' }]);
    expect((await guilhermeHas(world)).order).toBeNull();
  });

  it('[UA-APP-NAV] O Início não sai da primeira posição', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await change(world, { navigationOrder: ['family', 'home'] })).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('always the first');
    expect(await preferencesOf(world)).toEqual({ dismissedNotices: [] });
  });

  it('[UA-INI-ATALHO] Pôr um atalho sem nunca ter escolhido: os de "Mais" continuam', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await change(world, { addShortcuts: ['health/measurements'] })).toMatchObject([{ title: 'Atalhos no Início', meta: 'Família, Tarefas, Calendário, Medidas' }]);
    aMinuteLater(world);
    expect(await change(world, { addShortcuts: ['nutrition/recipes'] })).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('Família, Tarefas, Calendário, Medidas');
  });

  it('[UA-INI-ATALHO] Pôr um atalho pela conversa', async () => {
    const world = await withoutShortcuts(new ScriptedModel());
    expect(await change(world, { addShortcuts: ['health/measurements'] })).toMatchObject([{ title: 'Atalhos no Início', meta: 'Medidas' }]);
    aMinuteLater(world);
    expect(await change(world, { addShortcuts: ['nutrition/recipes'] })).toMatchObject([{ title: 'Atalhos no Início', meta: 'Medidas, Receitas', link: { destination: 'family.navigation' } }]);
    expect((await guilhermeHas(world)).shortcuts).toEqual(['health/measurements', 'nutrition/recipes']);
    expect(world.lastAnswers()[0]?.content).toContain('Medidas, Receitas');
    aMinuteLater(world);
    expect(await change(world, { firstShortcuts: ['nutrition/recipes'] })).toMatchObject([{ meta: 'Receitas, Medidas' }]);
    aMinuteLater(world);
    expect(await change(world, { removeShortcuts: ['nutrition/recipes', 'health/measurements'] })).toHaveLength(1);
    expect((await guilhermeHas(world)).shortcuts).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('no longer on Home');
  });

  it('[UA-INI-ATALHO] Já há quatro atalhos', async () => {
    const world = await withoutShortcuts(new ScriptedModel());
    const four = ['nutrition/recipes', 'nutrition/diary', 'health/workouts', 'health/measurements'];
    await change(world, { addShortcuts: four });
    aMinuteLater(world);
    expect(await change(world, { addShortcuts: ['health/goals'] })).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('Receitas, Diário, Treinos, Medidas');
    expect((await guilhermeHas(world)).shortcuts).toEqual(four);
    // The person said which one goes out.
    expect(await change(world, { addShortcuts: ['health/goals'], removeShortcuts: ['nutrition/diary'] })).toMatchObject([{ meta: 'Receitas, Treinos, Medidas, Objetivos' }]);
  });

  it('[UA-INI-ATALHO] Voltar só os atalhos ao padrão', async () => {
    const world = await withoutShortcuts(new ScriptedModel());
    expect(await change(world, { navigationOrder: ['health'], addShortcuts: ['nutrition/recipes'] })).toMatchObject([
      { title: 'Preferências', meta: 'Personalizar navegação: Início, Saúde, Alimentação, Assistente, Família, Tarefas, Calendário · Atalhos no Início: Receitas' },
    ]);
    aMinuteLater(world);
    expect(await change(world, { restoreDefault: ['homeShortcuts'] })).toHaveLength(1);
    expect(await guilhermeHas(world)).toEqual({ order: ['health', 'nutrition', 'assistant', 'family', 'tasks', 'calendar'], shortcuts: null });
  });

  it('[UA-INI-ATALHO] Dependente com conta pede um atalho', async () => {
    const world = await makeWorld(new ScriptedModel());
    for (const args of [{ addShortcuts: ['nutrition/recipes'] }, { restoreDefault: ['homeShortcuts'] }]) {
      expect(await change(world, args, lia)).toEqual([]);
      expect(world.lastAnswers()[0]?.content).toContain('no shortcuts');
    }
    expect(await change(world, { navigationOrder: ['health'] }, lia)).toHaveLength(1);
    expect(await preferencesOf(world, PEOPLE.lia)).toMatchObject({ navigationOrder: { value: ['health', 'nutrition', 'assistant', 'family', 'tasks', 'calendar'] } });
  });

  it('two shortcuts asked for in two calls of the same round both stay', async () => {
    const calls = [['update_my_preferences', { addShortcuts: ['nutrition/recipes'] }], ['update_my_preferences', { addShortcuts: ['health/goals'] }]] as const;
    const world = await makeWorld(new ScriptedModel({ calls: [['update_my_preferences', { removeShortcuts: ['family', 'tasks', 'calendar'] }]] }, say('Certo.'), { calls }, say('Certo.')));
    await world.send('tira os atalhos do Início', guilherme);
    aMinuteLater(world);
    await world.send('põe receitas e objetivos nos atalhos', guilherme);
    expect((await guilhermeHas(world)).shortcuts).toEqual(['nutrition/recipes', 'health/goals']);
  });

  it('a later call of the same answer undoes the one before it', async () => {
    const update = (args: Record<string, unknown>) => ({ calls: [['update_my_preferences', args]] as const });
    const world = await makeWorld(
      new ScriptedModel(
        update({ addShortcuts: ['nutrition/recipes', 'health/goals'], removeShortcuts: ['family', 'tasks', 'calendar'] }),
        update({ removeShortcuts: ['nutrition/recipes'] }),
        say('Certo.'),
        update({ addShortcuts: ['nutrition/recipes'] }),
        update({ restoreDefault: ['homeShortcuts'] }),
        update({ addShortcuts: ['health/goals'], removeShortcuts: ['tasks', 'calendar'] }),
        say('Certo.'),
      ),
    );
    // The time passes between the calls: the most recent change is the one that stays.
    const { clock } = world.identity.commands;
    clock.now = () => (clock.current = new Date(clock.current.getTime() + 1_000));
    await world.send('põe receitas e objetivos nos atalhos; receitas não', guilherme);
    expect((await guilhermeHas(world)).shortcuts).toEqual(['health/goals']);
    await world.send('põe receitas, volta ao padrão, põe objetivos e tira tarefas e calendário', guilherme);
    expect((await guilhermeHas(world)).shortcuts).toEqual(['family', 'health/goals']);
  });

  it('nothing to change, the record of the streak and the whole list of the contract are not accepted', async () => {
    const world = await makeWorld(new ScriptedModel());
    expect(await change(world, {})).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('at least one unit');
    for (const args of [{ homeBestStreak: 400 }, { homeShortcuts: ['recipes'] }]) {
      expect(await change(world, args)).toEqual([]);
      expect(world.lastAnswers()[0]?.content).toContain('not_executed');
    }
    expect(world.reached.map(({ query }) => query)).not.toContain('UpdateMyPreferences');
  });
});
