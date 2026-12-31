import { describe, expect, it } from 'vitest';
import { briefOf } from '../src/adapters/outbound/tools/brief.ts';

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
});
