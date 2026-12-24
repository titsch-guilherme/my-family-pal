import { describe, expect, it } from 'vitest';
import type { MenuRecord } from '../src/application/menu-queries.ts';
import { FAMILY, MEMBERS, PEOPLE, familyFood, foodEvent, makeHarness } from './helpers.ts';
import { exampleMenu, seedMenu } from './menu-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

const PAO = familyFood();
const ARROZ = 'alimento-arroz-branco-cozido';
const setEvent = (foodId: string) => ({ ...foodEvent('FoodUpdated', foodId), type: 'mfp.nutrition.FoodMenuMealsSet.v1' });
const mark = async (h: Harness, foodId: string, meals: string[], version = 1) => {
  h.source.putRecord({ familyId: FAMILY, kind: 'foodmeals', id: foodId, version, data: { foodId, meals } });
  await h.container.project(setEvent(foodId));
};
const getFood = (h: Harness, foodId: string, extra: Record<string, string> = {}) => h.get<Record<string, any>>(PEOPLE.lia, 'GetFood', { foodId, ...extra });

const CAFE = {
  recipeId: 'F-CAFE',
  name: 'Café com leite',
  perServing: { kcal: 100, proteinG: 5, carbsG: 8, fatG: 5 },
  food: { measureId: 'M1', quantity: 1, basis: { unit: 'mL' as const, measures: [{ measureId: 'M1', name: 'xícara', baseAmount: 200 }] } },
};
const serving = { quantity: 1, measureId: 'M1', measureName: 'xícara', baseAmount: 200, baseUnit: 'mL' };

describe('RF-ALI-ALIMENTO-019 Refeições em que o alimento entra no cardápio', () => {
  it('[RF-ALI-ALIMENTO-019] C01 Marcar as refeições de um alimento da família', async () => {
    const h = await makeHarness([PAO]);
    expect((await getFood(h, PAO.foodId)).body.menuMeals).toEqual([]);
    // Read your own write: the food waits for the marking (ADR-0078).
    const versions = `foodmeals/${PAO.foodId}:1`;
    expect((await getFood(h, PAO.foodId, { versions })).status).toBe(409);
    await mark(h, PAO.foodId, ['breakfast', 'afternoon_snack', 'late_snack']);
    // A dependent only sees it.
    expect((await getFood(h, PAO.foodId, { versions })).body).toMatchObject({ source: 'family', menuMeals: ['breakfast', 'afternoon_snack', 'late_snack'] });
  });

  it('[RF-ALI-ALIMENTO-019] C02 Marcar um alimento do catálogo base', async () => {
    const h = await makeHarness();
    await mark(h, ARROZ, ['lunch', 'dinner']);
    expect((await getFood(h, ARROZ)).body).toMatchObject({ source: 'base', menuMeals: ['lunch', 'dinner'] });
    await mark(h, ARROZ, [], 2);
    expect((await getFood(h, ARROZ)).body.menuMeals).toEqual([]);
  });

  it('[RF-ALI-ALIMENTO-019] C03 O cardápio usa o alimento nas refeições marcadas', async () => {
    const h = await makeHarness();
    const base = exampleMenu();
    const menu: MenuRecord = { ...base, meals: base.meals.map((m) => (m.meal === 'breakfast' ? { ...m, date: '2026-12-08', recipe: CAFE } : m)) };
    await seedMenu(h.views, menu);
    const week = (await h.get<Record<string, any>>(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: '2026-12-07' })).body.menu;
    expect(week.meals.map((m: any) => [m.itemKind, m.recipeId, m.serving])).toEqual([['food', 'F-CAFE', serving], ['recipe', 'R-CURRY', undefined]]);
    const diary = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.guilherme, date: '2026-12-08' });
    expect(diary.body.plannedMeals).toEqual([{ meal: 'breakfast', recipeId: 'F-CAFE', recipeName: 'Café com leite', itemKind: 'food', serving, portion: 2, kcal: 200 }]);
  });

  it('[RF-ALI-ALIMENTO-019] excluir o alimento da família tira a marcação da leitura', async () => {
    const h = await makeHarness([PAO]);
    await mark(h, PAO.foodId, ['breakfast']);
    await h.container.project(foodEvent('FoodDeleted', PAO.foodId));
    expect(await h.views.progressOf(FAMILY, 'foodmeals', PAO.foodId)).toBe('removed');
  });
});
