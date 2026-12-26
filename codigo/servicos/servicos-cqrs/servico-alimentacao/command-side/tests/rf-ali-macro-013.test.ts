import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';
import { NEXT_WEEK, WEEK, generate, mealOf, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';

const TARGET = { mode: 'percent', kcal: 2200, proteinG: null, carbsG: null, fatG: null, percent: { carbs: 45, protein: 25, fat: 30 } };
const [GUILHERME, LIA] = [MEMBERS.guilherme, MEMBERS.lia];

/** Guilherme with a 2,200 kcal target, a whey of 118 kcal in 30 g and a coffee with milk of 73 kcal in "1 xícara". */
const setup = async () => {
  const h = await makeHarness();
  const food = async (name: string, kcal: number, extra: object = {}) =>
    (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name, state: 'solid', basis: { kind: 'per100' }, values: { kcal, proteinG: 0, carbsG: 0, fatG: 0 }, ...extra })).foodId;
  const whey = await food('Whey protein', 393);
  const latte = await food('Café com leite', 34.6);
  await h.ok(PEOPLE.marina, 'AddFoodMeasure', { familyId: FAMILY, foodId: latte, measure: { kind: 'custom', name: 'xícara', baseAmount: 210 } });
  const cup = (h.food(latte) as any).measures[0].measureId as string;
  await setTargets(h, GUILHERME, TARGET);
  const set = (foodId: string, amount: object | null, memberId: string = GUILHERME, who: Person = PEOPLE.guilherme) => h.send(who, 'SetDailyFood', { familyId: FAMILY, memberId, foodId, amount });
  const listOf = (memberId = GUILHERME) => (h.store.records.get(`${FAMILY}#dailyfoods#${memberId}`)?.data as any)?.items;
  const addBoth = async () => [await set(whey, { measureId: 'gram', quantity: 30 }), await set(latte, { measureId: cup, quantity: 1 })];
  return { h, food, whey, latte, cup, set, listOf, addBoth };
};

const servings = (h: Awaited<ReturnType<typeof makeHarness>>, date: string, meal: string, week = WEEK) => mealOf(h, date, meal, week)!.servings.find((s: any) => s.memberId === GUILHERME).servings;
const kcalPercent = (h: Awaited<ReturnType<typeof makeHarness>>, date: string, week = WEEK) => menuOf(h, week)!.coverage.find((c: any) => c.memberId === GUILHERME && c.date === date).percent.kcal;

