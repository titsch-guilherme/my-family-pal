import GetWeeklyMenu from '@mfp/contracts/nutrition/queries/GetWeeklyMenu.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { expectResult } from './contract.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

const SATURDAY = '2026-12-12';
const { guilherme, marina, lia } = MEMBERS;

const menu = () =>
  exampleMenu({
    dailyTotals: { [guilherme]: { kcal: 90, proteinG: 1, carbsG: 0.5, fatG: 0.2 } },
    meals: [
      {
        date: SATURDAY,
        meal: 'lunch',
        recipe: {
          recipeId: 'R-CURRY',
          name: 'Frango ao curry com arroz',
          perServing: { kcal: 658.7, proteinG: 45, carbsG: 41.5, fatG: 33.2 },
          flexibleIngredients: [{ foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g', amount: 46.25, measure: null, values: { kcal: 167.425, proteinG: 3.2375, carbsG: 37, fatG: 0.23125 } }],
          otherIngredients: [{ foodId: 'F-CHICKEN', name: 'Peito de frango', unit: 'g', amount: 125, measure: null, values: { kcal: 206.25, proteinG: 38.75, carbsG: 0, fatG: 4.5 } }],
        },
        servings: [
          { memberId: guilherme, servings: 1, manual: false, ingredientAmounts: { 'F-RICE': 92.5 } },
          { memberId: lia, servings: 1, manual: false },
        ],
      },
      {
        date: SATURDAY,
        meal: 'dinner',
        recipe: { recipeId: 'R-SOUP', name: 'Sopa de lentilha', perServing: { kcal: 380, proteinG: 24, carbsG: 52, fatG: 8 } },
        servings: [{ memberId: guilherme, servings: 1.5, manual: false }, { memberId: marina, servings: 1, manual: false }],
      },
    ],
  });

describe('RF-ALI-CARDAPIO-015 Ver o impacto do ajuste no dia', () => {
  it('[RN-ALI-CARDAPIO-020] o cardápio traz o que vale cada ingrediente e o total do dia de cada membro', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menu());
    const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK });
    expectResult(GetWeeklyMenu, body);
    const [lunch, dinner] = body.menu.meals;
    expect(lunch.ingredients).toEqual([
      { foodId: 'F-RICE', name: 'Arroz branco cru', unit: 'g', flexible: true, amountPerServing: 46.25, values: { kcal: 167.4, proteinG: 3.2, carbsG: 37, fatG: 0.2 } },
      { foodId: 'F-CHICKEN', name: 'Peito de frango', unit: 'g', flexible: false, amountPerServing: 125, values: { kcal: 206.3, proteinG: 38.8, carbsG: 0, fatG: 4.5 } },
    ]);
    // A menu from before the list has none.
    expect(dinner).not.toHaveProperty('ingredients');
    const kcal = Object.fromEntries(body.menu.dayTotals.map((t: any) => [t.memberId, t.values.kcal]));
    // Guilherme: 90 of the daily foods, 658.7 + 167.425 (twice the rice) and 1.5 serving of soup.
    expect(kcal).toEqual({ [guilherme]: 1486.1, [lia]: 658.7, [marina]: 380 });
  });

  it('[RF-ALI-CARDAPIO-015] C01 Ver o impacto enquanto arrasta: o dia salvo é a conta que a barra mostra', async () => {
    const dayWith = async (rice: number) => {
      const h = await makeHarness();
      const { meals, ...rest } = menu();
      const [lunch, dinner] = meals;
      await seedMenu(h.views, { ...rest, meals: [{ ...lunch!, servings: lunch!.servings.map((s) => (s.memberId === guilherme ? { ...s, ingredientAmounts: { 'F-RICE': rice } } : s)) }, dinner!] });
      const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK });
      return { values: body.menu.dayTotals.find((t: any) => t.memberId === guilherme).values, rice: body.menu.meals[0].ingredients[0] };
    };
    const [before, after] = [await dayWith(80), await dayWith(100)];
    const twentyGrams = 20 / before.rice.amountPerServing;
    expect(after.values.kcal - before.values.kcal).toBeCloseTo(twentyGrams * before.rice.values.kcal, 0);
    expect(after.values.carbsG - before.values.carbsG).toBeCloseTo(twentyGrams * before.rice.values.carbsG, 0);
  });

  it('[RF-ALI-CARDAPIO-015] C05 Pessoa sem meta: o total do dia dela vem do mesmo jeito', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menu());
    const { body } = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK });
    expect(body.menu.dayTotals.find((t: any) => t.memberId === lia)).toMatchObject({ date: SATURDAY, values: { kcal: 658.7 } });
  });

  it('[RN-ALI-CARDAPIO-020] o dependente recebe só o próprio total', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menu());
    const { body } = await h.get<Record<string, any>>(PEOPLE.lia, 'GetWeeklyMenu', { weekStart: WEEK });
    expect(body.menu.dayTotals.map((t: any) => t.memberId)).toEqual([lia]);
  });
});
