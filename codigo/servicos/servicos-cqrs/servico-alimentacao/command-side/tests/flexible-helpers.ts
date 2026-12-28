// A week with a breakfast and a lunch whose bread and rice can be flexible (RF-ALI-CARDAPIO-014, -017).

import { expect } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, generate, menuOf, setTargets } from './menu-helpers.ts';

export const SATURDAY = '2026-12-12';

/** Per 100 g or mL: calories, protein, carbs and fat. */
const FOODS = {
  'Pão francês': [300, 9, 50, 3],
  Ovo: [150, 13, 0, 11],
  'Arroz branco cru': [362, 7, 80, 0.5],
  'Peito de frango': [165, 31, 0, 3.6],
  'Leite de coco': [190, 2, 3, 19],
  'Lanche pronto': [200, 10, 34.9, 2],
  'Jantar pronto': [300, 22.5, 25, 10],
} as const;
export type FoodName = keyof typeof FOODS;

export const PAO = 'Pão com ovos mexidos';
export const CURRY = 'Frango ao curry com arroz';
export const BOTH: ReadonlyArray<FoodName> = ['Pão francês', 'Arroz branco cru'];

/** One serving of each recipe a day: 1,968 kcal and 186.4 g of carbs, 60 g of them of the bread and 37 g of the rice. */
export const makeWorld = async (flexible: ReadonlyArray<FoodName>, harness?: Awaited<ReturnType<typeof makeHarness>>) => {
  const h = harness ?? (await makeHarness());
  const foods = {} as Record<FoodName, string>;
  for (const [name, [kcal, proteinG, carbsG, fatG]] of Object.entries(FOODS)) {
    const body = { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values: { kcal, proteinG, carbsG, fatG } };
    foods[name as FoodName] = (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', body)).foodId;
  }
  const recipes: Record<string, string> = {};
  const add = async (name: string, servings: number, meals: string[], lines: ReadonlyArray<readonly [FoodName, number]>) => {
    const ingredients = lines.map(([food, quantity]) => ({ foodId: foods[food], measureId: 'gram', quantity, flexible: flexible.includes(food) }));
    recipes[name] = (await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', { familyId: FAMILY, name, servings, meals, ingredients })).recipeId;
  };
  await add(PAO, 1, ['breakfast'], [['Pão francês', 120], ['Ovo', 100]]);
  await add(CURRY, 4, ['lunch'], [['Peito de frango', 500], ['Arroz branco cru', 185], ['Leite de coco', 600]]);
  await add('Lanche', 1, ['afternoon_snack'], [['Lanche pronto', 100]]);
  await add('Jantar', 1, ['dinner'], [['Jantar pronto', 200]]);

  const mealOf = (meal: string, date = SATURDAY) => (menuOf(h)!.meals as Array<Record<string, any>>).find((m) => m.date === date && m.meal === meal)!;
  return {
    h,
    foods,
    recipes,
    targets: (memberId: string, targets: object) => setTargets(h, memberId, { mode: 'grams', kcal: null, proteinG: null, carbsG: null, fatG: null, ...targets }),
    generate: async (extra: object = {}) => {
      const reply = await generate(h, WEEK, extra);
      expect(reply.status).toBeLessThan(300);
      return reply.body.result;
    },
    /** What the menu changed for the member in the meal, by food name. */
    changed: (meal: string, memberId: string, date?: string) => {
      const serving = mealOf(meal, date).servings.find((s: { memberId: string }) => s.memberId === memberId);
      const names = new Map(Object.entries(foods).map(([name, id]) => [id, name]));
      return Object.fromEntries(Object.entries(serving.ingredientAmounts ?? {}).map(([id, amount]) => [names.get(id)!, amount]));
    },
    serving: (meal: string, memberId: string) => mealOf(meal).servings.find((s: { memberId: string }) => s.memberId === memberId),
    carbs: (memberId: string) => menuOf(h)!.coverage.find((c: { memberId: string; date: string }) => c.memberId === memberId && c.date === SATURDAY).percent.carbs as number,
    change: (body: object) => h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId: menuOf(h)!.menuId, date: SATURDAY, ...body }),
  };
};
