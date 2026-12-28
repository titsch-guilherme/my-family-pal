import PreviewMenuDay from '@mfp/contracts/nutrition/queries/PreviewMenuDay.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { CURRY, PAO, SATURDAY, makeWorld } from './flexible-helpers.ts';
import { coffeeWithMilk } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, devActor, makeHarness, type Person } from './helpers.ts';
import { NEXT_WEEK, WEEK, exampleTargets, generate, mealOf, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';

const { guilherme, marina } = MEMBERS;
const MONDAY = NEXT_WEEK;
const day = (offset: number) => `2026-12-${14 + offset}`;
type Harness = Awaited<ReturnType<typeof makeHarness>>;
type Choice = { date: string; meal: string; recipeId: string | null };

const matchesContract = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 }).compile(PreviewMenuDay.properties.result);

const preview = async (h: Harness, payload: object, who: Person = PEOPLE.guilherme) => {
  const res = await h.app.inject({
    method: 'POST',
    url: '/api/nutrition/v1/queries/PreviewMenuDay',
    headers: { 'x-dev-actor': devActor(who.userId, who.role ? { [FAMILY]: who.role } : {}) },
    payload: { familyId: FAMILY, ...payload },
  });
  const body = res.json();
  if (res.statusCode === 200) expect(matchesContract(body), JSON.stringify(matchesContract.errors)).toBe(true);
  return { status: res.statusCode, body: body as Record<string, any> };
};

const create = (h: Harness, choices: ReadonlyArray<Choice>, missing: 'complete' | 'empty', extra: object = {}, week = NEXT_WEEK, who?: Person) => generate(h, week, { plan: { choices, missing }, ...extra }, who);

/** A family with varied recipes and targets, and the choices of a whole day by name. */
const varied = async () => {
  const h = await makeHarness();
  const ids = await seedRecipes(h);
  await exampleTargets(h);
  const wholeDay = (date: string): Choice[] => [
    { date, meal: 'breakfast', recipeId: ids['Mingau de aveia']! },
    { date, meal: 'lunch', recipeId: ids['Feijoada light']! },
    { date, meal: 'afternoon_snack', recipeId: ids['Vitamina de morango']! },
    { date, meal: 'dinner', recipeId: ids['Peixe assado com batatas']! },
  ];
  return { h, ids, wholeDay };
};
const namesOf = (h: Harness, date: string) => (menuOf(h, NEXT_WEEK)!.meals as Array<Record<string, any>>).filter((m) => m.date === date).map((m) => m.recipe.name);

