import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';
import { NEXT_WEEK, PAST_WEEK, generate, menuOf, seedRecipes } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-008 Navegar entre semanas e consultar semanas passadas', () => {
  it('[RF-ALI-CARDAPIO-008] C01 Navegação', async () => {
    // Future weeks can be planned (RN-ALI-CARDAPIO-011).
    const h = await makeHarness();
    await seedRecipes(h);
    expect((await generate(h, NEXT_WEEK)).status).toBe(200);
    expect(menuOf(h, NEXT_WEEK)!.weekStart).toBe(NEXT_WEEK);
  });

  it('[RF-ALI-CARDAPIO-008] C02 Semana passada', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    const reply = await generate(h, PAST_WEEK);
    expect(reply.status).toBe(409);
    expect(reply.body.code).toBe('past-week');
    // A menu of a week that is over is read-only: changes are refused.
    h.store.records.set(`${FAMILY}#menu#${PAST_WEEK}`, { familyId: FAMILY, kind: 'menu', id: PAST_WEEK, version: 1, data: { familyId: FAMILY, menuId: 'M-PAST', weekStart: PAST_WEEK, status: 'approved', meals: [], warnings: [], changes: [] } } as never);
    expect((await h.send(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: 'M-PAST' })).body.code).toBe('past-week');
    expect((await h.send(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId: 'M-PAST', date: '2026-12-01', meal: 'lunch' })).body.code).toBe('past-week');
  });
});
