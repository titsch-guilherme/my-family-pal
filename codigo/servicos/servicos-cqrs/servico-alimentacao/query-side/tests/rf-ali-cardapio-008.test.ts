import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-008 Navegar entre semanas e consultar semanas passadas', () => {
  it('[RF-ALI-CARDAPIO-008] C01 Navegação', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    expect((await h.get<Record<string, any>>(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: '2026-12-14' })).body).toEqual({ menu: null });
    expect((await h.get<Record<string, any>>(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: WEEK })).body.menu.weekStart).toBe(WEEK);
  });

  it('[RF-ALI-CARDAPIO-008] C02 Semana passada', async () => {
    // A past week is read like any other; the commands refuse to change it (command side, RN-ALI-CARDAPIO-011).
    const h = await makeHarness();
    await seedMenu(h.views, exampleMenu({ menuId: 'MENU-0', weekStart: '2026-11-30', status: 'approved', approvedAt: '2026-11-29T20:00:00.000Z', meals: [], coverage: [], warnings: [] }));
    const { menu } = (await h.get<Record<string, any>>(PEOPLE.marina, 'GetWeeklyMenu', { weekStart: '2026-11-30' })).body;
    expect(menu).toMatchObject({ menuId: 'MENU-0', status: 'approved', approvedAt: '2026-11-29T20:00:00.000Z' });
  });
});
