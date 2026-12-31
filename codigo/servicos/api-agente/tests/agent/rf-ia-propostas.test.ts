import { describe, expect, it } from 'vitest';
import { cardOf, conversationOf, makeChat, type Service } from '../chat.ts';
import { NOW } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';

const VALUES = { kcal: 130, proteinG: 2.5, carbsG: 28, fatG: 0.2 };
const foodOf = (foodId: string) => ({ foodId, name: foodId === 'rice' ? 'Arroz' : 'Feijão', state: 'solid', per100: VALUES, allergens: [], notForDiets: [], measures: [] });
const EXERCISE = { exerciseId: 'push-up', name: 'Flexão', origin: 'library', logType: 'reps', muscles: ['chest'], equipment: [] };
const MEAL = { meal: 'lunch', items: [{ kind: 'food', foodId: 'rice', name: 'Arroz', measureId: 'gram', quantity: 150 }, { kind: 'food', foodId: 'beans', name: 'Feijão', measureId: 'gram', quantity: 100 }] };
const PLAN = { name: 'Força', model: 'cycle', workouts: [{ name: 'A', exercises: [{ exerciseId: 'push-up', name: 'Flexão', sets: [{ reps: 10 }] }] }], cycle: ['A', null] };

/** The services as the contracts describe them; `down` refuses what has one of the foods. */
const setup = async (tool: string, args: object) => {
  const clock = { now: NOW };
  const down = { current: false };
  const service: Service = ({ query, params, body }) => {
    if (query === 'GetFood') return Response.json(foodOf(String(params.foodId)));
    if (query === 'GetDietaryRestrictions') return Response.json({ diet: null, restrictions: [], allergies: [] });
    if (query === 'GetExercise') return Response.json(EXERCISE);
    if (query === 'GetExerciseHistory') return Response.json({ items: [] });
    if (down.current && JSON.stringify(body).includes('beans')) return Response.json({ code: 'food-not-found' }, { status: 404 });
    return Response.json({ commandId: 'c', status: 'completed', result: { entryIds: ['entry-1', 'entry-2'] } });
  };
  const chat = await makeChat(new ScriptedModel(call(tool, args), say('Pronto.')), { service, clock: { now: () => clock.now } });
  const { events } = await chat.send('pedido');
  const commands = () => chat.calls.filter(({ body }) => body !== undefined).map(({ query }) => query);
  const parts = async () => (await chat.read(conversationOf(events))).messages.at(-1).parts;
  return { chat, clock, down, card: cardOf(events), commands, parts };
};

describe('RF-IA-FERRAMENTAS-003 Ferramentas espelham commands e queries', () => {
  it('[RF-IA-FERRAMENTAS-003] C02 Ferramenta de proposta não grava', async () => {
    const { chat, card, commands } = await setup('propose_meal_log', MEAL);
    expect(card.type).toBe('proposal');
    expect(commands()).toEqual([]);
    await chat.touch(card.pendingActionId);
    expect(commands()).toEqual(['LogFood']);
  });
});

describe('RF-IA-REGISTRO-001 Registrar uma refeição a partir de uma descrição livre', () => {
  it('[RF-IA-REGISTRO-001] C03 Registrar', async () => {
    const { chat, card, commands, parts } = await setup('propose_meal_log', MEAL);
    expect(commands()).toEqual([]);
    expect(await chat.touch(card.pendingActionId)).toBe('saved');
    expect(await chat.touch(card.pendingActionId)).toBe('saved');
    expect(commands()).toEqual(['LogFood']);
    expect(chat.calls.find(({ query }) => query === 'LogFood')).toMatchObject({
      body: { meal: 'lunch', items: [{ foodId: 'rice', quantity: 150 }, { foodId: 'beans', quantity: 100 }] },
      headers: { authorization: 'Bearer token-of-guilherme', 'idempotency-key': expect.any(String) },
    });
    expect(await parts()).toMatchObject([{ type: 'proposal', state: 'saved' }]);
  });

  it('[RF-IA-REGISTRO-001] C13 Tudo ou nada', async () => {
    const { chat, card, down, commands, parts } = await setup('propose_meal_log', MEAL);
    down.current = true;
    expect(await chat.touch(card.pendingActionId)).toBe('failed');
    // One command with every item: the service logs all of them or none.
    expect(commands()).toEqual(['LogFood']);
    expect(await parts()).toMatchObject([{ type: 'proposal', state: 'pending' }, { messageKey: 'assistant.proposal.logFailed' }]);
  });
});

describe('RF-IA-PLANOS-001 Sugerir e montar um plano de treino', () => {
  it('[RF-IA-PLANOS-001] C09 Proposta expira', async () => {
    const { chat, card, clock, commands, parts } = await setup('propose_workout_plan', PLAN);
    expect(card).toMatchObject({ state: 'pending', expiresAt: new Date(NOW.getTime() + 30 * 60_000).toISOString() });
    clock.now = new Date(NOW.getTime() + 30 * 60_000);
    expect(await parts()).toMatchObject([{ type: 'proposal', state: 'expired' }]);
    expect(await chat.touch(card.pendingActionId)).toBe('expired');
    expect(commands()).toEqual([]);
  });
});
