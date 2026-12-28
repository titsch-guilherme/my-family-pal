import GetFoodDiary from '@mfp/contracts/nutrition/queries/GetFoodDiary.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { expectResult } from './contract.ts';
import { TODAY, entry, seedEntries } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { exampleMenu, seedMenu } from './menu-helpers.ts';

const { guilherme, marina } = MEMBERS;
const values = (kcal: number, proteinG: number, carbsG: number, fatG: number) => ({ kcal, proteinG, carbsG, fatG });
const rice = { foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g' as const, amount: 46.25, measure: null, values: values(167.425, 3.2375, 37, 0.23125) };
const fillet = { measureId: 'fillet', measureName: 'filé', baseAmount: 125 };
const chicken = { foodId: 'F-CHICKEN', name: 'Peito de frango', unit: 'g' as const, amount: 125, measure: fillet, values: values(206.25, 38.75, 0, 4.5) };

const menu = () =>
  exampleMenu({
    status: 'approved',
    meals: [
      {
        date: TODAY,
        meal: 'lunch',
        recipe: { recipeId: 'R-CURRY', name: 'Frango ao curry com arroz', perServing: values(373.7, 42, 37, 4.7), flexibleIngredients: [rice], otherIngredients: [chicken] },
        servings: [{ memberId: guilherme, servings: 1.5, manual: false, ingredientAmounts: { 'F-RICE': 80 } }, { memberId: marina, servings: 1, manual: false }],
      },
      { date: TODAY, meal: 'dinner', recipe: { recipeId: 'R-SOUP', name: 'Sopa de lentilha', perServing: values(380, 24, 52, 8) }, servings: [{ memberId: guilherme, servings: 1, manual: false }] },
    ],
  });

describe('RF-ALI-DIARIO-019 Ajustar os ingredientes ao registrar', () => {
  it('[RF-ALI-DIARIO-019] C01 o planejado traz cada ingrediente na quantidade do membro no cardápio', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menu());
    const mine = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: guilherme, date: TODAY });
    expectResult(GetFoodDiary, mine.body);
    const [lunch, dinner] = mine.body.plannedMeals;
    expect(lunch.ingredients).toEqual([
      { foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g', flexible: true, recipeAmount: 69.38, amount: 80, recipeValues: values(251.1, 4.9, 55.5, 0.3), values: values(289.6, 5.6, 64, 0.4) },
      { foodId: 'F-CHICKEN', name: 'Peito de frango', unit: 'g', measure: fillet, flexible: false, recipeAmount: 187.5, amount: 187.5, recipeValues: values(309.4, 58.1, 0, 6.8), values: values(309.4, 58.1, 0, 6.8) },
    ]);
    // A menu from before the list has none.
    expect(dinner).not.toHaveProperty('ingredients');
    const hers = await h.get<Record<string, any>>(PEOPLE.marina, 'GetFoodDiary', { memberId: marina, date: TODAY });
    expect(hers.body.plannedMeals[0].ingredients.map((i: any) => i.amount)).toEqual([46.25, 125]);
  });

  it('[RN-ALI-DIARIO-022] em "Recentes", o prato vale o da receita: o ajuste é só do registro em que foi feito', async () => {
    const h = await makeHarness();
    const part = { unit: 'g' as const, measure: null, flexible: true };
    await seedEntries(
      h.views,
      entry({
        date: TODAY,
        kind: 'recipe',
        sourceId: 'R-CURRY',
        name: 'Frango ao curry com arroz',
        values: values(300, 40, 20, 5),
        nutrients: { sodium: 80, iron: 2 },
        ingredients: [
          { ...part, foodId: 'F-RICE', name: 'Arroz branco cru', recipeAmount: 50, amount: 25, values: values(180, 4, 40, 0), nutrients: { sodium: 10 } },
          { ...part, foodId: 'F-CREAM', name: 'Creme de leite', recipeAmount: 50, amount: 0, values: values(100, 1, 2, 10), nutrients: { sodium: 20 } },
          { ...part, foodId: 'F-CHICKEN', name: 'Peito de frango', recipeAmount: 125, amount: 125, values: values(210, 38, 0, 5), nutrients: { sodium: 75, iron: 2 } },
        ],
      }),
    );
    const { recent } = (await h.get<Record<string, any>>(PEOPLE.marina, 'ListRecentAndFavoriteItems', { memberId: marina })).body;
    expect(recent[0]).toMatchObject({ itemId: 'R-CURRY', values: values(490, 43, 42, 15), nutrients: { sodium: 105, iron: 2 } });
  });
});
