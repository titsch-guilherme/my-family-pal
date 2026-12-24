import { describe, expect, it } from 'vitest';
import { contractErrors, streamErrors } from '../contract.ts';
import { cardOf, conversationOf } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const lia = PEOPLE.lia.userId;
const TODAY = '2026-12-08';

type World = Awaited<ReturnType<typeof makeWorld>>;

const goalsOf = async ({ healthCommands, family }: World) => (await healthCommands.repo.list(family.familyId, 'GOAL')).map(({ id, title, targetValue, status, memberId }) => ({ id, title, targetValue, status, memberId }));
const entriesOf = ({ healthCommands, family }: World) => healthCommands.repo.list(family.familyId, 'ENTRY');
const summariesOf = ({ actions }: World) => actions.all.map(({ summary }) => summary);

/** A goal made on the screens. */
const goalOf = (world: World, over: object = {}) =>
  world.onScreen<{ goalId: string }>(PEOPLE.guilherme, 'health', 'CreateGoal', { memberId: world.family.guilhermeId, type: 'body_weight', measureId: 'body-weight', unit: 'kg', initialValue: 86, targetValue: 78, ...over });

describe('goals, with the real services', () => {
  it('creates one right away, with the card of the values used and the way to it', async () => {
    const world = await makeWorld(new ScriptedModel(call('create_goal', { type: 'body_weight', unit: 'kg', initialValue: 86, targetValue: 78, deadline: '2027-06-30' }), say('Criei.')));
    const { events } = await world.send('quero chegar a 78 kg até junho, hoje estou com 86', guilherme);
    expect(events.flatMap(streamErrors)).toEqual([]);
    const [goal] = await goalsOf(world);
    const card = cardOf(events);
    expect(card).toMatchObject({
      type: 'result_card',
      domain: 'health',
      title: 'Peso',
      meta: '86 kg → 78 kg · 0% concluído · prazo 30 de junho de 2027',
      link: { destination: 'health.goal', entityId: goal?.id },
    });
    // Only simple records are undone in the conversation (RN-IA-CONVERSA-006).
    expect(card).not.toHaveProperty('undo');
    expect(contractErrors('GetConversation', await world.read(conversationOf(events), guilherme))).toEqual([]);
    expect(summariesOf(world)).toEqual(['Criar objetivo: Peso']);
  });

  it('creates one for a dependent, by who is responsible, and a dependent creates their own', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { liaId } = world.family;
    const swim = { type: 'performance', performanceName: 'Nadar 100 m', unit: 'min', initialValue: 3, targetValue: 2.5, title: 'Nadar mais rápido' };
    world.model.add(call('create_goal', { ...swim, memberId: liaId }), say('Criei.'));
    expect(cardOf((await world.send('cria para a lia', guilherme)).events)).toMatchObject({ title: 'Nadar mais rápido', meta: '3 min → 2,5 min · 0% concluído · sem prazo', target: { displayName: 'Lia' } });
    world.model.add(call('create_goal', { type: 'body_measure', measureId: 'circumference-neck', unit: 'cm', initialValue: 28, targetValue: 29 }), say('Criei.'));
    expect(cardOf((await world.send('meu pescoço', lia)).events)).toMatchObject({ title: 'Pescoço' });
    expect((await goalsOf(world)).map(({ memberId }) => memberId)).toEqual([liaId, liaId]);
    expect(world.model.requests.at(-1)?.tools.map(({ name }) => name)).not.toContain('delete_goal');
  });

  it('changes the target, the name and the state, saying what it became', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { goalId } = await goalOf(world);
    for (const [change, card, saved] of [
      [{ targetValue: 80 }, { title: 'Peso', meta: '86 kg → 80 kg · sem prazo' }, { targetValue: 80 }],
      [{ title: 'Emagrecer', deadline: '2026-12-31' }, { title: 'Emagrecer', meta: '86 kg → 80 kg · prazo 31 de dezembro' }, { title: 'Emagrecer' }],
      [{ status: 'archived' }, { title: 'Emagrecer', meta: 'Arquivado · 86 kg → 80 kg · prazo 31 de dezembro' }, { status: 'archived' }],
      [{ status: 'active' }, { title: 'Emagrecer', meta: '86 kg → 80 kg · prazo 31 de dezembro' }, { status: 'active' }],
      [{ status: 'completed' }, { title: 'Emagrecer', meta: 'Concluído · 86 kg → 80 kg · prazo 31 de dezembro' }, { status: 'completed' }],
    ] as const) {
      world.wait(1000);
      world.model.add(call('update_goal', { goalId, ...change }), say('Mudei.'));
      expect(cardOf((await world.send('muda o objetivo', guilherme)).events)).toMatchObject({ ...card, link: { destination: 'health.goal', entityId: goalId } });
      expect((await goalsOf(world))[0]).toMatchObject(saved);
    }
    expect(summariesOf(world).toSorted()).toEqual(['Arquivar: Peso', 'Concluir objetivo: Peso', 'Editar objetivo: Peso', 'Editar objetivo: Peso', 'Reativar: Peso']);

    world.model.add(call('update_goal', { goalId }), say('O que você quer mudar?'));
    await world.send('muda', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('Nothing to change');
  });

  it('with only the starting entry, deleting asks for a simple confirmation', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { goalId } = await goalOf(world);
    world.model.add(call('delete_goal', { goalId }));
    const { events } = await world.send('apaga o objetivo de peso', guilherme);
    expect(events.flatMap(streamErrors)).toEqual([]);
    const card = cardOf(events);
    expect(card).toMatchObject({ type: 'confirmation', level: 'simple', titleKey: 'goals.deleteTitle', titleParams: { name: 'Peso' }, confirmLabelKey: 'common.delete', consequenceKey: 'assistant.confirm.irreversible' });
    expect(await goalsOf(world)).toHaveLength(1);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await goalsOf(world)).toEqual([]);
    expect(await entriesOf(world)).toEqual([]);
  });

  it('with other entries, the confirmation is reinforced, says how many go with it and offers to archive', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { goalId } = await goalOf(world, { title: 'Chegar a 78 kg' });
    await world.onScreen(PEOPLE.guilherme, 'health', 'RecordProgress', { memberId: world.family.guilhermeId, measureId: 'body-weight', value: 84, date: TODAY });
    world.model.add(call('delete_goal', { goalId }));
    const card = cardOf((await world.send('apaga o objetivo de peso', guilherme)).events);
    expect(card).toMatchObject({
      level: 'reinforced',
      titleParams: { name: 'Chegar a 78 kg' },
      details: [
        { labelKey: 'assistant.confirm.label.data', value: 'Peso' },
        { labelKey: 'assistant.confirm.label.effect', value: 'Os 2 registros de peso deste objetivo também serão apagados, e isso não pode ser desfeito. Se quiser só tirar da lista, arquive.' },
      ],
    });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await goalsOf(world)).toEqual([]);
    // The name of the goal has its target.
    expect(summariesOf(world)).toEqual(['Excluir “Peso”']);

    world.model.add(call('delete_goal', { goalId }), say('Não achei.'));
    await world.send('apaga de novo', guilherme);
    expect(world.lastAnswers()[0]?.content).toContain('not_found');
  });

  it('in a list with others, the highest level counts and the line says what goes with it', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { goalId } = await goalOf(world);
    const other = await goalOf(world, { type: 'body_measure', measureId: 'circumference-neck', unit: 'cm', initialValue: 40, targetValue: 38 });
    await world.onScreen(PEOPLE.guilherme, 'health', 'RecordProgress', { memberId: world.family.guilhermeId, measureId: 'body-weight', value: 84, date: TODAY });
    world.model.add({ calls: [['delete_goal', { goalId }], ['delete_goal', { goalId: other.goalId }]] });
    const card = cardOf((await world.send('apaga os dois', guilherme)).events);
    expect(card).toMatchObject({ level: 'reinforced', titleKey: 'assistant.confirm.title.batch' });
    expect((card.details as Array<{ value: string }>).map(({ value }) => value)).toEqual([
      expect.stringContaining('Excluir “Peso”: Os 2 registros de peso'),
      expect.stringContaining('Excluir “Pescoço”: O objetivo só tem o registro de partida'),
    ]);
  });
});

