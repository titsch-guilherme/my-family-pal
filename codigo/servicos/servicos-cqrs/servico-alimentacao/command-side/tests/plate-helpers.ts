// A lunch of four foods, one of them picked by the ladle, for the meals with several items (RF-ALI-CARDAPIO-021).

import PreviewMenuDay from '@mfp/contracts/nutrition/queries/PreviewMenuDay.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { expect } from 'vitest';
import { FAMILY, PEOPLE, devActor, makeHarness } from './helpers.ts';
import { WEEK, generate, mealOf, menuOf } from './menu-helpers.ts';

export const SATURDAY = '2026-12-12';
export const ON_SATURDAY = { date: SATURDAY, meal: 'lunch' } as const;

const matchesContract = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 }).compile(PreviewMenuDay.properties.result);

/** Per 100 g: calories, protein, carbs and fat. */
const FOODS = {
  arroz: { name: 'Arroz integral cozido', values: [120, 2.6, 25, 1] },
  feijao: { name: 'Feijão preto cozido', values: [77, 4.5, 14, 0.5], measures: [{ kind: 'custom', name: 'concha', baseAmount: 90 }] },
  ovo: { name: 'Ovo cozido', values: [150, 13, 1, 10], measures: [{ kind: 'unit', baseAmount: 50 }] },
  salada: { name: 'Salada de folhas', values: [20, 1.5, 3, 0.2] },
  frango: { name: 'Peito de frango grelhado', values: [160, 32, 0, 3], notForDiets: ['vegetarian'] },
  queijo: { name: 'Queijo minas', values: [240, 17, 3, 18], allergens: ['milk'] },
} as const;
export type Food = keyof typeof FOODS;

export const makePlates = async () => {
  const h = await makeHarness();
  const ids = {} as Record<Food, string>;
  const measures = {} as Record<Food, string>;
  for (const [key, spec] of Object.entries(FOODS)) {
    const { name, values, ...rest } = spec as { name: string; values: readonly number[]; measures?: ReadonlyArray<object> };
    const [kcal, proteinG, carbsG, fatG] = values;
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values: { kcal, proteinG, carbsG, fatG }, ...rest });
    ids[key as Food] = foodId;
    measures[key as Food] = (h.food(foodId)!.measures as Array<{ measureId: string }>)[0]?.measureId ?? 'gram';
  }
  const pick = (food: Food, quantity: number, measureId = measures[food]) => ({ itemKind: 'food', itemId: ids[food], measureId, quantity });
  const lunch = [pick('arroz', 150), pick('feijao', 1), pick('ovo', 1), pick('salada', 60)];
  const update = (body: object) => h.send(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId: menuOf(h)!.menuId, ...ON_SATURDAY, ...body });
  return {
    h,
    ids,
    pick,
    lunch,
    /** A menu with these items for Saturday's lunch, and nothing else unless said. */
    plan: (items: ReadonlyArray<object>, others: ReadonlyArray<object> = [], missing = 'empty') => generate(h, WEEK, { plan: { choices: [{ ...ON_SATURDAY, items }, ...others], missing } }),
    update,
    change: async (body: object) => expect((await update(body)).status).toBe(200),
    meal: () => mealOf(h, SATURDAY, 'lunch')!,
    /** What a member eats of each item, in the order of the meal. */
    eats: (memberId: string) => mealOf(h, SATURDAY, 'lunch')!.items.map((i: any) => i.servings.find((s: any) => s.memberId === memberId).quantity) as number[],
    preview: async (payload: object) => {
      const res = await h.app.inject({
        method: 'POST',
        url: '/api/nutrition/v1/queries/PreviewMenuDay',
        headers: { 'x-dev-actor': devActor(PEOPLE.guilherme.userId) },
        payload: { familyId: FAMILY, date: SATURDAY, choices: [], ...payload },
      });
      const body = res.json();
      if (res.statusCode === 200) expect(matchesContract(body), JSON.stringify(matchesContract.errors)).toBe(true);
      return { status: res.statusCode, body: body as Record<string, any> };
    },
  };
};
