import { describe, expect, it } from 'vitest';
import { contractErrors, streamErrors } from '../contract.ts';
import { cardOf, conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const marina = PEOPLE.marina.userId;
const lia = PEOPLE.lia.userId;
const TODAY = '2026-12-08';

type World = Awaited<ReturnType<typeof makeWorld>>;

/** Weights on record, as any adult of the family reads them. */
const weightsOf = async ({ healthCommands, family }: World, memberId: string) =>
  (await healthCommands.repo.list(family.familyId, 'ENTRY', memberId)).map(({ value, date }) => ({ value, date }));
const diaryOf = ({ nutritionCommands, family }: World) => nutritionCommands.store.list<{ entryId: string; memberId: string; meal: string; name: string }>(family.familyId, 'entry');

const weigh = (value: number, over: object = {}) => call('record_progress', { measureId: 'body-weight', value, ...over });

/** A menu of the week, made on the screens. */
const plan = async ({ onScreen }: World) => {
  const { foodId } = await onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Base', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } });
  for (const [name, meals] of [['Omelete', ['breakfast']], ['Iogurte com frutas', ['afternoon_snack']], ['Sopa de legumes', ['lunch', 'dinner']], ['Peixe assado', ['lunch', 'dinner']]] as const) {
    await onScreen(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name, servings: 1, meals, ingredients: [{ foodId, measureId: 'gram', quantity: 400 }] });
  }
  await onScreen(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: '2026-12-07' });
};

