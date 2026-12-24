import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';
import { VARIED, WEEK, generate, mealOf, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';

describe('RF-ALI-CARDAPIO-009 Avisos quando não é possível atender as metas', () => {
  it('[RF-ALI-CARDAPIO-009] C01 Cobertura baixa', async () => {
    // Marina wants 500 g of protein: even at 3 servings the recipes do not reach it, so each day warns (RN-ALI-CARDAPIO-007).
    const h = await makeHarness();
    await seedRecipes(h);
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 500, carbsG: null, fatG: null });
    const { result } = (await generate(h)).body;
    expect(result.coverageOk).toBe(false);
    const warning = result.warnings.find((w) => w.startsWith(`coverage:${MEMBERS.marina}:2026-12-07:protein:`));
    expect(warning).toBeDefined();
    expect(Number(warning!.split(':').at(-1))).toBeLessThan(90);
    expect(menuOf(h)!.warnings).toEqual(result.warnings);
  });

  it('[RF-ALI-CARDAPIO-009] C02 Ninguém tem meta', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    const { result } = (await generate(h)).body;
    expect(result.warnings).toEqual(['no-targets']);
    // Default serving for everyone and no coverage to compute.
    const menu = menuOf(h)!;
    expect(menu.coverage).toEqual([]);
    expect(menu.meals.every((m: any) => m.servings.every((s: any) => s.servings === 1))).toBe(true);
  });

  it('[RF-ALI-CARDAPIO-009] C03 Poucas receitas', async () => {
    // One breakfast recipe for seven days: it repeats beyond the variety limit, with a warning; no snack recipe at all.
    const h = await makeHarness();
    await seedRecipes(h, [VARIED[0]!, ...VARIED.slice(8)]);
    const { result } = (await generate(h)).body;
    expect(result.warnings).toEqual(expect.arrayContaining(['repeated-recipes', 'no-recipes:afternoon_snack']));
    const breakfasts = menuOf(h)!.meals.filter((m: any) => m.meal === 'breakfast');
    expect(breakfasts).toHaveLength(7);
    expect(new Set(breakfasts.map((m: any) => m.recipe.name))).toEqual(new Set(['Omelete de legumes']));
  });

  /** A draft whose warnings are Marina's protein, every day. */
  const withWarnings = async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 500, carbsG: null, fatG: null });
    const { menuId, warnings } = (await generate(h)).body.result;
    const dismiss = (who: Person, codes: string[] = warnings) => h.send(who, 'DismissMenuWarnings', { familyId: FAMILY, menuId, warnings: codes });
    const dismissedBy = (memberId: string) => h.store.records.get(`${FAMILY}#menuwarnings#${memberId}#${WEEK}`);
    return { h, menuId, warnings, dismiss, dismissedBy };
  };

  it('[RF-ALI-CARDAPIO-009] C05 Dispensar um aviso', async () => {
    const { h, menuId, warnings, dismiss, dismissedBy } = await withWarnings();
    expect(warnings.length).toBeGreaterThan(1);
    const response = await dismiss(PEOPLE.guilherme, [warnings[0]!]);
    expect(response.status).toBe(200);
    // Only for who dismissed it, on this version of the menu; the menu itself does not change.
    expect(dismissedBy(MEMBERS.guilherme)?.data).toMatchObject({ memberId: MEMBERS.guilherme, menuId, menuVersion: menuOf(h)!.version, warnings: [warnings[0]] });
    expect(dismissedBy(MEMBERS.marina)).toBeUndefined();
    expect(menuOf(h)!.warnings).toEqual(warnings);
    // The event does not say which warning: the code has the coverage of a target (RNF-PRIV-004).
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.MenuWarningsDismissed.v1', data: { memberId: MEMBERS.guilherme, weekStart: WEEK } });
    expect(JSON.stringify(h.store.outbox.at(-1))).not.toContain('coverage');
    // A second one adds up; the same again, or one the menu does not have, changes nothing.
    await dismiss(PEOPLE.guilherme, [warnings[1]!]);
    expect(dismissedBy(MEMBERS.guilherme)).toMatchObject({ version: 2, data: { warnings: [warnings[0], warnings[1]] } });
    const events = h.store.outbox.length;
    expect((await dismiss(PEOPLE.guilherme, [warnings[0]!, 'repeated-recipes'])).status).toBe(200);
    expect(h.store.outbox.length).toBe(events);
  });

  it('[RF-ALI-CARDAPIO-009] C05 um dependente dispensa só os avisos que vê; quem não é da família, nenhum', async () => {
    const { h, dismiss, dismissedBy } = await withWarnings();
    const events = h.store.outbox.length;
    expect((await dismiss(PEOPLE.lia)).status).toBe(200);
    expect(dismissedBy(MEMBERS.lia)).toBeUndefined();
    expect(h.store.outbox.length).toBe(events);
    expect((await h.send(PEOPLE.guilherme, 'DismissMenuWarnings', { familyId: FAMILY, menuId: 'OUTRO', warnings: ['no-targets'] })).status).toBe(404);
  });

  it('[RF-ALI-CARDAPIO-009] C06 O aviso dispensado volta quando o cardápio muda', async () => {
    const { h, menuId, warnings, dismiss, dismissedBy } = await withWarnings();
    await dismiss(PEOPLE.guilherme);
    const before = dismissedBy(MEMBERS.guilherme)!.data as { menuVersion: number };
    expect(before.menuVersion).toBe(menuOf(h)!.version);
    const lunch = mealOf(h, WEEK, 'lunch')!;
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: WEEK, meal: 'dinner', recipeId: lunch.recipe.recipeId });
    // The dismissal is of the version before: it no longer counts, and a new one starts from nothing.
    expect(menuOf(h)!.version).toBeGreaterThan(before.menuVersion);
    const still = (menuOf(h)!.warnings as string[]).filter((w) => w.startsWith(`coverage:${MEMBERS.marina}:`));
    expect(still.length).toBeGreaterThan(0);
    await dismiss(PEOPLE.guilherme, [still[0]!]);
    expect(dismissedBy(MEMBERS.guilherme)!.data).toMatchObject({ menuVersion: menuOf(h)!.version, warnings: [still[0]] });
    // Generating again makes another menu, with its own warnings.
    await generate(h, WEEK, { replaceExisting: true });
    expect(dismissedBy(MEMBERS.guilherme)!.data).not.toMatchObject({ menuId: menuOf(h)!.menuId });
    expect(warnings.length).toBeGreaterThan(0);
  });
});
