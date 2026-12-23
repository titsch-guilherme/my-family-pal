// QRY-GetHomeNutritionSummary: the nutrition part of the Home panel (module 07, RN-INI-PAINEL-003, -008, -010, -011,
// -013 and -014, RN-INI-PASSOS-005).
import { describe, expect, it } from 'vitest';
import type { Meal } from '../src/domain/diary-view.ts';
import { TODAY, entry, kcalTarget, seedEntries, seedTargets } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';
import { exampleMenu, seedMenu } from './menu-helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;
interface Macro { consumedG: number; targetG: number | null }
interface Summary {
  members: Array<{
    memberId: string;
    today: { consumedKcal: number; targetKcal: number | null; carbs: Macro; protein: Macro; fat: Macro };
    days: Array<{ date: string; plannedMeals: Meal[]; loggedMeals: Meal[]; mealsComplete: boolean }>;
  }>;
  setup: Record<string, number | boolean>;
}

const ask = (h: Harness, from = TODAY, date = TODAY, who: Person = PEOPLE.guilherme) => h.get<Summary>(who, 'GetHomeNutritionSummary', { date, from });
const summary = async (h: Harness, from = TODAY, date = TODAY, who: Person = PEOPLE.guilherme) => {
  const reply = await ask(h, from, date, who);
  expect(reply.status, JSON.stringify(reply.body)).toBe(200);
  return reply.body;
};
const me = async (h: Harness, from = TODAY, date = TODAY) => (await summary(h, from, date)).members[0]!;

const mine = (meal: Meal, date = TODAY, over = {}) => entry({ memberId: MEMBERS.guilherme, meal, date, ...over });
const dish = (date: string, meal: Meal) => ({ date, meal, recipe: { recipeId: 'R', name: 'Prato', perServing: { kcal: 1, proteinG: 1, carbsG: 1, fatG: 1 } }, servings: [] });
const menuOf = (weekStart: string, ...meals: Array<ReturnType<typeof dish>>) => exampleMenu({ weekStart, meals });

describe('[RF-INI-PAINEL-002] diário da família', () => {
  it('[RF-INI-PAINEL-002] what each member ate today against the calorie target, and none for who has no target', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.guilherme, kcalTarget(2200));
    await seedEntries(h.views, mine('breakfast'), mine('lunch'), mine('dinner', '2026-12-07'), entry({ meal: 'lunch' }));
    const [first, second] = (await summary(h)).members;
    expect(first).toMatchObject({ memberId: MEMBERS.guilherme, today: { consumedKcal: 230.4, targetKcal: 2200 } });
    expect(second).toMatchObject({ memberId: MEMBERS.marina, today: { consumedKcal: 115.2, targetKcal: null } });
    expect(second?.days[0]).toMatchObject({ loggedMeals: ['lunch'], plannedMeals: [] });
  });
});

describe('[RF-INI-PAINEL-011] resumo do dia de quem está usando', () => {
  it('[RF-INI-PAINEL-011] the three macros against the target of each one', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.guilherme, kcalTarget(2000));
    await seedEntries(h.views, mine('breakfast'), mine('lunch'));
    expect((await me(h)).today).toEqual({
      consumedKcal: 230.4,
      targetKcal: 2000,
      carbs: { consumedG: 50.4, targetG: 250 },
      protein: { consumedG: 4.6, targetG: 100 },
      fat: { consumedG: 0.4, targetG: 67 },
    });
  });

  it('[RF-INI-PAINEL-011] a removed target counts as none', async () => {
    const h = await makeHarness();
    await seedTargets(h.views, MEMBERS.guilherme, null);
    expect((await me(h)).today).toMatchObject({ consumedKcal: 0, targetKcal: null, carbs: { consumedG: 0, targetG: null } });
  });
});

describe('[RF-INI-PAINEL-007] dia completo, a parte da alimentação', () => {
  it('[RF-INI-PAINEL-007] with a menu, every meal of the day has to be logged; another meal does not make up for it', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menuOf('2026-12-07', dish(TODAY, 'dinner'), dish(TODAY, 'breakfast')));
    await seedEntries(h.views, mine('breakfast'), mine('lunch'), mine('afternoon_snack'));
    expect((await me(h)).days).toEqual([{ date: TODAY, plannedMeals: ['breakfast', 'dinner'], loggedMeals: ['breakfast', 'lunch', 'afternoon_snack'], mealsComplete: false }]);
    await seedEntries(h.views, mine('dinner'));
    expect((await me(h)).days[0]?.mealsComplete).toBe(true);
  });

  it('[RF-INI-PAINEL-007] without a menu, three different meals complete the day', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, mine('breakfast'), mine('breakfast'), mine('lunch'));
    expect((await me(h)).days[0]?.mealsComplete).toBe(false);
    await seedEntries(h.views, mine('late_snack'));
    expect((await me(h)).days[0]?.mealsComplete).toBe(true);
  });
});

