import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { exampleMenu, seedMenu } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-011 Consultar o cardápio de hoje', () => {
  it('[RF-ALI-CARDAPIO-011] C01 Hoje', async () => {
    // "Today" is the client's day: it asks by date and picks the meals of that day.
    const h = await makeHarness();
    await seedMenu(h.views);
    const { menu } = (await h.get<Record<string, any>>(PEOPLE.lia, 'GetWeeklyMenu', { date: '2026-12-09' })).body;
    const today = menu.meals.filter((m: any) => m.date === '2026-12-09');
    expect(today[0].recipeName).toBe('Omelete de legumes');
    expect(today[0].servings.find((s: any) => s.memberId === MEMBERS.lia).servings).toBe(1);
  });

  it('[RF-ALI-CARDAPIO-011] C02 Cardápio em rascunho', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, exampleMenu({ status: 'draft' }));
    expect((await h.get<Record<string, any>>(PEOPLE.lia, 'GetWeeklyMenu', { date: '2026-12-09' })).body.menu.status).toBe('draft');
  });
});
