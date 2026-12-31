import { describe, expect, it } from 'vitest';
import { briefOf } from '../src/adapters/outbound/tools/brief.ts';
import { makeChat } from './chat.ts';
import { ScriptedModel, call, say } from './scripted-model.ts';

describe('search results for the model', () => {
  it('leaves out of each food what only get_food needs to say, and what is empty', () => {
    const rice = { foodId: 'f1', source: 'base', name: 'Arroz cozido', brand: null, verified: true, defaultMeasure: 'cup', defaultQuantity: 1, perDefault: { kcal: 205 }, nutrients: { sodium: 1.9 } };
    expect(briefOf('SearchFoods', { items: [rice, { foodId: 'f2', verified: false }], nextCursor: 'n' })).toEqual({
      items: [
        { foodId: 'f1', source: 'base', name: 'Arroz cozido', defaultMeasure: 'cup', defaultQuantity: 1, perDefault: { kcal: 205 } },
        { foodId: 'f2', verified: false },
      ],
      nextCursor: 'n',
    });
  });

  it('leaves the other answers as they came', () => {
    const recipes = { items: [{ recipeId: 'r1', photo: null }] };
    expect(briefOf('SearchRecipes', recipes)).toBe(recipes);
    expect(briefOf('SearchExercises', null)).toBeNull();
  });

  it('reaches the model already short, in the conversation', async () => {
    const service = () => Response.json({ items: [{ foodId: 'food-1', name: 'Arroz cozido', brand: null, nutrients: { sodium: 1.9 } }] });
    const chat = await makeChat(new ScriptedModel(call('search_foods', { text: 'arroz cozido' }), say('Achei.')), { service });
    await chat.send({ text: 'procura arroz' });
    const sent = JSON.stringify(chat.model.requests[1]?.messages);
    expect(sent).toContain('food-1');
    expect(sent).not.toMatch(/nutrients|sodium|brand/);
  });
});