describe('RF-ALI-MACRO-013 Alimentos do dia a dia, descontados da meta no cardápio', () => {
  it('[RF-ALI-MACRO-013] C01 Marcar um alimento do dia a dia', async () => {
    const { h, whey, latte, cup, set, listOf, addBoth } = await setup();
    expect((await addBoth()).map((r) => r.status)).toEqual([200, 200]);
    expect(listOf()).toEqual([
      { foodId: whey, measureId: 'gram', ownMeasure: false, quantity: 30, baseAmount: 30 },
      { foodId: latte, measureId: cup, ownMeasure: true, quantity: 1, baseAmount: 210 },
    ]);
    // The event names the member only: what he eats is health data.
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.DailyFoodSet.v1', data: { memberId: GUILHERME } });
    expect(Object.keys((h.store.outbox.at(-1) as any).data)).toEqual(['memberId']);
    // The same food again changes its amount, in its place.
    await set(whey, { measureId: 'gram', quantity: 45 });
    expect(listOf().map((i: any) => [i.foodId, i.quantity])).toEqual([[whey, 45], [latte, 1]]);
  });

  it('[RF-ALI-MACRO-013] C01 recusa o que não vale: sem meta, alimento ou medida que não existe, mais de 20', async () => {
    const { h, food, whey, set, listOf } = await setup();
    const grams = { measureId: 'gram', quantity: 30 };
    expect((await set(whey, grams, LIA)).body).toMatchObject({ code: 'targets-required' });
    expect((await set('nao-existe', grams)).status).toBe(404);
    expect((await set(whey, { measureId: 'milliliter', quantity: 30 })).body).toMatchObject({ code: 'invalid-measure' });
    expect(listOf()).toBeUndefined();
    const foods: string[] = [];
    for (let i = 0; i < 20; i += 1) { foods.push(await food(`Alimento ${i}`, 10)); await set(foods[i]!, grams); }
    expect((await set(whey, grams)).body).toMatchObject({ code: 'too-many-daily-foods' });
    // A food the family deleted is off his screen, so it gives its place to the next one.
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId: foods[0]! });
    expect((await set(whey, grams)).status).toBe(200);
    expect(listOf().map((i: any) => i.foodId)).toEqual([...foods.slice(1), whey]);
    // Without the target the list stays, and it counts again with the next one.
    await h.ok(PEOPLE.guilherme, 'DeleteMemberMacroTargets', { familyId: FAMILY, memberId: GUILHERME });
    expect(listOf()).toHaveLength(20);
  });

  it('[RF-ALI-MACRO-013] C02 O cardápio desconta da meta', async () => {
    const { h, addBoth, set, whey } = await setup();
    await seedRecipes(h);
    await generate(h);
    // Breakfast is 25% of the target and the recipe has 450 kcal: 550 / 450 rounds to 1.25, 502 / 450 to 1.
    expect(servings(h, WEEK, 'breakfast')).toBe(1.25);
    await addBoth();
    await generate(h, WEEK, { replaceExisting: true });
    expect(servings(h, WEEK, 'breakfast')).toBe(1);
    const meals = menuOf(h)!.meals.filter((m: any) => m.date === WEEK).reduce((sum: number, m: any) => sum + m.recipe.perServing.kcal * m.servings.find((s: any) => s.memberId === GUILHERME).servings, 0);
    expect(kcalPercent(h, WEEK)).toBe(Math.round(((meals + 190.6) / 2200) * 100));
    // Approving freezes the daily foods it used, with what they were worth.
    await h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: menuOf(h)!.menuId });
    expect(menuOf(h)!.approvedDailyFoods[GUILHERME].map((f: any) => f.values.kcal)).toEqual([117.9, 72.7]);
    // Daily foods over the target leave the minimum servings.
    await set(whey, { measureId: 'gram', quantity: 900 });
    await generate(h, NEXT_WEEK);
    for (const meal of ['breakfast', 'lunch', 'afternoon_snack', 'dinner']) expect(servings(h, NEXT_WEEK, meal, NEXT_WEEK)).toBe(0.5);
    expect(menuOf(h, NEXT_WEEK)!.warnings.some((w: string) => w.startsWith(`coverage:${GUILHERME}:`))).toBe(true);
  });

  it('[RF-ALI-MACRO-013] C02 uma meta só de proteína também desconta', async () => {
    const { h, food, set } = await setup();
    await seedRecipes(h);
    await setTargets(h, GUILHERME, { mode: 'grams', proteinG: 200, carbsG: null, fatG: null });
    await generate(h);
    // 25% of 200 g over the 33.8 g of the breakfast recipe.
    expect(servings(h, WEEK, 'breakfast')).toBe(1.5);
    await set(await food('Isolado', 400, { values: { kcal: 400, proteinG: 90, carbsG: 5, fatG: 1 } }), { measureId: 'gram', quantity: 60 });
    await generate(h, WEEK, { replaceExisting: true });
    expect(servings(h, WEEK, 'breakfast')).toBe(1);
  });

  it('[RF-ALI-MACRO-013] C04 Tirar um alimento', async () => {
    const { h, whey, latte, set, listOf, addBoth } = await setup();
    await seedRecipes(h);
    await addBoth();
    await generate(h);
    await h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: menuOf(h)!.menuId });
    const approved = structuredClone(menuOf(h));
    expect((await set(whey, null)).status).toBe(200);
    expect(listOf().map((i: any) => i.foodId)).toEqual([latte]);
    // Taking it off again changes nothing.
    const events = h.eventTypes().length;
    expect((await set(whey, null)).status).toBe(200);
    expect(h.eventTypes()).toHaveLength(events);
    expect(menuOf(h)).toEqual(approved);
    await generate(h, NEXT_WEEK);
    // 2,127 kcal are left for the meals: 532 / 450 is 1.25 again.
    expect(servings(h, NEXT_WEEK, 'breakfast', NEXT_WEEK)).toBe(1.25);
    // The next change to the approved menu no longer counts the whey.
    const before = kcalPercent(h, WEEK);
    await h.ok(PEOPLE.guilherme, 'DuplicateMeal', { familyId: FAMILY, menuId: menuOf(h)!.menuId, from: { date: '2026-12-08', meal: 'breakfast' }, to: [{ date: '2026-12-09', meal: 'breakfast' }] });
    expect(kcalPercent(h, WEEK)).toBeLessThan(before);
  });

  it('[RF-ALI-MACRO-013] C04 o alimento que a família excluiu deixa de contar', async () => {
    const { h, whey, set } = await setup();
    await seedRecipes(h);
    await set(whey, { measureId: 'gram', quantity: 60 });
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId: whey });
    await generate(h);
    expect(servings(h, WEEK, 'breakfast')).toBe(1.25);
  });
});