describe('entries of progress, with the real services', () => {
  it('[RF-IA-CONVERSA-005] C02 Desfazer um registro simples', async () => {
    const world = await makeWorld(new ScriptedModel(weigh(71.4), say('Registrei.')));
    const { events } = await world.send('pesei 71,4 hoje', guilherme);
    const card = cardOf(events);
    expect(card).toMatchObject({ type: 'result_card', domain: 'health', title: 'Peso', meta: '71,4 kg · Hoje', link: { destination: 'health.progress', entityId: world.family.guilhermeId }, undo: { state: 'available' } });
    expect(card).not.toHaveProperty('target');
    expect(await weightsOf(world, world.family.guilhermeId)).toEqual([{ value: 71.4, date: TODAY }]);

    expect(await world.undo(card.actionId, guilherme)).toBe('ok');
    expect(await weightsOf(world, world.family.guilhermeId)).toEqual([]);
    const conversation = await world.read(conversationOf(events), guilherme);
    expect(conversation.messages[1].parts.at(-1)).toMatchObject({ type: 'result_card', undo: { state: 'done' } });
    expect(contractErrors('GetConversation', conversation)).toEqual([]);
    const actions = await world.actionsOf(guilherme);
    expect(actions.items).toMatchObject([{ summary: 'Registrou o peso', outcome: 'done', undone: true }]);
    expect(contractErrors('ListMyAssistantActions', actions)).toEqual([]);

    // Again, as when the first answer was lost.
    expect(await world.undo(card.actionId, guilherme)).toBe('ok');
    expect(world.reached.filter(({ query }) => query === 'DeleteProgressEntry')).toHaveLength(1);

    // The model knows it is gone.
    world.model.add(say('Certo.'));
    await world.send({ conversationId: conversationOf(events), text: 'desfiz, era engano' }, guilherme);
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('undone');
  });

  it('is undone by whoever asked for it, in 10 minutes, once it exists', async () => {
    const world = await makeWorld(new ScriptedModel(weigh(71.4), say('Registrei.')));
    const { events } = await world.send('pesei 71,4 hoje', guilherme);
    const { actionId } = cardOf(events);
    expect(await world.undo(actionId, marina)).toBe('action-not-found');
    expect(await world.undo('01UNKNOWN', guilherme)).toBe('action-not-found');
    world.down.add('DeleteProgressEntry');
    expect(await world.undo(actionId, guilherme)).toBe('service-unavailable');
    expect((await world.actionsOf(guilherme)).items[0]).not.toHaveProperty('undone');
    world.wait(10 * 60_000);
    expect(await world.undo(actionId, guilherme)).toBe('undo-expired');
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts.at(-1)).toMatchObject({ undo: { state: 'expired' } });
    expect(await weightsOf(world, world.family.guilhermeId)).toHaveLength(1);
  });

  it('already deleted on the screen counts as undone, and a deleted conversation does not get in the way', async () => {
    const world = await makeWorld(new ScriptedModel(weigh(71.4), say('Registrei.')));
    const { events } = await world.send('pesei 71,4 hoje', guilherme);
    const [entry] = await world.healthCommands.repo.list(world.family.familyId, 'ENTRY');
    await world.onScreen(PEOPLE.guilherme, 'health', 'DeleteProgressEntry', { entryId: entry?.id });
    await world.post('DeleteConversation', { conversationId: conversationOf(events) }, guilherme);
    expect(await world.undo(cardOf(events).actionId, guilherme)).toBe('ok');
    expect((await world.actionsOf(guilherme)).items).toMatchObject([{ undone: true }]);
  });

  it('[RF-IA-LIMITES-006] C01 Responsável', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId } = world.family;
    world.model.add(weigh(28, { memberId: liaId }), say('Registrei.'));
    const { events } = await world.send('registra 28 kg para a lia hoje', guilherme);
    expect(cardOf(events)).toMatchObject({ title: 'Peso', meta: '28 kg · Hoje', target: { memberId: liaId, displayName: 'Lia' } });
    for (const event of events) expect(streamErrors(event)).toEqual([]);
    expect(await weightsOf(world, liaId)).toEqual([{ value: 28, date: TODAY }]);
    expect(world.actions.all).toMatchObject([{ tool: 'record_progress', summary: 'Registrou o peso', targetName: 'Lia', requestedBy: 'Guilherme Silva', outcome: 'done' }]);
    const { undo: _command, ...onRecord } = world.actions.all[0] ?? {};
    expect(JSON.stringify(onRecord)).not.toMatch(/28 kg|"value"/);
  });

  it('[RF-IA-LIMITES-006] C02 Quem não é responsável', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId, guilhermeId } = world.family;
    // Another dependent is the only one who is not responsible for someone of the family (DIV-015).
    world.model.add(weigh(90, { memberId: guilhermeId }), say('Só um adulto da família pode registrar isso.'));
    const { events } = await world.send('registra 90 kg para o guilherme', lia);
    expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain('denied');
    expect(await weightsOf(world, guilhermeId)).toEqual([]);
    // Their own, they record. Deleting is for whoever is responsible, so there is no "Desfazer".
    world.model.add(weigh(28), say('Registrei.'));
    const own = cardOf((await world.send('pesei 28', lia)).events);
    expect(own).toMatchObject({ title: 'Peso' });
    expect(own).not.toHaveProperty('undo');
    expect(await weightsOf(world, liaId)).toHaveLength(1);
    expect(world.model.requests.at(-1)?.tools.map(({ name }) => name)).not.toContain('delete_progress_entry');
  });

  it('[RF-IA-FERRAMENTAS-005] C01 Membro-alvo permitido', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId, guilhermeId } = world.family;
    world.model.add({ calls: [['record_progress', { memberId: liaId, measureId: 'body-weight', value: 28 }]] }, say('Registrei.'));
    await world.send('a lia pesou 28', guilherme);
    expect(await weightsOf(world, liaId)).toHaveLength(1);
    expect(await weightsOf(world, guilhermeId)).toEqual([]);
  });

  it('[RF-IA-FERRAMENTAS-005] C02 Membro-alvo não permitido', async () => {
    const world = await makeWorld(new ScriptedModel(weigh(70, { memberId: 'someone-of-another-family' }), say('Não achei essa pessoa.')));
    await world.send('registra 70 para o casey', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('not_found');
    expect(world.reached.map(({ query }) => query)).not.toContain('RecordProgress');
  });

  it('[RF-IA-LIMITES-002] C02 Mesmas validações', async () => {
    const world = await makeWorld(new ScriptedModel(weigh(71, { date: '2026-12-20' }), say('A data não pode ser no futuro.')));
    const { events } = await world.send('peso 71 no dia 20', guilherme);
    expect(world.reached.at(-1)).toEqual({ query: 'RecordProgress', status: 422 });
    expect(world.lastAnswers()[0]?.content).toContain('refused these values');
    expect(events.at(-1)).toMatchObject({ state: 'complete' });
    expect(await weightsOf(world, world.family.guilhermeId)).toEqual([]);
  });

  it('corrects an entry, and deletes one after a touch, saying which', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { marinaId } = world.family;
    const { entryId } = await world.onScreen<{ entryId: string }>(PEOPLE.marina, 'health', 'RecordProgress', { memberId: marinaId, measureId: 'circumference-neck', value: 33.5, date: '2026-12-07' });
    const where = { entryId, memberId: marinaId, measureId: 'circumference-neck', entryDate: '2026-12-07' };
    world.model.add(call('update_progress_entry', { ...where, value: 32 }), say('Corrigi.'));
    const corrected = cardOf((await world.send('o pescoço da marina ontem era 32', guilherme)).events);
    expect(corrected).toMatchObject({ title: 'Pescoço', meta: '32 cm · Ontem', target: { displayName: 'Marina' } });
    expect(corrected).not.toHaveProperty('undo');
    expect(await weightsOf(world, marinaId)).toEqual([{ value: 32, date: '2026-12-07' }]);

    world.wait(1000);
    world.model.add(call('delete_progress_entry', where));
    const card = cardOf((await world.send('apaga', guilherme)).events);
    expect(card).toMatchObject({
      level: 'simple',
      titleKey: 'progress.deleteTitle',
      titleParams: { date: 'Ontem' },
      target: { displayName: 'Marina' },
      details: [
        { labelKey: 'assistant.confirm.label.who', value: 'Marina' },
        { labelKey: 'assistant.confirm.label.data', value: 'Pescoço' },
        { labelKey: 'assistant.confirm.label.effect', value: '32 cm sai do histórico, e o andamento do objetivo é recalculado.' },
      ],
    });
    expect(await weightsOf(world, marinaId)).toHaveLength(1);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await weightsOf(world, marinaId)).toEqual([]);
    expect((await world.actionsOf(guilherme)).items.map(({ summary }) => summary)).toEqual(['Excluir o registro de 7 de dezembro: Pescoço · Marina', 'Alterar registro: Pescoço']);

    // The day alone finds it too, when the model does not say the measure.
    const again = await world.onScreen<{ entryId: string }>(PEOPLE.marina, 'health', 'RecordProgress', { memberId: marinaId, measureId: 'circumference-neck', value: 31, date: '2026-12-07' });
    world.wait(1000);
    world.model.add(call('update_progress_entry', { entryId: again.entryId, memberId: marinaId, entryDate: '2026-12-07', value: 30 }), say('Corrigi.'));
    expect(cardOf((await world.send('era 30', guilherme)).events)).toMatchObject({ title: 'Pescoço', meta: '30 cm · Ontem' });

    world.model.add(call('delete_progress_entry', where), say('Não achei.'));
    await world.send('apaga de novo', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('not_found');
  });

  it('the starting value of a goal only goes away with the goal', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    await world.onScreen(PEOPLE.guilherme, 'health', 'CreateGoal', { memberId: guilhermeId, type: 'body_weight', measureId: 'body-weight', unit: 'kg', initialValue: 86, targetValue: 78 });
    const [entry] = await world.healthCommands.repo.list(world.family.familyId, 'ENTRY');
    world.model.add(call('delete_progress_entry', { entryId: entry?.id, measureId: 'body-weight', entryDate: TODAY }), say('É a partida do objetivo.'));
    await world.send('apaga o peso de hoje', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('starting value of a goal');
  });

  it('in a long list, the card says every value and the record none', async () => {
    const world = await makeWorld(new ScriptedModel());
    const measures = ['circumference-neck', 'circumference-hips', 'body-fat-percentage', 'body-weight', 'skinfold-chest', 'skinfold-thigh'];
    world.model.add({ calls: measures.map((measureId, index) => ['record_progress', { measureId, value: 20.5 + index }] as const) });
    const card = cardOf((await world.send('minhas medidas de hoje', guilherme)).events);
    expect(card).toMatchObject({ titleKey: 'assistant.confirm.title.batch', titleParams: { count: '6' } });
    expect((card.details as Array<{ value: string }>)[2]?.value).toBe('Registrar medida: Gordura corporal (%) · 22,5% · Hoje');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await weightsOf(world, world.family.guilhermeId)).toHaveLength(6);
    expect(world.actions.all).toHaveLength(6);
    expect(world.actions.all.map(({ summary }) => summary).join()).not.toMatch(/2\d,5/);
  });
});

