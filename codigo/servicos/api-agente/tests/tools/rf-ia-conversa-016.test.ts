import { describe, expect, it } from 'vitest';
import type { ViewCard } from '../../src/domain/conversation.ts';
import { makeChat, type Service } from '../chat.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';

const TODAY = '2026-12-08';
const ZERO = { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 };
const EMPTY_DAY = { date: TODAY, entries: [], totals: ZERO, targets: null, remainingKcal: null, meals: [] };
const GUIDE = { exerciseId: 'pull-up', origin: 'base', name: 'Barra fixa', primaryMuscles: ['back'], secondaryMuscles: ['biceps'], equipment: 'bodyweight', logType: 'reps', status: 'active' };

/** The cards of an answer that made one query, with what the service returns to it. */
const cardsFor = async (tool: string, args: object, body: unknown): Promise<readonly ViewCard[]> => {
  const service: Service = () => Response.json(body);
  const { events } = await (await makeChat(new ScriptedModel(call(tool, args), say('Aqui está.')), { service })).send('mostra');
  expect(events.at(-1)).toMatchObject({ state: 'complete' });
  return events.flatMap((event) => (event.type === 'part.added' ? [event.part as ViewCard] : []));
};

describe('RF-IA-CONVERSA-016 Cartões de visualização', () => {
  it('[RF-IA-CONVERSA-016] C07 Sem dados', async () => {
    const [card, ...others] = await cardsFor('get_food_diary', { memberId: 'guilherme', date: TODAY }, EMPTY_DAY);
    expect(others).toEqual([]);
    expect(card).toMatchObject({ kind: 'day_summary', title: 'Hoje', emptyKey: 'assistant.view.empty.day', link: { destination: 'nutrition.diary' } });
    // No number is made up.
    expect(card).not.toHaveProperty('stats');
    expect(card).not.toHaveProperty('rows');
    expect(await cardsFor('get_weekly_menu', { weekStart: '2026-12-07' }, { menu: null })).toEqual([]);
    expect(await cardsFor('get_workout_plan', { memberId: 'guilherme' }, { active: null, next: null, inactivePlans: [] })).toEqual([]);
    expect(await cardsFor('get_progress_history', { memberId: 'guilherme', measureId: 'body-weight' }, { items: [], targetValue: null })).toEqual([]);
    expect(await cardsFor('get_exercise', { exerciseId: 'pull-up' }, GUIDE)).toEqual([]);
  });

  it('cuts the steps of an exercise to what fits in the card', async () => {
    const [card] = await cardsFor('get_exercise', { exerciseId: 'pull-up' }, { ...GUIDE, steps: ['Segure a barra.', 'x'.repeat(700), ...Array.from({ length: 10 }, () => 'Suba.')] });
    const steps = card?.steps as readonly string[];
    expect(steps).toHaveLength(8);
    expect(steps[0]).toBe('Segure a barra.');
    expect(steps[1]).toMatch(/^x{239}…$/);
  });
});
