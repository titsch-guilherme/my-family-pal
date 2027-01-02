import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;

type World = Awaited<ReturnType<typeof makeWorld>>;
interface Doc {
  readonly kind: string;
  readonly id: string;
  readonly name: string;
  readonly memberId: string;
  readonly active?: boolean;
  readonly cycle?: ReadonlyArray<{ readonly workoutId: string | null }>;
  readonly days?: ReadonlyArray<{ readonly weekday: string; readonly workoutId: string | null; readonly time?: string | null }>;
  readonly exercises: ReadonlyArray<{ readonly exerciseId: string; readonly sets: ReadonlyArray<{ readonly loadKg?: number }> }>;
}

const reps = (count: number, each: number) => Array.from({ length: count }, () => ({ reps: each }));
const PUSH = { name: 'A · Empurrar', estimatedMinutes: 45, exercises: [{ exerciseId: 'barbell-bench-press', name: 'Supino', sets: reps(4, 10), restSeconds: 90 }, { exerciseId: 'push-up', name: 'Flexão', sets: [{ reps: 12 }, { reps: 10 }] }] };
const CORE = { name: 'B · Core', exercises: [{ exerciseId: 'plank', name: 'Prancha', sets: [{ durationSeconds: 40 }, { durationSeconds: 40 }], restSeconds: 45 }] };
const CYCLE = { name: 'Força', model: 'cycle', workouts: [PUSH, CORE], cycle: [PUSH.name, CORE.name, null] };

const docsOf = ({ healthCommands }: World, kind: string) => ([...healthCommands.repo.docs.values()] as unknown as Doc[]).filter((doc) => doc.kind === kind);
const activeOf = (world: World, memberId: string) => docsOf(world, 'PLAN').find((plan) => plan.memberId === memberId && plan.active);
const setup = () => makeWorld(new ScriptedModel());

const propose = async (world: World, args: object, input: string | object = 'monta um treino', user: string = guilherme) => {
  world.model.add(call('propose_workout_plan', args));
  const { events } = await world.send(input, user);
  expect(events.flatMap(streamErrors)).toEqual([]);
  return { card: cardOf(events), conversationId: conversationOf(events) };
};
const refused = async (world: World, args: object, user: string = guilherme) => {
  world.model.add(call('propose_workout_plan', args), say('Não deu.'));
  await world.send('pedido', user);
  return world.lastAnswers()[0]?.content;
};
const partsOf = async (world: World, conversationId: string) => (await world.read(conversationId, guilherme)).messages.at(-1).parts;

