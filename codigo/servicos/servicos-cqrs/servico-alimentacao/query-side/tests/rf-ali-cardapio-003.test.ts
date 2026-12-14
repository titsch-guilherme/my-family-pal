import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, seedMenu } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-003 Ver a cobertura das metas por membro e por dia', () => {
  it('[RF-ALI-CARDAPIO-003] C01 Cobertura do dia', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    const { menu } = (await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK })).body;
    expect(menu.coverage.find((c: any) => c.memberId === MEMBERS.marina)).toEqual({ memberId: MEMBERS.marina, date: '2026-12-09', percent: { kcal: 92, protein: 98, carbs: 97, fat: 96 } });
  });

  it('[RF-ALI-CARDAPIO-003] C02 Valores da meta não aparecem', async () => {
    // Adults see everyone's coverage (PQ-028); a dependent with an account sees only his own (the contract's rule).
    const h = await makeHarness();
    await seedMenu(h.views);
    const adult = (await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK })).body.menu;
    expect(adult.coverage.map((c: any) => c.memberId).sort()).toEqual([MEMBERS.guilherme, MEMBERS.marina]);
    expect(adult.warnings).toContain(`coverage:${MEMBERS.marina}:2026-12-10:protein:70`);
    const lia = (await h.get<Record<string, any>>(PEOPLE.lia, 'GetWeeklyMenu', { weekStart: WEEK })).body.menu;
    expect(lia.coverage).toEqual([]);
    expect(lia.warnings).toEqual(['repeated-recipes']);
    // The coverage carries %, never the grams of the target.
    expect(JSON.stringify(adult.coverage)).not.toContain('proteinG');
  });

  it('[RF-ALI-CARDAPIO-003] C03 Membro sem meta', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    const { menu } = (await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetWeeklyMenu', { weekStart: WEEK })).body;
    expect(menu.coverage.some((c: any) => c.memberId === MEMBERS.lia)).toBe(false);
  });
});
