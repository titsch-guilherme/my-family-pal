// A meal of the menu with several foods and recipes, as the family's screens read it (RF-ALI-CARDAPIO-021).
import GetFoodDiary from '@mfp/contracts/nutrition/queries/GetFoodDiary.v1.json' with { type: 'json' };
import GetWeeklyMenu from '@mfp/contracts/nutrition/queries/GetWeeklyMenu.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { expectResult } from './contract.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

const SATURDAY = '2026-12-12';
const { guilherme, lia } = MEMBERS;

/** 150 g of rice and one serving of curry, whose flexible rice was adjusted for Guilherme. */
const RICE = {
  recipeId: 'F-ARROZ',
  name: 'Arroz integral cozido',
  perServing: { kcal: 180, proteinG: 3.9, carbsG: 37.5, fatG: 1.5 },
  food: { measureId: 'gram', quantity: 150, basis: { unit: 'g' as const, measures: [{ measureId: 'gram', name: 'g', baseAmount: 1 }] } },
};
const CURRY = {
  recipeId: 'R-CURRY',
  name: 'Frango ao curry',
  perServing: { kcal: 400, proteinG: 40, carbsG: 20, fatG: 18 },
  flexibleIngredients: [{ foodId: 'F-BATATA', name: 'Batata', unit: 'g' as const, amount: 100, measure: null, values: { kcal: 80, proteinG: 2, carbsG: 18, fatG: 0 } }],
};
const RICE_SERVINGS = [{ memberId: guilherme, quantity: 225, manual: false }, { memberId: lia, quantity: 75, manual: true }];
const CURRY_SERVINGS = [{ memberId: guilherme, quantity: 1, manual: false, ingredientAmounts: { 'F-BATATA': 150 } }, { memberId: lia, quantity: 0.5, manual: false }];
const PLATE = {
  date: SATURDAY,
  meal: 'lunch' as const,
  recipe: { recipeId: 'F-ARROZ', name: 'Arroz integral cozido e frango ao curry', perServing: { kcal: 580, proteinG: 43.9, carbsG: 57.5, fatG: 19.5 } },
  servings: [{ memberId: guilherme, servings: 1.5, manual: false }, { memberId: lia, servings: 0.5, manual: false }],
};
const whole = exampleMenu({ meals: [{ ...PLATE, items: [{ recipe: RICE, quantity: 150, servings: RICE_SERVINGS }, { recipe: CURRY, quantity: 1, servings: CURRY_SERVINGS }] }] });
/** The same menu as the command side stores it, with each dish once (ADR-0096 §5). */
const stored = { ...whole, dishes: [RICE, CURRY], meals: [{ ...PLATE, items: [{ dish: 0, quantity: 150, servings: RICE_SERVINGS }, { dish: 1, quantity: 1, servings: CURRY_SERVINGS }] }] } as unknown as typeof whole;

describe('RF-ALI-CARDAPIO-021 Refeição com vários itens', () => {
  it('[RN-ALI-CARDAPIO-026] a semana traz cada item, quanto cada um come e o total', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, stored);
    const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK });
    expectResult(GetWeeklyMenu, body);
    const [lunch] = body.menu.meals;
    expect(lunch).toMatchObject({ recipeName: PLATE.recipe.name, perServing: { kcal: 580 } });
    expect(lunch.items).toMatchObject([
      { itemId: 'F-ARROZ', itemKind: 'food', quantity: 150, members: RICE_SERVINGS, totalQuantity: 300 },
      { itemId: 'R-CURRY', itemKind: 'recipe', quantity: 1, totalQuantity: 1.5, flexibleIngredients: [{ foodId: 'F-BATATA', totalAmount: 200, members: [{ amount: 150, adjusted: true }, { amount: 50, adjusted: false }] }] },
    ]);
    // 1.5 × 180 of rice, and 400 of curry with 50 g more of potato.
    expect(body.menu.dayTotals.find((t: any) => t.memberId === guilherme).values.kcal).toBe(710);
  });

  it('[RF-ALI-CARDAPIO-021] C09 O diário mostra os itens do planejado com a parte do membro', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, stored);
    const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: guilherme, date: SATURDAY });
    expectResult(GetFoodDiary, body);
    expect(body.plannedMeals[0]).toMatchObject({ kcal: 710, items: [{ itemId: 'F-ARROZ', quantity: 225, kcal: 270 }, { itemId: 'R-CURRY', quantity: 1, kcal: 440 }] });
  });

  it('[RF-ALI-CARDAPIO-021] ADR-0096: o cardápio lido é o mesmo com o item guardado uma vez ou em cada refeição', async () => {
    const read = async (menu: typeof whole) => {
      const h = await makeHarness();
      await seedMenu(h.views, menu);
      return (await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK })).body;
    };
    expect(await read(stored)).toEqual(await read(whole));
  });
});