describe('a workout plan put together on request, with the real services', () => {
  it('[RF-IA-PLANOS-001] C02 Cartão de proposta', async () => {
    const world = await setup();
    const { card } = await propose(world, CYCLE);
    expect(card).toMatchObject({
      type: 'proposal',
      kind: 'workout_plan',
      title: 'Força',
      subtitle: 'Ciclo de 3 dias · 2 treinos, 1 folga',
      noticeKey: 'assistant.proposal.notice',
      saveEnabled: true,
      state: 'pending',
      items: [
        { title: 'A · Empurrar', detail: 'Dia 1 · 2 exercícios · 45 min', lines: [expect.stringMatching(/^Supino.* · 4 × 10 · 90 s$/), expect.stringMatching(/ · 2 × 12, 10 · 90 s$/)] },
        { title: 'B · Core', detail: 'Dia 2 · 1 exercício', lines: [expect.stringMatching(/^Prancha.* · 2 × 40 s · 45 s$/)] },
      ],
    });
    expect(card).not.toHaveProperty('target');
    expect(card).not.toHaveProperty('noticeEmphasis');
    expect(docsOf(world, 'WORKOUT')).toEqual([]);
  });

  it('what was wrong with a card that nobody saw is not told with the one that came after it (DEC-2954)', async () => {
    const world = await setup();
    const invented = { ...CORE, exercises: [{ exerciseId: 'flying-carpet', name: 'Tapete', sets: reps(3, 10) }] };
    const wrong = { ...call('propose_workout_plan', { ...CYCLE, workouts: [PUSH, invented] }), deltas: ['Confira as cargas antes de salvar.'] };
    world.model.add(wrong, { ...call('propose_workout_plan', CYCLE), deltas: ['Um exercício não existia. Vou trocar e enviar o plano de novo.'] });
    const { events } = await world.send('monta um treino', guilherme);
    expect(cardOf(events)).toMatchObject({ kind: 'workout_plan' });
    expect((await partsOf(world, conversationOf(events))).map(({ type, text }: { type: string; text?: string }) => text ?? type)).toEqual(['Confira as cargas antes de salvar.', 'proposal']);
  });

  it('[RF-IA-PLANOS-001] C03 Só exercícios da biblioteca', async () => {
    const world = await setup();
    const invented = { ...CORE, exercises: [{ exerciseId: 'flying-carpet', name: 'Tapete', sets: reps(3, 10) }] };
    expect(await refused(world, { ...CYCLE, workouts: [PUSH, invented] })).toContain('Not in the library');
  });

  it('says made up ids, wrong names and wrong targets in as few refusals as it can, with both ways out of a name', async () => {
    const world = await setup();
    const [bench, pushUp] = PUSH.exercises;
    const misnamed = { ...PUSH, exercises: [bench, { ...pushUp, name: 'Flexão de braço' }] };
    const madeUp = await refused(world, { ...CYCLE, workouts: [misnamed, { ...CORE, exercises: [{ exerciseId: 'flying-carpet', name: 'Tapete', sets: reps(3, 10) }] }] });
    expect(madeUp).toContain('Not in the library: \\"flying-carpet\\"');
    expect(madeUp).toMatch(/if they are the same, keep the id and send the name .*Flexão.*; if not, use the id/);
    const offTarget = await refused(world, { ...CYCLE, workouts: [misnamed, { ...CORE, exercises: [{ exerciseId: 'plank', name: 'Prancha', sets: reps(3, 10) }] }] });
    expect(offTarget).toContain('needs durationSeconds');
    expect(offTarget).toContain('Flexão de braço');
  });

  it('refuses an id that is of another exercise, in the language of the app, and does not save the name', async () => {
    const world = await setup();
    const [bench, ...others] = PUSH.exercises;
    const swapped = { ...PUSH, exercises: [{ ...bench, name: 'Supino com halteres' }, ...others] };
    expect(await refused(world, { ...CYCLE, workouts: [swapped, CORE] })).toMatch(/barbell-bench-press.* is of .*Supino.*, not of .*Supino com halteres/);
    const { card } = await propose(world, CYCLE);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(JSON.stringify(docsOf(world, 'WORKOUT'))).not.toContain('"name":"Supino"');
    world.model.add(call('search_exercises', { text: 'bench press' }), say('Found.'));
    await world.send({ text: 'bench press', locale: 'en-US' }, guilherme);
    const found = /"exerciseId\\?":\\?"(barbell-bench-press)\\?".*?"name\\?":\\?"([^"\\]+)/.exec(JSON.stringify(world.lastAnswers()))?.[2];
    expect(found).toBe('Barbell bench press');
    const inEnglish = { ...CYCLE, workouts: [{ ...PUSH, exercises: [{ ...bench, name: found }] }, { ...CORE, exercises: CORE.exercises.map((each) => ({ ...each, name: 'Plank' })) }] };
    expect((await propose(world, inEnglish, { text: 'plan', locale: 'en-US' })).card.type).toBe('proposal');
  });

  it('shows the note of an exercise whole, or asks for a shorter one', async () => {
    const world = await setup();
    const noted = (note: string, sets: readonly object[] = reps(3, 10)) => ({ ...CYCLE, workouts: [PUSH, { ...CORE, exercises: [{ exerciseId: 'barbell-bench-press', name: 'Supino', sets, note }] }] });
    const { card } = await propose(world, noted('Desça devagar'));
    expect(card).toMatchObject({ items: [{}, { lines: [expect.stringMatching(/ · Desça devagar$/)] }] });
    expect(await refused(world, noted('a'.repeat(61)))).toContain('must NOT have more than 60');
    const long = Array.from({ length: 20 }, (_, index) => ({ reps: 100 + index }));
    expect(await refused(world, noted('a'.repeat(60), long))).toMatch(/does not fit in the card/);
  });

  it('[RF-IA-PLANOS-001] C04 Ajustar por conversa', async () => {
    const world = await setup();
    const first = await propose(world, CYCLE);
    const second = await propose(world, { ...CYCLE, workouts: [PUSH], cycle: [PUSH.name] }, { text: 'tira o core', conversationId: first.conversationId });
    // The model adjusts it from what it asked for, with the ids that the card does not show.
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('barbell-bench-press');
    expect((await world.read(first.conversationId, guilherme)).messages[1].parts[0]).toMatchObject({ state: 'superseded' });
    expect(second.card).toMatchObject({ items: [{ title: 'A · Empurrar' }] });
    expect(docsOf(world, 'WORKOUT')).toEqual([]);
  });

  it('[RF-IA-PLANOS-001] C09 Proposta expira: outro pedido, que não é ajuste dela', async () => {
    const world = await setup();
    const { card, conversationId } = await propose(world, CYCLE);
    world.model.add(say('Três pessoas.'));
    await world.send({ conversationId, text: 'quantos somos?' }, guilherme);
    // While it was being answered, the model did not take it for one that ran out of time.
    expect(JSON.stringify(world.model.requests.at(-1)?.messages)).toContain('superseded');
    expect((await world.read(conversationId, guilherme)).messages[1].parts[0]).toMatchObject({ state: 'expired' });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('expired');
    expect(docsOf(world, 'WORKOUT')).toEqual([]);
    // It can still be adjusted, and is then replaced.
    await propose(world, { ...CYCLE, workouts: [PUSH], cycle: [PUSH.name] }, { text: 'tira o core do plano', conversationId });
    expect((await world.read(conversationId, guilherme)).messages[1].parts[0]).toMatchObject({ state: 'superseded' });
  });

  it('a question about the plan already saved is answered, without a notice that nothing was changed (DIV-2830)', async () => {
    const world = await setup();
    const { card, conversationId } = await propose(world, CYCLE);
    const ask = async (text: string, ...answers: Parameters<typeof world.model.add>) => {
      world.model.add(...answers);
      return (await world.send({ text, conversationId }, guilherme)).events.at(-1)?.type;
    };
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    for (const text of ['o que esse plano inclui?', 'você salvou o plano?']) expect(await ask(text, say('O plano está salvo.'), say('Sim.'))).toBe('message.completed');
    // Something asked for, and not done, is still said.
    expect(await ask('apaga o treino B', say('Treino B apagado.'), say('Sim.'))).toBe('message.failed');
    // Also with a verb that is not in the list of requests.
    expect(await ask('renomeia o treino B', say('Treino B renomeado.'), say('Sim.'))).toBe('message.failed');
    // The person reads only the second answer, which takes the first one back (DIV-2876).
    expect(await ask('você registrou o jantar?', say('Sim, registrei o jantar.'), say('Não registrei o jantar.'))).toBe('message.completed');
    expect((await world.read(conversationId, guilherme)).messages.at(-1).parts).toEqual([{ type: 'text', text: 'Não registrei o jantar.' }]);
    // And so is one that was never saved.
    const { conversationId: other } = await propose(world, CYCLE);
    world.model.add(say('O plano está salvo.'), say('Sim.'));
    expect((await world.send({ text: 'você salvou o plano?', conversationId: other }, guilherme)).events.at(-1)?.type).toBe('message.failed');
  });

  it('[RF-IA-PLANOS-001] C06 Salvar', async () => {
    const world = await setup();
    const { guilhermeId } = world.family;
    await propose(world, { ...CYCLE, name: 'Antigo' }).then(({ card }) => world.touch(card.pendingActionId, 'confirm', guilherme));
    const old = activeOf(world, guilhermeId);
    const { card, conversationId } = await propose(world, CYCLE);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    const plan = activeOf(world, guilhermeId);
    expect(plan?.name).toBe('Força');
    expect(plan?.cycle?.map(({ workoutId }) => docsOf(world, 'WORKOUT').find(({ id }) => id === workoutId)?.name)).toEqual(['A · Empurrar', 'B · Core', undefined]);
    expect(docsOf(world, 'PLAN').find(({ id }) => id === old?.id)?.active).toBe(false);
    expect(docsOf(world, 'WORKOUT')).toHaveLength(4);
    expect(await partsOf(world, conversationId)).toMatchObject([{ state: 'saved', link: { destination: 'health.plan', entityId: guilhermeId } }]);
    expect((await world.actionsOf(guilherme)).items.map(({ summary, outcome }) => `${summary} (${outcome})`)).toEqual(expect.arrayContaining(['Novo treino: A · Empurrar (done)', 'Criar plano de treino: Força (done)']));
  });

  it('[RF-IA-PLANOS-001] C07 Tudo ou nada', async () => {
    const world = await setup();
    const { card, conversationId } = await propose(world, CYCLE);
    world.refusing.add('SetWorkoutPlan');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    expect(docsOf(world, 'WORKOUT')).toEqual([]);
    expect(await partsOf(world, conversationId)).toMatchObject([{ type: 'proposal', state: 'pending' }, { messageKey: 'assistant.proposal.saveFailedPlan' }]);
    expect((await world.actionsOf(guilherme)).items.filter(({ undone }) => undone)).toHaveLength(2);
    // Another touch creates everything again: the first ones are gone.
    world.refusing.clear();
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(docsOf(world, 'WORKOUT')).toHaveLength(2);
    expect(activeOf(world, world.family.guilhermeId)?.cycle?.[0]?.workoutId).toBe(docsOf(world, 'WORKOUT').find(({ name }) => name === PUSH.name)?.id);
    expect((await world.actionsOf(guilherme)).items.filter(({ undone }) => undone)).toEqual([]);
  });

  it('what could not be taken back is said, and another touch does not save it twice', async () => {
    const world = await setup();
    const { card, conversationId } = await propose(world, CYCLE);
    world.refusing.add('SetWorkoutPlan').add('DeleteWorkout');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    world.refusing.clear();
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
    expect(docsOf(world, 'WORKOUT')).toHaveLength(2);
    expect(await partsOf(world, conversationId)).toMatchObject([
      { type: 'proposal', state: 'discarded' },
      { type: 'result_card', title: 'Novo treino: A · Empurrar' },
      { type: 'result_card', title: 'Novo treino: B · Core' },
      { type: 'notice', messageKey: 'assistant.error.partial', params: { item: 'Criar plano de treino: Força' } },
    ]);
  });

  it('an answer that was lost undoes nothing, and another touch goes on without saving anything twice', async () => {
    for (const command of ['SetWorkoutPlan', 'CreateWorkout']) {
      const world = await setup();
      const { guilhermeId } = world.family;
      const { card, conversationId } = await propose(world, CYCLE);
      world.lost.add(command);
      expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('failed');
      const parts = await partsOf(world, conversationId);
      expect(parts[0]).toMatchObject({ type: 'proposal', state: 'pending' });
      if (command === 'SetWorkoutPlan') {
        // The plan was saved after all: its workouts are still there.
        expect(activeOf(world, guilhermeId)?.cycle?.filter(({ workoutId }) => workoutId)).toHaveLength(2);
        expect(parts.slice(1)).toMatchObject([{ type: 'result_card' }, { type: 'result_card' }, { messageKey: 'assistant.error.partial', params: { item: 'Criar plano de treino: Força' } }]);
      }
      world.lost.clear();
      expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
      expect(docsOf(world, 'WORKOUT')).toHaveLength(2);
      expect(docsOf(world, 'PLAN')).toHaveLength(1);
      expect(activeOf(world, guilhermeId)?.cycle?.filter(({ workoutId }) => workoutId)).toHaveLength(2);
      expect(await partsOf(world, conversationId)).toMatchObject([{ type: 'proposal', state: 'saved' }]);
      expect(await partsOf(world, conversationId)).toHaveLength(1);
    }
  });

  it('discarded after an answer that was lost, the record still says what was made', async () => {
    const world = await setup();
    const { card } = await propose(world, CYCLE);
    world.lost.add('SetWorkoutPlan');
    await world.touch(card.pendingActionId, 'confirm', guilherme);
    expect(await world.touch(card.pendingActionId, 'reject', guilherme)).toBe('discarded');
    expect(docsOf(world, 'WORKOUT')).toHaveLength(2);
    const outcomes = (await world.actionsOf(guilherme)).items.map(({ summary, outcome }) => `${summary} (${outcome})`);
    expect(outcomes).toEqual(expect.arrayContaining(['Novo treino: A · Empurrar (done)', 'Novo treino: B · Core (done)', 'Criar plano de treino: Força (failed)']));
  });

  it('[RF-IA-PLANOS-001] C08 Descartar', async () => {
    const world = await setup();
    const { card } = await propose(world, CYCLE);
    expect(await world.touch(card.pendingActionId, 'reject', guilherme)).toBe('discarded');
    expect(docsOf(world, 'WORKOUT')).toEqual([]);
  });

  it('[RF-IA-PLANOS-001] C09 Proposta expira', async () => {
    const world = await setup();
    const { card, conversationId } = await propose(world, CYCLE);
    world.wait(30 * 60_000);
    expect(await partsOf(world, conversationId)).toMatchObject([{ state: 'expired' }]);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('expired');
  });

  it('[RF-IA-PLANOS-001] C10 Cargas', async () => {
    const world = await setup();
    const { guilhermeId } = world.family;
    const session = (sessionId: string, performedAt: string, sets: readonly object[]) =>
      world.onScreen(PEOPLE.guilherme, 'health', 'LogWorkoutSession', { memberId: guilhermeId, sessionId, workoutId: null, performedAt, exercises: [{ exerciseId: 'barbell-bench-press', sets }] });
    await session('01JEXAMPLESESSION000000001', '2026-11-24T12:00:00Z', [{ setIndex: 0, reps: 10, loadKg: 60 }]);
    await session('01JEXAMPLESESSION000000002', '2026-12-01T12:00:00Z', [{ setIndex: 0, reps: 10, loadKg: 40 }, { setIndex: 1, reps: 8, loadKg: 42.5 }]);
    const { card } = await propose(world, CYCLE);
    expect(card).toMatchObject({ items: [{ lines: [expect.stringContaining('4 × 10 · 40 kg, 42,5 kg, 42,5 kg, 42,5 kg · 90 s'), expect.not.stringContaining('kg')] }, {}] });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    expect(docsOf(world, 'WORKOUT').find(({ name }) => name === PUSH.name)?.exercises[0]?.sets.map(({ loadKg }) => loadKg)).toEqual([40, 42.5, 42.5, 42.5]);
    // A set without load keeps its place, and does not take the one of the next.
    await session('01JEXAMPLESESSION000000003', '2026-12-02T12:00:00Z', [{ setIndex: 0, reps: 10 }, { setIndex: 1, reps: 10, loadKg: 40 }, { setIndex: 2, reps: 8, loadKg: 50 }]);
    await world.touch((await propose(world, CYCLE)).card.pendingActionId, 'confirm', guilherme);
    expect(docsOf(world, 'WORKOUT').filter(({ name }) => name === PUSH.name).at(-1)?.exercises[0]?.sets.map(({ loadKg }) => loadKg)).toEqual([undefined, 40, 50, 50]);
    await world.onScreen(PEOPLE.guilherme, 'family', 'UpdateMyPreferences', { familyId: undefined, units: { value: { bodyWeight: 'kg', bodyMeasures: 'cm', trainingLoad: 'lb', food: 'metric' }, updatedAt: '2026-12-08T12:00:00.000Z' } });
    expect((await propose(world, CYCLE)).card).toMatchObject({ items: [{ lines: [expect.stringContaining('88,2 lb, 110,2 lb, 110,2 lb'), expect.anything()] }, {}] });
    const withLoad = { ...PUSH, exercises: [{ exerciseId: 'push-up', name: 'Flexão', sets: [{ reps: 10, loadKg: 20 }] }] };
    expect(await refused(world, { ...CYCLE, workouts: [withLoad, CORE] })).toContain('additional properties');
  });

  it('[RF-IA-PLANOS-001] C12 Para o dependente', async () => {
    const world = await setup();
    const { liaId } = world.family;
    const days = [{ weekday: 'thu', workout: PUSH.name }, { weekday: 'mon', workout: PUSH.name, time: '07:00' }];
    const { card } = await propose(world, { memberId: liaId, name: 'Da Lia', model: 'weekly', workouts: [PUSH], days });
    expect(card).toMatchObject({ target: { memberId: liaId, displayName: 'Lia' }, subtitle: 'Por dia da semana · 1 treino', noticeKey: 'assistant.proposal.notice', noticeEmphasis: true, items: [{ detail: 'segunda-feira 07:00, quinta-feira · 2 exercícios · 45 min' }] });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('saved');
    const workoutId = docsOf(world, 'WORKOUT')[0]?.id;
    expect(activeOf(world, liaId)?.days?.filter((day) => day.workoutId)).toMatchObject([{ weekday: 'mon', workoutId, time: '07:00' }, { weekday: 'thu', workoutId }]);
  });

  it('[RF-IA-PLANOS-001] C13 Sem permissão', async () => {
    const world = await setup();
    expect(await refused(world, { ...CYCLE, memberId: world.family.marinaId }, PEOPLE.lia.userId)).toContain('"denied"');
    expect((await propose(world, CYCLE, 'monta para mim', PEOPLE.lia.userId)).card).toMatchObject({ noticeEmphasis: true });
  });

  it('that does not hold together goes back to the model, with what is wrong', async () => {
    const world = await setup();
    const superset = { ...PUSH, exercises: [{ ...PUSH.exercises[0], supersetGroup: 1 }] };
    const problems: ReadonlyArray<readonly [object, string]> = [
      [{ ...CYCLE, workouts: [PUSH, PUSH] }, 'its own name'],
      [{ ...CYCLE, cycle: [PUSH.name] }, 'in no day of the plan'],
      [{ ...CYCLE, cycle: [PUSH.name, CORE.name, 'C'] }, 'not the name of a workout'],
      [{ ...CYCLE, model: 'weekly' }, 'takes \\"days\\"'],
      [{ ...CYCLE, workouts: [superset, CORE] }, '2 to 4 exercises in a row'],
      [{ ...CYCLE, workouts: [PUSH, { ...CORE, exercises: [{ exerciseId: 'plank', name: 'Prancha', sets: reps(3, 10) }] }] }, 'needs durationSeconds'],
    ];
    for (const [args, problem] of problems) expect(await refused(world, args)).toContain(problem);
  });
});
