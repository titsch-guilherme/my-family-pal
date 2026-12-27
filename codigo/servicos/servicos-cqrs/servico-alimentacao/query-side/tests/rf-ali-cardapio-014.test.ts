import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

const SATURDAY = '2026-12-12';

/** The curry of Saturday: 46.25 g of flexible rice per serving, adjusted for Guilherme and Marina. */
const flexibleMenu = () =>
  exampleMenu({
    meals: [
      {
        date: SATURDAY,
        meal: 'lunch',
        recipe: {
          recipeId: 'R-CURRY',
          name: 'Frango ao curry com arroz',
          perServing: { kcal: 658.7, proteinG: 45, carbsG: 41.5, fatG: 33.2 },
          flexibleIngredients: [{ foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g', amount: 46.25, measure: null, values: { kcal: 167.425, proteinG: 3.2375, carbsG: 37, fatG: 0.23125 } }],
        },
        servings: [
          { memberId: MEMBERS.guilherme, servings: 1, manual: false, ingredientAmounts: { 'F-RICE': 60 } },
          { memberId: MEMBERS.marina, servings: 1, manual: false, ingredientAmounts: { 'F-RICE': 60 }, manualIngredients: ['F-RICE'] },
          { memberId: MEMBERS.lia, servings: 1, manual: false },
        ],
      },
      exampleMenu().meals[0]!,
    ],
  });

describe('RF-ALI-CARDAPIO-014 Ajustar os ingredientes flexíveis à meta de cada membro', () => {
  it('[RF-ALI-CARDAPIO-014] C08 Ver as quantidades de todos e o total a preparar', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, flexibleMenu());
    const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK });
    const lunch = body.menu.meals.find((m: any) => m.date === SATURDAY);
    expect(lunch.flexibleIngredients).toEqual([
      {
        foodId: 'F-RICE',
        name: 'Arroz branco cru',
        unit: 'g',
        amountPerServing: 46.25,
        members: [
          { memberId: MEMBERS.guilherme, amount: 60, adjusted: true, manual: false },
          { memberId: MEMBERS.marina, amount: 60, adjusted: true, manual: true },
          { memberId: MEMBERS.lia, amount: 46.25, adjusted: false, manual: false },
        ],
        totalAmount: 166.25,
      },
    ]);
    expect(lunch.servings[0]).toEqual({ memberId: MEMBERS.guilherme, servings: 1, manual: false });
    // A recipe without flexible ingredients stays as before.
    expect(body.menu.meals.find((m: any) => m.date !== SATURDAY)).not.toHaveProperty('flexibleIngredients');
  });

  it('[RN-ALI-CARDAPIO-017] o planejado do Hoje conta as quantidades do membro', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, flexibleMenu());
    const kcalOf = async (memberId: string) => {
      const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetFoodDiary', { memberId, date: SATURDAY });
      return [body.plannedMeals[0].kcal, body.totals.kcal, body.totals.carbsG];
    };
    // 13.75 g more of rice are 49.8 kcal and 11 g of carbs.
    expect(await kcalOf(MEMBERS.guilherme)).toEqual([708.5, expect.closeTo(708.5, 0), expect.closeTo(52.5, 0)]);
    expect(await kcalOf(MEMBERS.lia)).toEqual([658.7, expect.closeTo(658.7, 0), expect.closeTo(41.5, 0)]);
  });
});
