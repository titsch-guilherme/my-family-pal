import { describe, expect, it } from 'vitest';
import { MEMBERS, makeHarness } from './helpers.ts';
import { VARIED, generate, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';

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
});
