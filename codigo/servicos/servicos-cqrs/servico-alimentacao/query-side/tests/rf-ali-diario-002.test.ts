import { describe, expect, it } from 'vitest';
import { entry, seedEntries } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { exampleMenu, seedMenu } from './menu-helpers.ts';

describe('RF-ALI-DIARIO-002 Navegar entre os dias', () => {
  it('[RF-ALI-DIARIO-002] C01 Dia anterior pelas setas', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry({ date: '2026-12-07' }));
    const r = await h.get<{ date: string; entries: unknown[] }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-07' });
    expect(r.body).toMatchObject({ date: '2026-12-07', entries: [expect.anything()] });
  });

  it('[RF-ALI-DIARIO-002] C03 Dia futuro mostra o planejado', async () => {
    const h = await makeHarness();
    // Friday 11 is beyond tomorrow in any time zone: a future day.
    await seedMenu(h.views, exampleMenu({ status: 'approved', meals: exampleMenu().meals.map((m) => ({ ...m, date: '2026-12-11' })) }));
    const r = await h.get<Record<string, any>>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-11' });
    // Marina eats 1 serving of the planned lunch (620.04 kcal); the breakfast does not list her, so she eats 1 serving too.
    expect(r.body.plannedMeals).toEqual([
      { meal: 'breakfast', recipeId: 'R-OMELETE', recipeName: 'Omelete de legumes', itemKind: 'recipe', portion: 1, kcal: 205 },
      { meal: 'lunch', recipeId: 'R-CURRY', recipeName: 'Frango ao curry com arroz integral', itemKind: 'recipe', portion: 1, kcal: 620 },
    ]);
    expect(r.body).toMatchObject({ entries: [], estimated: true, totals: { kcal: 825, proteinG: 56.5 } });
    // Guilherme's own portions.
    const g = await h.get<Record<string, any>>(PEOPLE.guilherme, 'GetFoodDiary', { memberId: MEMBERS.guilherme, date: '2026-12-11' });
    expect(g.body.plannedMeals.map((m: any) => m.portion)).toEqual([2, 1.5]);
  });

  it('[RF-ALI-DIARIO-002] C04 Planejado não conta como consumido', async () => {
    // Today: the planned dinner comes as a plan, outside the totals, until "Comi o planejado".
    const today = await makeHarness();
    await seedMenu(today.views, exampleMenu({ meals: exampleMenu().meals.map((m) => ({ ...m, date: '2026-12-08' })) }));
    const t = await today.get<Record<string, any>>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-08' });
    expect(t.body).toMatchObject({ estimated: false, totals: { kcal: 0 } });
    expect(t.body.plannedMeals).toHaveLength(2);

    const h = await makeHarness();
    // Um registro num dia futuro (não deveria existir) nunca conta: o futuro só mostra o planejado.
    await seedEntries(h.views, entry({ date: '2026-12-12' }));
    const r = await h.get<{ entries: unknown[]; totals: { kcal: number }; estimated: boolean; plannedMeals: unknown[] }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-12' });
    expect(r.body).toMatchObject({ entries: [], totals: { kcal: 0 }, estimated: true });
  });

  it('[RF-ALI-DIARIO-002] C05 Dia futuro sem cardápio', async () => {
    const h = await makeHarness();
    const r = await h.get<{ plannedMeals: unknown[]; estimated: boolean }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-14' });
    expect(r.body).toMatchObject({ plannedMeals: [], estimated: true });
    const bad = await h.get(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-02-30' });
    expect([400, 422]).toContain(bad.status);
  });

  it('[RF-ALI-DIARIO-006] C05 Trocar um item: o item trocado mantém a marca "do cardápio"', async () => {
    const h = await makeHarness();
    const menuRef = { menuId: 'M1', meal: 'dinner' as const };
    await seedEntries(h.views, entry({ meal: 'dinner', menuRef }), entry({ meal: 'dinner', kind: 'planned', menuRef }), entry({ meal: 'lunch' }));
    const r = await h.get<{ entries: Array<{ meal: string; kind: string; fromMenu?: boolean }> }>(PEOPLE.marina, 'GetFoodDiary', { memberId: MEMBERS.marina, date: '2026-12-08' });
    expect(r.body.entries.map((e) => [e.meal, e.kind, e.fromMenu])).toEqual([
      ['dinner', 'food', true],
      ['dinner', 'planned', true],
      ['lunch', 'food', undefined],
    ]);
  });
});
