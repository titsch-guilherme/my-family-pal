import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, seedMenu } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-001 Ver o cardápio da semana', () => {
  it('[RF-ALI-CARDAPIO-001] C01 Ver um dia', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    const reply = await h.get<Record<string, any>>(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: WEEK });
    expect(reply.status).toBe(200);
    const menu = reply.body.menu;
    expect(menu).toMatchObject({ menuId: 'MENU-1', weekStart: WEEK, status: 'draft', includeLateSnack: false, approvedAt: null });
    const wednesday = menu.meals.filter((m: any) => m.date === '2026-12-09');
    expect(wednesday.map((m: any) => m.meal)).toEqual(['breakfast', 'lunch']);
    expect(wednesday[1]).toEqual({
      date: '2026-12-09',
      meal: 'lunch',
      recipeId: 'R-CURRY',
      recipeName: 'Frango ao curry com arroz integral',
      itemKind: 'recipe',
      servings: [
        { memberId: MEMBERS.guilherme, servings: 1.5, manual: true },
        { memberId: MEMBERS.marina, servings: 1, manual: false },
      ],
      leftoverOf: null,
      perServing: { kcal: 620, proteinG: 43, carbsG: 50, fatG: 15 },
    });
    // A date inside the week finds the same menu.
    expect((await h.get<Record<string, any>>(PEOPLE.marina, 'GetWeeklyMenu', { date: '2026-12-11' })).body.menu.menuId).toBe('MENU-1');
    expect((await h.get(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: '2026-12-08' })).status).toBe(422);
  });

  it('[RF-ALI-CARDAPIO-001] C02 Semana sem cardápio', async () => {
    const h = await makeHarness();
    const reply = await h.get<Record<string, any>>(PEOPLE.lia, 'GetWeeklyMenu', { weekStart: WEEK });
    expect(reply.status).toBe(200);
    expect(reply.body).toEqual({ menu: null });
  });
});