describe('[RF-INI-PAINEL-008] dias passados', () => {
  it('[RF-INI-PAINEL-008] each day by the menu of its own week, across weeks and months', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menuOf('2026-11-23', dish('2026-11-29', 'lunch')));
    await seedMenu(h.views, menuOf('2026-11-30', dish('2026-11-30', 'lunch'), dish('2026-12-01', 'dinner')));
    await seedEntries(h.views, mine('lunch', '2026-11-29'), mine('dinner', '2026-11-30'), mine('dinner', '2026-12-01'));
    const { days } = await me(h, '2026-11-28', '2026-12-02');
    expect(days.map((d) => [d.date, d.mealsComplete])).toEqual([['2026-11-28', false], ['2026-11-29', true], ['2026-11-30', false], ['2026-12-01', true], ['2026-12-02', false]]);
  });

  it('[RF-INI-PAINEL-008] a meal recorded late counts for the day it is recorded on', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, mine('breakfast', '2026-12-07'), mine('lunch', '2026-12-07'));
    expect((await me(h, '2026-12-07')).days[0]?.mealsComplete).toBe(false);
    await seedEntries(h.views, mine('dinner', '2026-12-07', { recordedAt: '2026-12-08T09:00:00.000Z' }));
    expect((await me(h, '2026-12-07')).days.map((d) => d.mealsComplete)).toEqual([true, false]);
  });

  it('[RF-INI-PAINEL-008] from 1 to 92 days', async () => {
    const h = await makeHarness();
    expect((await me(h, '2026-09-08')).days).toHaveLength(92);
    for (const from of ['2026-09-07', '2026-12-09']) expect((await ask(h, from)).status, from).toBe(400);
  });
});

describe('[RF-INI-PAINEL-012] cardápio da semana', () => {
  it('[RF-INI-PAINEL-012] planned and logged meals of each day, in the order of the day, each member with their own records', async () => {
    const h = await makeHarness();
    await seedMenu(h.views, menuOf('2026-12-07', dish('2026-12-07', 'dinner'), dish('2026-12-07', 'lunch'), dish(TODAY, 'lunch')));
    await seedEntries(h.views, mine('dinner', '2026-12-07'), mine('lunch', '2026-12-07'));
    const { members } = await summary(h, '2026-12-07');
    expect(members[0]?.days.map((d) => [d.plannedMeals, d.loggedMeals])).toEqual([[['lunch', 'dinner'], ['lunch', 'dinner']], [['lunch'], []]]);
    expect(members[1]?.days.map((d) => d.loggedMeals)).toEqual([[], []]);
  });
});

describe('[RF-INI-PAINEL-010] membros e acesso', () => {
  it('[RF-INI-PAINEL-010] who asks comes first, dependents included, and a removed member is out', async () => {
    const h = await makeHarness();
    const ids = async (who: Person) => (await summary(h, TODAY, TODAY, who)).members.map((m) => m.memberId);
    expect(await ids(PEOPLE.marina)).toEqual([MEMBERS.marina, MEMBERS.guilherme, MEMBERS.lia, MEMBERS.theo]);
    const stored = (await h.views.getDirectory(FAMILY))!;
    const members = stored.directory.members.map((m) => (m.memberId === MEMBERS.theo ? { ...m, status: 'removed' as const } : m));
    await h.views.putDirectory({ ...stored.directory, members }, stored.version);
    expect(await ids(PEOPLE.guilherme)).toEqual([MEMBERS.guilherme, MEMBERS.marina, MEMBERS.lia]);
  });

  it('[RF-INI-PAINEL-010] a dependent and whoever is not of the family get 403', async () => {
    const h = await makeHarness();
    for (const [who, code] of [[PEOPLE.lia, 'adult-required'], [PEOPLE.outsider, 'not-a-family-member']] as const) {
      const reply = await ask(h, TODAY, TODAY, who);
      expect([reply.status, reply.body.code]).toEqual([403, code]);
    }
  });
});

describe('[RF-INI-PASSOS-004] passos de Alimentação do guia', () => {
  it('[RF-INI-PASSOS-004] a new family has nothing done', async () => {
    expect((await summary(await makeHarness())).setup).toEqual({ adultsWithTargets: 0, adults: 2, recipesReady: 0, recipesRequired: 7, everHadMenu: false, loggedAnyMeal: false });
  });

  it('[RF-INI-PASSOS-004] C06 the counts of the menu guide, each step up to its minimum: 1 of 2, 3 of 3 and 0 of 2 make 4 of 7', async () => {
    const h = await makeHarness();
    const lunch = () => recipe({ meals: ['lunch'] });
    await seedRecipes(h.views, recipe({ meals: ['breakfast'] }), lunch(), lunch(), lunch(), lunch(), recipe({ meals: ['afternoon_snack'], ingredients: [] }));
    await seedTargets(h.views, MEMBERS.marina, kcalTarget(1800));
    await seedTargets(h.views, MEMBERS.lia, kcalTarget(1600));
    expect((await summary(h)).setup).toMatchObject({ recipesReady: 4, recipesRequired: 7, adultsWithTargets: 1, adults: 2 });
  });

  it('[RF-INI-PASSOS-004] a menu of any week counts, removed too, and so does a dismissed menu guide', async () => {
    const h = await makeHarness();
    await h.views.putRecordIfNewer({ familyId: FAMILY, kind: 'guide', id: `${MEMBERS.guilherme}#menu`, version: 1, data: {} });
    expect((await summary(h)).setup.everHadMenu).toBe(false);
    await seedMenu(h.views, menuOf('2026-06-01'));
    await h.views.removeRecord(FAMILY, 'menu', '2026-06-01', 2);
    expect((await summary(h)).setup.everHadMenu).toBe(true);
  });

  it('[RF-INI-PASSOS-004] only a record of whoever asks, however old', async () => {
    const h = await makeHarness();
    await seedEntries(h.views, entry());
    expect((await summary(h)).setup.loggedAnyMeal).toBe(false);
    await seedEntries(h.views, mine('lunch', '2026-01-10'));
    expect((await summary(h)).setup.loggedAnyMeal).toBe(true);
  });
});