describe('body assessments, with the real services', () => {
  const skinfolds = [
    { measureId: 'skinfold-chest', value: 12 },
    { measureId: 'skinfold-abdominal', value: 20 },
    { measureId: 'skinfold-thigh', value: 15.5 },
  ];

  it('records every measure after a touch, once, with each value on the card and none on record', async () => {
    const world = await makeWorld(new ScriptedModel(call('record_body_assessment', { protocolId: 'jackson-pollock-3-male', date: '2026-12-07', measures: skinfolds })));
    const { events } = await world.send('minhas dobras de ontem: 12, 20 e 15,5', guilherme);
    expect(events.flatMap(streamErrors)).toEqual([]);
    const card = cardOf(events);
    expect(card).toMatchObject({
      level: 'simple',
      titleKey: 'assessment.confirmTitle',
      titleParams: { date: '7 de dezembro' },
      details: [
        { labelKey: 'assistant.confirm.label.change', value: '3 dobras (Jackson e Pollock, homens)' },
        { labelKey: 'assistant.confirm.label.data', value: 'Peitoral 12 mm · Abdominal 20 mm · Coxa 15,5 mm' },
      ],
    });
    expect(await entriesOf(world)).toEqual([]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await entriesOf(world)).map(({ value, date }) => [value, date])).toEqual([[12, '2026-12-07'], [20, '2026-12-07'], [15.5, '2026-12-07']]);
    expect(summariesOf(world)).toEqual(['Salvar a avaliação de 7 de dezembro']);
  });

  it('a long one fits in the card, with no value left out', async () => {
    const world = await makeWorld(new ScriptedModel());
    const all = ['neck', 'shoulders', 'chest', 'waist', 'abdomen', 'hips', ...['arm-relaxed', 'arm-flexed', 'forearm', 'thigh', 'calf'].flatMap((part) => [`${part}-right`, `${part}-left`])];
    world.model.add(call('record_body_assessment', { memberId: world.family.liaId, protocolId: 'circumferences-full', date: TODAY, measures: all.map((part, index) => ({ measureId: `circumference-${part}`, value: 40 + index })) }));
    const { events } = await world.send('as medidas da lia', guilherme);
    expect(events.flatMap(streamErrors)).toEqual([]);
    const values = (cardOf(events).details as Array<{ value: string }>).map(({ value }) => value);
    expect(values.slice(0, 2)).toEqual(['Lia', 'Circunferências completas']);
    expect(values.slice(2).join(' · ').match(/\d+ cm/g)).toEqual(all.map((_part, index) => `${40 + index} cm`));
  });

  it.each([
    ['a measure is missing', { protocolId: 'jackson-pollock-3-male', measures: skinfolds.slice(1) }, 'also needs: skinfold-chest'],
    ['there is one too many', { protocolId: 'jackson-pollock-3-male', measures: [...skinfolds, { measureId: 'body-weight', value: 80 }] }, 'Not in the protocol: body-weight'],
    ['one is repeated', { protocolId: null, measures: [skinfolds[0], skinfolds[0]] }, 'goes in once'],
    ['the day has not come', { protocolId: null, date: '2026-12-09', measures: skinfolds }, 'in the future'],
  ])('when %s, says so before the touch', async (_when, args, reason) => {
    const world = await makeWorld(new ScriptedModel(call('record_body_assessment', { date: TODAY, ...args }), say('Falta uma medida.')));
    const { events } = await world.send('minha avaliação', guilherme);
    expect(events.filter(({ type }) => type === 'part.added')).toEqual([]);
    expect(world.lastAnswers()[0]?.content).toContain(reason);
  });
});
