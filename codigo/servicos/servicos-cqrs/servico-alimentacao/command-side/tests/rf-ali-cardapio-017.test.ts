import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS } from './helpers.ts';
import { BOTH, CURRY, SATURDAY, makeWorld } from './flexible-helpers.ts';
import { menuOf } from './menu-helpers.ts';
import type { RecipeSnapshot } from '../src/domain/diary.ts';
import { eatenOf } from '../src/domain/flexible.ts';
import { coverageWarnings, fitDays, type MemberServing, type MenuMeal, type MenuMember } from '../src/domain/menu.ts';

const { guilherme, marina } = MEMBERS;
type World = Awaited<ReturnType<typeof makeWorld>>;
const mealsOf = (w: World) => menuOf(w.h)!.meals as Array<{ date: string; meal: string; recipe: RecipeSnapshot; servings: MemberServing[] }>;
const kcalOf = (w: World, meal: string, memberId: string) => {
  const found = mealsOf(w).find((m) => m.date === SATURDAY && m.meal === meal)!;
  return eatenOf(found.recipe, found.servings.find((s) => s.memberId === memberId)!).kcal;
};

describe('RF-ALI-CARDAPIO-017 Mudar os ingredientes flexíveis no lugar da porção', () => {
  it('[RF-ALI-CARDAPIO-017] C01 Receita com flexível fica em 1 porção', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(guilherme, { carbsG: 330 });
    await w.targets(marina, { carbsG: 236 });
    await w.generate();
    for (const meal of ['breakfast', 'lunch']) {
      expect([w.serving(meal, guilherme).servings, w.serving(meal, marina).servings]).toEqual([1, 1]);
      expect(Object.values(w.changed(meal, guilherme))[0]).toBeGreaterThan(Object.values(w.changed(meal, marina))[0] as number);
    }
  });

  it('[RF-ALI-CARDAPIO-017] C02 Receita sem flexível continua mudando a porção', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(guilherme, { proteinG: 150, carbsG: 330, fatG: 120 });
    await w.generate();
    // Dinner is 30% of 3,000 kcal, of 600 kcal a serving. The snack starts at 1.5 and goes up for what the bread and the rice do not give.
    expect([w.serving('dinner', guilherme).servings, w.serving('afternoon_snack', guilherme).servings]).toEqual([1.5, 2.25]);
  });

  it('[RF-ALI-CARDAPIO-017] C03 Quando os flexíveis não bastam', async () => {
    const w = await makeWorld([...BOTH, 'Lanche pronto', 'Jantar pronto']);
    await w.targets(guilherme, { proteinG: 200, carbsG: 600, fatG: 278 });
    await w.generate();
    for (const meal of ['breakfast', 'lunch', 'afternoon_snack', 'dinner']) expect(w.serving(meal, guilherme).servings).toBe(1);
    const coverage = menuOf(w.h)!.coverage.find((c: { memberId: string; date: string }) => c.memberId === guilherme && c.date === SATURDAY);
    expect(coverage.percent.kcal).toBeLessThan(90);
    expect((menuOf(w.h)!.warnings as string[]).some((c) => c.startsWith(`coverage:${guilherme}:${SATURDAY}:`))).toBe(true);
    // The calories have a warning of their own when every macro is met.
    const met = [{ ...coverage, percent: { kcal: 84, protein: 90, carbs: 91, fat: 95 } }];
    expect(coverageWarnings(met, mealsOf(w) as never)).toEqual([`coverage:${guilherme}:${SATURDAY}:kcal:84`]);
  });

  it('[RF-ALI-CARDAPIO-017] C04 Trocar por uma receita com flexível', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(guilherme, { carbsG: 190 });
    await w.generate();
    const before = kcalOf(w, 'dinner', guilherme);
    expect(before).toBe(600);
    await w.change({ meal: 'dinner', recipeId: w.recipes[CURRY] });
    // The curry has 658.7 kcal a serving, 167.4 of them of 46.25 g of rice: 30 g leave it at 599.9.
    expect(w.serving('dinner', guilherme)).toMatchObject({ servings: 1, manual: false });
    expect(w.changed('dinner', guilherme)).toEqual({ 'Arroz branco cru': 30 });
    expect(Math.abs(kcalOf(w, 'dinner', guilherme) - before)).toBeLessThan(1);
    // Lia has no target: the recipe's amount.
    expect(w.changed('dinner', MEMBERS.lia)).toEqual({});
  });

  it('[RF-ALI-CARDAPIO-017] C04 a troca não passa da metade da receita', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(guilherme, { carbsG: 190 });
    await w.generate();
    // From a snack of 200 kcal, the least rice is 25 g, the first whole step over half of 46.25 g.
    await w.change({ meal: 'afternoon_snack', recipeId: w.recipes[CURRY] });
    expect(w.changed('afternoon_snack', guilherme)).toEqual({ 'Arroz branco cru': 25 });
  });

  it('[RF-ALI-CARDAPIO-017] C05 Porção mudada à mão', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(guilherme, { carbsG: 330 });
    await w.generate();
    await w.change({ meal: 'lunch', servings: [{ memberId: guilherme, servings: 1.5 }] });
    await w.change({ meal: 'dinner', servings: [{ memberId: guilherme, servings: 1 }] });
    expect(w.serving('lunch', guilherme)).toMatchObject({ servings: 1.5, manual: true });
    // Fitted over the 69.4 g of one serving and a half: whole steps from half to three times it.
    const rice = w.changed('lunch', guilherme)['Arroz branco cru'] as number;
    expect(rice).toBeGreaterThan(69.4);
    expect(rice).toBeLessThanOrEqual(3 * 69.4);
  });

  it('[RF-ALI-CARDAPIO-017] C06 Cardápio de antes da mudança', async () => {
    const w = await makeWorld(BOTH);
    await w.targets(guilherme, { carbsG: 330 });
    await w.generate();
    const key = `${FAMILY}#menu#2026-12-07`;
    const record = w.h.store.records.get(key)!;
    const old = mealsOf(w).map((m) => (m.meal === 'breakfast' ? { ...m, servings: m.servings.map((s) => (s.memberId === guilherme ? { memberId: guilherme, servings: 2, manual: false } : s)) } : m));
    w.h.store.records.set(key, { ...record, data: { ...(record.data as object), meals: old } } as typeof record);
    await w.change({ meal: 'dinner', servings: [{ memberId: marina, servings: 1 }] });
    // Another meal changed: the breakfasts keep the two servings, until someone changes them or generates again.
    expect(mealsOf(w).filter((m) => m.meal === 'breakfast').every((m) => m.servings.find((s) => s.memberId === guilherme)!.servings === 2)).toBe(true);
    await w.generate({ replaceExisting: true });
    expect(w.serving('breakfast', guilherme).servings).toBe(1);
  });
});