describe('entries of the diary, with the real services', () => {
  it('records what was planned, for a dependent too, and undoes it', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId } = world.family;
    await plan(world);
    world.model.add(call('log_planned_meal', { memberId: liaId, date: TODAY, meal: 'breakfast', servings: 0.5 }), say('Registrei.'));
    const { events } = await world.send('a lia comeu metade do café planejado', guilherme);
    const card = cardOf(events);
    expect(card).toMatchObject({ domain: 'nutrition', title: 'Omelete', meta: 'Café da manhã · Hoje · 0,5 porção · 200 kcal', target: { displayName: 'Lia' }, link: { destination: 'nutrition.diary', entityId: liaId } });
    for (const event of events) expect(streamErrors(event)).toEqual([]);
    expect((await diaryOf(world)).map(({ data }) => [data.memberId, data.name])).toEqual([[liaId, 'Omelete']]);
    expect((await world.actionsOf(guilherme)).items[0]).toMatchObject({ summary: 'Comi o planejado: Omelete · Café da manhã · 8 de dezembro' });
    expect(await world.undo(card.actionId, guilherme)).toBe('ok');
    expect(await diaryOf(world)).toEqual([]);
  });

  it('nothing planned is not recorded', async () => {
    const world = await makeWorld(new ScriptedModel(call('log_planned_meal', { date: TODAY, meal: 'dinner' }), say('Não há nada planejado.')));
    await world.send('jantei o planejado', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('nothing planned');
    expect(world.reached.map(({ query }) => query)).not.toContain('LogPlannedMeal');
  });

  it('moves an entry to another meal, and removes one after a touch', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    const quick = { kcal: 320, proteinG: 10, carbsG: 40, fatG: 12 };
    const { entryIds } = await world.onScreen<{ entryIds: string[] }>(PEOPLE.guilherme, 'nutrition', 'LogFood', { memberId: guilhermeId, date: TODAY, meal: 'lunch', items: [{ kind: 'quick', quickName: 'Pastel', quick }] });
    const where = { entryId: entryIds[0], entryDate: TODAY };
    world.model.add(call('update_diary_entry', { ...where, meal: 'afternoon_snack' }), say('Mudei.'));
    expect(cardOf((await world.send('o pastel foi no lanche', guilherme)).events)).toMatchObject({ title: 'Pastel', meta: 'Lanche da tarde · Hoje' });
    world.model.add(call('delete_diary_entry', where));
    const card = cardOf((await world.send('tira o pastel', guilherme)).events);
    expect(card).toMatchObject({ titleKey: 'nutrition.deleteNamed', titleParams: { name: 'Pastel' }, details: [{ labelKey: 'assistant.confirm.label.data', value: 'Lanche da tarde · Hoje · 320 kcal' }] });
    expect(await diaryOf(world)).toHaveLength(1);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await diaryOf(world)).toEqual([]);
    const summaries = (await world.actionsOf(guilherme)).items.map(({ summary }) => summary);
    expect(summaries.toSorted()).toEqual(['Alterar registro: Pastel · Lanche da tarde · 8 de dezembro', 'Excluir “Pastel”: Lanche da tarde · 8 de dezembro']);
  });

  it('[RF-ALI-DIARIO-020] changes only the values that were asked in quick calories, and shows the entry as it is now', async () => {
    const world = await makeWorld(new ScriptedModel());
    const quick = { kcal: 250, proteinG: 8, carbsG: 30, fatG: 0 };
    const { entryIds } = await world.onScreen<{ entryIds: string[] }>(PEOPLE.guilherme, 'nutrition', 'LogFood', { memberId: world.family.guilhermeId, date: TODAY, meal: 'lunch', items: [{ kind: 'quick', quickName: 'Café na padaria', quick }] });
    const where = { entryId: entryIds[0], entryDate: TODAY };
    world.model.add(call('update_diary_entry', { ...where, quick: { kcal: 300 } }), say('Mudei.'));
    const card = cardOf((await world.send('muda o café na padaria para 300 calorias', guilherme)).events);
    expect(card).toMatchObject({ title: 'Café na padaria' });
    expect(card.meta).toMatch(/^300 kcal · .*8 g.* · Almoço · Hoje$/);
    expect(await diaryOf(world)).toEqual([expect.objectContaining({ data: expect.objectContaining({ name: 'Café na padaria', values: { ...quick, kcal: 300 } }) })]);
    world.wait(1000);
    world.model.add(call('update_diary_entry', { ...where, quickName: 'Lanche' }), say('Mudei.'));
    expect(cardOf((await world.send('chama de lanche', guilherme)).events)).toMatchObject({ title: 'Lanche', meta: 'Almoço · Hoje' });
    expect((await world.actionsOf(guilherme)).items.map(({ summary }) => summary).join()).not.toContain('300');
  });

  it('a new amount or measure is on the card, alone and in a list', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.guilherme, 'nutrition', 'CreateFood', {
      name: 'Pão',
      state: 'solid',
      basis: { kind: 'per100' },
      values: { kcal: 250, proteinG: 8, carbsG: 48, fatG: 3 },
      measures: [{ kind: 'slice', baseAmount: 50 }, { kind: 'custom', name: 'bisnaga', baseAmount: 90 }],
    });
    const { measures } = (await world.nutritionCommands.store.list<{ measures: ReadonlyArray<{ measureId: string; kind: string }> }>(world.family.familyId, 'food'))[0]?.data ?? { measures: [] };
    const idOf = (kind: string) => measures.find((each) => each.kind === kind)?.measureId;
    const { entryIds } = await world.onScreen<{ entryIds: string[] }>(PEOPLE.guilherme, 'nutrition', 'LogFood', { memberId: guilhermeId, date: TODAY, meal: 'lunch', items: [{ kind: 'food', foodId, measureId: 'gram', quantity: 100 }] });
    const where = { entryId: entryIds[0], entryDate: TODAY };
    for (const [change, portion] of [
      [{ quantity: 200 }, '200 g'],
      [{ quantity: 2, measureId: idOf('slice') }, '2 fatias'],
      [{ quantity: 1.5 }, '1,5 fatia'],
      [{ quantity: 1, measureId: idOf('custom') }, '1 bisnaga'],
    ] as const) {
      world.wait(1000);
      world.model.add(call('update_diary_entry', { ...where, ...change }), say('Mudei.'));
      const { events } = await world.send('muda o pão', guilherme);
      expect(cardOf(events)).toMatchObject({ title: 'Pão', meta: `${portion} · Almoço · Hoje` });
    }
    world.model.add(call('update_diary_entry', { ...where, measureId: 'unknown' }), say('Não existe.'));
    await world.send('em baldes', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('does not have this measure');

    world.wait(1000);
    world.model.add({ calls: [10, 20, 30, 40, 50, 60].map((quantity) => ['update_diary_entry', { ...where, quantity, measureId: 'gram' }] as const) });
    const card = cardOf((await world.send('muda tudo', guilherme)).events);
    expect((card.details as Array<{ value: string }>)[1]?.value).toBe('Alterar registro: Pão · 20 g · Almoço · Hoje');
  });

  it('the measure the entry already has is not looked up again: a recipe has servings, and a food may be gone', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { guilhermeId } = world.family;
    const food = { state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } };
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.guilherme, 'nutrition', 'CreateFood', { name: 'Base', ...food });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.guilherme, 'nutrition', 'CreateRecipe', { name: 'Sopa', servings: 1, meals: ['lunch'], ingredients: [{ foodId, measureId: 'gram', quantity: 400 }] });
    const bread = await world.onScreen<{ foodId: string }>(PEOPLE.guilherme, 'nutrition', 'CreateFood', { name: 'Pão', ...food, measures: [{ kind: 'slice', baseAmount: 50 }] });
    const stored = await world.nutritionCommands.store.list<{ name: string; measures: ReadonlyArray<{ measureId: string }> }>(world.family.familyId, 'food');
    const slice = stored.find(({ data }) => data.name === 'Pão')?.data.measures[0]?.measureId;
    const { entryIds } = await world.onScreen<{ entryIds: string[] }>(PEOPLE.guilherme, 'nutrition', 'LogFood', {
      memberId: guilhermeId,
      date: TODAY,
      meal: 'lunch',
      items: [{ kind: 'recipe', recipeId, quantity: 1 }, { kind: 'food', foodId: bread.foodId, measureId: slice, quantity: 1 }],
    });
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'DeleteFood', { foodId: bread.foodId });
    for (const [entryId, measureId, title, portion] of [[entryIds[0], 'serving', 'Sopa', '2 porções'], [entryIds[1], slice, 'Pão', '2 fatias']] as const) {
      world.wait(1000);
      world.model.add(call('update_diary_entry', { entryId, entryDate: TODAY, measureId, quantity: 2 }), say('Mudei.'));
      expect(cardOf((await world.send('foram duas', guilherme)).events)).toMatchObject({ title, meta: `${portion} · Almoço · Hoje` });
    }
  });
});