describe('RF-ALI-CARDAPIO-016 Montar o cardápio passo a passo', () => {
  it('[RF-ALI-CARDAPIO-016] C04 Proporções calculadas a cada escolha', async () => {
    const w = await makeWorld(['Pão francês', 'Arroz branco cru']);
    await w.targets(guilherme, { carbsG: 236 });
    const choices = [
      { date: SATURDAY, meal: 'breakfast', recipeId: w.recipes[PAO]! },
      { date: SATURDAY, meal: 'lunch', recipeId: w.recipes[CURRY]! },
      { date: SATURDAY, meal: 'afternoon_snack', recipeId: w.recipes['Lanche']! },
    ];
    const some = (await preview(w.h, { date: SATURDAY, choices })).body;
    expect([some.partial, some.meals.map((m: any) => m.meal)]).toEqual([true, ['breakfast', 'lunch', 'afternoon_snack']]);

    const all = [...choices, { date: SATURDAY, meal: 'dinner', recipeId: w.recipes['Jantar']! }];
    const done = (await preview(w.h, { date: SATURDAY, choices: all })).body;
    expect(done.partial).toBe(false);
    expect(done.coverage).toEqual([expect.objectContaining({ memberId: guilherme, date: SATURDAY })]);
    const { menuId } = (await create(w.h, all, 'empty', {}, WEEK)).body.result;
    // What the day showed is what the menu has.
    expect(menuOf(w.h)!.menuId).toBe(menuId);
    for (const meal of done.meals) {
      const saved = mealOf(w.h, SATURDAY, meal.meal)!;
      expect(meal.servings).toEqual(saved.servings.map((s: any) => ({ memberId: s.memberId, servings: s.servings })));
      for (const i of meal.flexibleIngredients ?? []) {
        expect(i.members.find((m: any) => m.memberId === guilherme).amount).toBeCloseTo(saved.servings[0].ingredientAmounts?.[i.foodId] ?? i.amountPerServing, 2);
      }
    }
    expect(done.coverage[0].percent).toEqual(menuOf(w.h)!.coverage.find((c: any) => c.memberId === guilherme && c.date === SATURDAY).percent);
  });

  it('[RN-ALI-CARDAPIO-021] com o dia incompleto, a conta usa a parte da meta das refeições escolhidas', async () => {
    const { h, ids } = await varied();
    const { body } = await preview(h, { date: MONDAY, choices: [{ date: MONDAY, meal: 'breakfast', recipeId: ids['Mingau de aveia']! }] });
    // 25% of 2,400 kcal is 600, and not the whole day in one breakfast: 1.25 or 1.5 servings of 450 kcal.
    const { servings } = body.meals[0].servings.find((s: any) => s.memberId === guilherme);
    expect([1.25, 1.5]).toContain(servings);
    expect(body.coverage.find((c: any) => c.memberId === guilherme).percent.kcal).toBe(Math.round((servings * 450 * 100) / 600));
  });

  it('[RF-ALI-CARDAPIO-016] C05 Sugestões respeitam as restrições', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h, [
      { name: CURRY, meals: ['lunch'], kcal: 600, notForDiets: ['vegetarian'] },
      ...['Tofu xadrez', 'Macarrão com lentilha', 'Arroz, feijão e ovo', 'Salada de grão-de-bico'].map((name, i) => ({ name, meals: ['lunch'], kcal: 560 + 20 * i })),
      { name: 'Só no café', meals: ['breakfast'], kcal: 600 },
    ]);
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: marina, restrictions: [], diet: 'vegetarian' });
    const { body } = await preview(h, { date: MONDAY, choices: [{ date: day(1), meal: 'lunch', recipeId: ids['Tofu xadrez']! }], suggestFor: 'lunch' });
    // Three of them, without the curry, and Tuesday's tofu gives way to what is not in the week yet.
    expect(body.suggestions.map((s: any) => s.name).sort()).toEqual(['Arroz, feijão e ovo', 'Macarrão com lentilha', 'Salada de grão-de-bico']);
    // It can still be chosen, and the restriction comes with the meal.
    const chosen = [{ date: MONDAY, meal: 'lunch', recipeId: ids[CURRY]! }];
    expect((await preview(h, { date: MONDAY, choices: chosen })).body.meals[0]).toMatchObject({ recipeName: CURRY, warnings: ['diet:vegetarian'] });
    expect((await create(h, chosen, 'empty')).status).toBe(200);
    expect(namesOf(h, MONDAY)).toEqual([CURRY]);
  });

  it('[RN-ALI-CARDAPIO-021] sugere primeiro o que deixa o dia mais perto da meta', async () => {
    const h = await makeHarness();
    await seedRecipes(h, [90, 700, 2500].map((kcal) => ({ name: `Prato de ${kcal}`, meals: ['lunch'], kcal })));
    await setTargets(h, guilherme, { mode: 'percent', kcal: 2000, proteinG: null, carbsG: null, fatG: null, percent: { carbs: 50, protein: 30, fat: 20 } });
    const { body } = await preview(h, { date: MONDAY, choices: [], suggestFor: 'lunch' });
    expect(body.suggestions[0].name).toBe('Prato de 700');
    expect(body).toMatchObject({ meals: [], coverage: [], partial: true });
  });

  it('[RF-ALI-CARDAPIO-016] C06 Repetir em outros dias', async () => {
    const { h, ids } = await varied();
    const breakfast = [0, 1, 2, 3].map((i) => ({ date: day(i), meal: 'breakfast', recipeId: ids['Mingau de aveia']! }));
    expect((await create(h, breakfast, 'empty')).status).toBe(200);
    // More than twice in the week: the family asked for it.
    for (const { date } of breakfast) expect(mealOf(h, date, 'breakfast', NEXT_WEEK)).toMatchObject({ recipe: { name: 'Mingau de aveia' } });
    expect(menuOf(h, NEXT_WEEK)!.warnings).not.toContain('repeated-recipes');
  });

  it('[RF-ALI-CARDAPIO-016] C07 Completar com o app', async () => {
    const { h, wholeDay } = await varied();
    const { status } = await create(h, [...wholeDay(day(0)), ...wholeDay(day(1))], 'complete');
    expect(status).toBe(200);
    const chosen = ['Mingau de aveia', 'Feijoada light', 'Vitamina de morango', 'Peixe assado com batatas'];
    expect([namesOf(h, day(0)), namesOf(h, day(1))]).toEqual([chosen, chosen]);
    expect(menuOf(h, NEXT_WEEK)!.meals).toHaveLength(28);
    // The app counts the choices: they are twice in the week already.
    for (let i = 2; i < 7; i++) expect(namesOf(h, day(i)).filter((name) => chosen.includes(name))).toEqual([]);
  });

  it('[RN-ALI-CARDAPIO-021] completa sem gravar, de um dia em diante, e mantém o que foi escolhido', async () => {
    const { h, wholeDay } = await varied();
    const skipped = { date: day(2), meal: 'dinner', recipeId: null };
    const chosen = [...wholeDay(day(1)), skipped];
    const { body } = await preview(h, { date: day(1), choices: chosen, complete: true });
    const completed: Choice[] = body.completed;
    expect(completed).toHaveLength(6 * 4);
    expect(completed.filter((c) => c.date === day(1))).toEqual(wholeDay(day(1)));
    expect(completed).toContainEqual(skipped);
    expect(menuOf(h, NEXT_WEEK)).toBeUndefined();
    // The summary shows what the menu will have.
    await create(h, completed, 'empty');
    expect(menuOf(h, NEXT_WEEK)!.meals.filter((m: any) => m.date > day(0))).toHaveLength(23);
  });

  it('[RN-ALI-CARDAPIO-021] "Ver todas" traz as receitas e os alimentos marcados, com os avisos', async () => {
    const h = await makeHarness();
    await seedRecipes(h, [{ name: CURRY, meals: ['lunch'], kcal: 600, notForDiets: ['vegetarian'] }]);
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: marina, restrictions: [], diet: 'vegetarian' });
    const { foodId } = await coffeeWithMilk(h);
    await h.ok(PEOPLE.marina, 'SetFoodMenuMeals', { familyId: FAMILY, foodId, meals: ['breakfast'] });
    const { body } = await preview(h, { date: MONDAY, choices: [], listDishes: true });
    expect(body.dishes).toMatchObject([
      { recipeId: foodId, itemKind: 'food', name: 'Café com leite', meals: ['breakfast'], warnings: [] },
      { itemKind: 'recipe', name: CURRY, warnings: ['diet:vegetarian'] },
    ]);
    // Chosen on a meal of a menu that does not have it yet.
    const { menuId } = (await create(h, [], 'empty')).body.result;
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: MONDAY, meal: 'breakfast', recipeId: foodId });
    expect(mealOf(h, MONDAY, 'breakfast', NEXT_WEEK)).toMatchObject({ recipe: { recipeId: foodId, name: 'Café com leite' } });
  });

  it('[RF-ALI-CARDAPIO-016] C08 Criar o rascunho', async () => {
    const { h, wholeDay } = await varied();
    await create(h, [0, 1, 2, 3, 4, 5, 6].flatMap((i) => wholeDay(day(i))), 'empty');
    expect(menuOf(h, NEXT_WEEK)).toMatchObject({ status: 'draft', weekStart: NEXT_WEEK });
    expect(menuOf(h, NEXT_WEEK)!.warnings.filter((w: string) => w.startsWith('empty-meal:'))).toEqual([]);
    expect(h.eventTypes()).toContain('WeeklyMenuGenerated');
  });

  it('[RN-ALI-CARDAPIO-022] cada refeição sem escolha tem o seu aviso, mesmo com a semana quase vazia, e os outros avisos continuam', async () => {
    const { h, wholeDay } = await varied();
    await setTargets(h, guilherme, { mode: 'percent', kcal: 2000, proteinG: null, carbsG: null, fatG: null, percent: { carbs: 50, protein: 30, fat: 20 } });
    await create(h, wholeDay(MONDAY).slice(0, 1), 'empty', { options: { includeLateSnack: true } });
    const { warnings } = menuOf(h, NEXT_WEEK)!;
    expect(warnings.filter((w: string) => w.startsWith('empty-meal:'))).toHaveLength(34);
    expect(warnings.some((w: string) => w.startsWith('coverage:'))).toBe(true);
  });

  it('[RF-ALI-CARDAPIO-016] C09 Semana que já tem cardápio', async () => {
    const { h, wholeDay } = await varied();
    await generate(h, NEXT_WEEK);
    const before = structuredClone(menuOf(h, NEXT_WEEK));
    const refused = await create(h, wholeDay(MONDAY), 'empty');
    expect([refused.status, (refused.body as any).code]).toEqual([409, 'menu-exists']);
    expect(menuOf(h, NEXT_WEEK)).toEqual(before);
    expect((await create(h, wholeDay(MONDAY), 'empty', { replaceExisting: true })).status).toBe(200);
    expect(menuOf(h, NEXT_WEEK)!.meals).toHaveLength(4);
  });

  it('[RN-ALI-CARDAPIO-022] na semana atual, os dias que já passaram ficam como estavam', async () => {
    const { h, wholeDay } = await varied();
    await generate(h, WEEK);
    const monday = () => menuOf(h)!.meals.filter((m: any) => m.date === WEEK);
    const before = structuredClone(monday());
    await create(h, wholeDay('2026-12-08'), 'empty', { replaceExisting: true }, WEEK);
    expect(monday()).toEqual(before);
    expect(menuOf(h)!.meals).toHaveLength(8);
    expect(menuOf(h)!.warnings.some((w: string) => w.startsWith(`empty-meal:${WEEK}`))).toBe(false);
  });

  it('[RN-ALI-CARDAPIO-022] na semana atual ainda sem cardápio, os dias que já passaram não viram refeição vazia', async () => {
    const { h, wholeDay } = await varied();
    await create(h, wholeDay('2026-12-08'), 'empty', {}, WEEK);
    expect(menuOf(h)!.meals.map((m: any) => m.date)).toEqual(Array(4).fill('2026-12-08'));
    const { warnings } = menuOf(h)!;
    expect(warnings.some((w: string) => w.startsWith(`empty-meal:${WEEK}`))).toBe(false);
    expect(warnings.some((w: string) => w.startsWith('empty-meal:2026-12-13'))).toBe(true);
  });

  it('[RF-ALI-CARDAPIO-016] C10 Deixar uma refeição sem planejar', async () => {
    const { h, ids, wholeDay } = await varied();
    const friday = wholeDay(day(4)).map((c) => (c.meal === 'dinner' ? { ...c, recipeId: null } : c));
    const { body } = await preview(h, { date: day(4), choices: friday });
    expect([body.partial, body.meals.length]).toEqual([false, 3]);
    await create(h, friday, 'complete');
    expect(namesOf(h, day(4))).toHaveLength(3);
    // Without a choice, the meal is empty with a warning, which goes when it gets a dish.
    await create(h, friday, 'empty', { replaceExisting: true });
    const { menuId, warnings } = menuOf(h, NEXT_WEEK)!;
    expect(warnings).toContain(`empty-meal:${MONDAY}:breakfast`);
    expect(warnings).not.toContain(`empty-meal:${day(4)}:dinner`);
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: MONDAY, meal: 'breakfast', recipeId: ids['Mingau de aveia'] });
    expect(menuOf(h, NEXT_WEEK)!.warnings).not.toContain(`empty-meal:${MONDAY}:breakfast`);
  });

  it('[RN-ALI-CARDAPIO-022] receita excluída: a prévia diz qual refeição ficou sem escolha, e criar é recusado', async () => {
    const { h, ids, wholeDay } = await varied();
    await h.ok(PEOPLE.marina, 'DeleteRecipe', { familyId: FAMILY, recipeId: ids['Peixe assado com batatas'] });
    const { body } = await preview(h, { date: MONDAY, choices: wholeDay(MONDAY) });
    expect(body.unavailable).toEqual([{ date: MONDAY, meal: 'dinner' }]);
    expect(body.partial).toBe(true);
    const refused = await create(h, wholeDay(MONDAY), 'empty');
    expect([refused.status, (refused.body as any).code]).toEqual([404, 'recipe-not-found']);
  });

  it('[RF-ALI-CARDAPIO-016] C13 Sem permissão', async () => {
    const { h, wholeDay } = await varied();
    expect((await preview(h, { date: MONDAY, choices: [] }, PEOPLE.lia)).status).toBe(403);
    expect((await create(h, wholeDay(MONDAY), 'empty', {}, NEXT_WEEK, PEOPLE.lia)).status).toBe(403);
  });

  it('recusa data fora da semana e refeição repetida', async () => {
    const { h, wholeDay } = await varied();
    const codes = await Promise.all([[...wholeDay(day(7))], [...wholeDay(MONDAY), ...wholeDay(MONDAY)]].map(async (choices) => (await preview(h, { date: MONDAY, choices })).body.code));
    expect(codes).toEqual(['date-outside-week', 'repeated-choice']);
  });

  it('[RN-ALI-CARDAPIO-003] escolher o lanche da noite o põe no cardápio', async () => {
    const { h, ids } = await varied();
    const choice = { date: MONDAY, meal: 'late_snack', recipeId: ids['Iogurte com frutas']! };
    expect((await preview(h, { date: MONDAY, choices: [choice] })).body.meals).toHaveLength(1);
    await create(h, [choice], 'empty');
    expect(menuOf(h, NEXT_WEEK)!.includeLateSnack).toBe(true);
  });
});