describe('Porções contando com os flexíveis (RN-ALI-CARDAPIO-019)', () => {
  const values = (kcal: number) => ({ kcal, proteinG: 0, carbsG: 0, fatG: 0 });
  const recipe = (recipeId: string, kcal: number, flexibleKcal = 0): RecipeSnapshot => ({
    recipeId, name: recipeId, perServing: values(kcal), nutrientsPerServing: {}, allergens: [], notForDiets: [],
    ...(flexibleKcal ? { flexibleIngredients: [{ foodId: 'RICE', name: 'Arroz', unit: 'g' as const, amount: 100, measure: null, values: values(flexibleKcal), nutrients: {} }] } : {}),
  });
  const day = (...recipes: RecipeSnapshot[]): MenuMeal[] =>
    recipes.map((r, i) => ({ date: SATURDAY, meal: (['lunch', 'dinner'] as const)[i]!, recipe: r, servings: [{ memberId: guilherme, servings: 1, manual: false }] }));
  const member = (kcal: number): MenuMember => ({ memberId: guilherme, targets: { mode: 'grams', kcal, proteinG: null, carbsG: null, fatG: null } as MenuMember['targets'] });
  const fitted = (meals: MenuMeal[], kcal: number) => fitDays(meals, [member(kcal)], [SATURDAY], { tuneServings: true }).map((m) => m.servings[0]!);

  it('[RN-ALI-CARDAPIO-019] a porção da outra refeição não muda quando o flexível resolve', () => {
    const [curry, omelet] = fitted(day(recipe('CURRY', 600, 200), recipe('OMELET', 400)), 1300);
    expect(omelet!.servings).toBe(1);
    expect(curry!.ingredientAmounts!.RICE).toBeGreaterThan(100);
  });

  it('[RN-ALI-CARDAPIO-019] no limite do flexível, só a porção da receita sem flexível aumenta, e o mínimo', () => {
    // Three times the rice gives 1,000 kcal: 90% of 1,800 asks for 620 more, a serving and three quarters of the omelet.
    // With it, the rice goes back to the least that is enough.
    const [curry, omelet] = fitted(day(recipe('CURRY', 600, 200), recipe('OMELET', 400)), 1800);
    expect([curry!.servings, curry!.ingredientAmounts!.RICE]).toEqual([1, 260]);
    expect(omelet!.servings).toBe(1.75);
  });
});
