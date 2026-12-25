import { describe, expect, it } from 'vitest';
import { TODAY, entryById } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { WEEK, exampleTargets, generate, menuOf, seedRecipes } from './menu-helpers.ts';
import { ARROZ } from './recipe-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

const BANANA = 'alimento-banana-prata';
const withBanana = () => {
  const base = { ...seedBaseFoods()[0]!, foodId: BANANA, name: 'Banana prata', per100: { kcal: 98, proteinG: 1.3, carbsG: 26, fatG: 0.1 }, allergens: [], notForDiets: [] };
  return makeHarness([...seedBaseFoods(), base]);
};
const PAO_DE_QUEIJO = {
  familyId: FAMILY,
  name: 'Pão de queijo da vó',
  state: 'solid',
  basis: { kind: 'per100' },
  values: { kcal: 300, proteinG: 6, carbsG: 38, fatG: 14 },
  measures: [{ kind: 'unit', baseAmount: 40 }],
  allergens: ['milk'],
} as const;
const CAFE_COM_LEITE = {
  familyId: FAMILY,
  name: 'Café com leite',
  state: 'liquid',
  basis: { kind: 'per100' },
  values: { kcal: 50, proteinG: 2.5, carbsG: 4, fatG: 2.5 },
  measures: [{ kind: 'custom', name: 'xícara', baseAmount: 200 }],
} as const;
const SNACKS = ['afternoon_snack', 'late_snack'];

const create = async (h: Harness, body: object) => (await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', body)).foodId;
const mark = (h: Harness, foodId: string, meals: string[], who: Person = PEOPLE.marina) => h.send(who, 'SetFoodMenuMeals', { familyId: FAMILY, foodId, meals });
const marked = (h: Harness, foodId: string) => h.store.records.get(`${FAMILY}#foodmeals#${foodId}`)?.data as { meals: string[] } | undefined;
const mealsWith = (h: Harness, id: string): Array<Record<string, any>> => menuOf(h)!.meals.filter((m: any) => m.recipe.recipeId === id);

describe('RF-ALI-ALIMENTO-019 Refeições em que o alimento entra no cardápio', () => {
  it('[RF-ALI-ALIMENTO-019] C01 Marcar as refeições de um alimento da família', async () => {
    const h = await makeHarness();
    const foodId = await create(h, PAO_DE_QUEIJO);
    const before = h.food(foodId);
    const reply = await mark(h, foodId, ['late_snack', 'breakfast', 'afternoon_snack']);
    expect(reply.status).toBe(200);
    expect(marked(h, foodId)).toMatchObject({ foodId, meals: ['breakfast', ...SNACKS], updatedBy: MEMBERS.marina });
    expect(h.food(foodId)).toEqual(before);
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.FoodMenuMealsSet.v1', data: { foodId } });
    // The same meals again change nothing; none of them takes the food out of the menu.
    const events = h.store.outbox.length;
    expect((await mark(h, foodId, ['breakfast', ...SNACKS])).status).toBe(200);
    expect(h.store.outbox).toHaveLength(events);
    expect((await mark(h, foodId, [])).status).toBe(200);
    expect(marked(h, foodId)!.meals).toEqual([]);
  });

  it('[RF-ALI-ALIMENTO-019] C02 Marcar um alimento do catálogo base', async () => {
    const h = await withBanana();
    expect((await mark(h, BANANA, SNACKS, PEOPLE.guilherme)).status).toBe(200);
    expect(marked(h, BANANA)!.meals).toEqual(SNACKS);
    expect([...h.store.records.keys()].filter((k) => k.startsWith(`${FAMILY}#food#`))).toEqual([]);
    // The family's menu can be generated with nothing but the marked food, and uses it only there.
    expect((await generate(h)).status).toBe(200);
    expect(menuOf(h)!.meals.map((m: any) => [m.meal, m.recipe.name])).toEqual(Array(7).fill(['afternoon_snack', 'Banana prata']));
  });

  it('[RF-ALI-ALIMENTO-019] C02 o alimento do catálogo base entra no cardápio e na lista de compras com o nome no idioma do app (DEC-1565)', async () => {
    const base = { ...seedBaseFoods()[0]!, foodId: BANANA, name: 'Bananas, raw', names: { 'pt-BR': 'Bananas, cruas' }, allergens: [], notForDiets: [] };
    const h = await makeHarness([...seedBaseFoods(), base]);
    await mark(h, BANANA, SNACKS);
    const names = () => [...new Set(menuOf(h)!.meals.map((m: any) => m.recipe.name))];
    expect((await generate(h)).status).toBe(200);
    expect(names()).toEqual(['Bananas, raw']);
    expect((await generate(h, WEEK, { replaceExisting: true, locale: 'pt-BR' })).status).toBe(200);
    expect(names()).toEqual(['Bananas, cruas']);
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: menuOf(h)!.menuId });
    const list = [...h.store.records.values()].find((r) => r.kind === 'shopping')!.data as { toBuy: Array<{ name: string }> };
    expect(list.toBuy.map((i) => i.name)).toEqual(['Bananas, cruas']);
  });

  it('[RF-ALI-ALIMENTO-019] C03 O cardápio usa o alimento nas refeições marcadas', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await exampleTargets(h);
    const foodId = await create(h, CAFE_COM_LEITE);
    await mark(h, foodId, ['breakfast', ...SNACKS]);
    expect((await generate(h, WEEK, { options: { includeLateSnack: true } })).status).toBe(200);
    const uses = mealsWith(h, foodId);
    expect(uses.length).toBeGreaterThan(0);
    for (const m of uses) expect(['breakfast', ...SNACKS]).toContain(m.meal);
    // One serving is its default measure, "1 xícara" of 200 mL.
    const { recipe, meal, date, servings } = uses.find((m) => SNACKS.includes(m.meal))!;
    expect(recipe).toMatchObject({ name: 'Café com leite', perServing: { kcal: 100, proteinG: 5, carbsG: 8, fatG: 5 }, food: { quantity: 1 } });
    expect(recipe.food.basis.measures.find((x: any) => x.measureId === recipe.food.measureId)).toMatchObject({ name: 'xícara', baseAmount: 200 });
    // Guilherme, 2,400 kcal: 10% for each snack over 100 kcal a serving -> 2.5. Lia has no target: 1.
    expect(servings.find((s: any) => s.memberId === MEMBERS.guilherme).servings).toBe(2.5);
    expect(servings.find((s: any) => s.memberId === MEMBERS.lia).servings).toBe(1);
    // With other dishes for the meal, at most twice a week (RN-ALI-CARDAPIO-006).
    const h2 = await withBanana();
    await seedRecipes(h2);
    await mark(h2, BANANA, SNACKS);
    await generate(h2);
    expect(mealsWith(h2, BANANA).length).toBeLessThanOrEqual(2);
    expect(mealsWith(h2, BANANA).length).toBeGreaterThan(0);
    // The clients name the food of the meal by the same id when only the servings change.
    const { menuId } = menuOf(h)!;
    await h.ok(PEOPLE.marina, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date, meal, recipeId: foodId, servings: [{ memberId: MEMBERS.marina, servings: 0.5 }] });
    expect(mealsWith(h, foodId).find((m) => m.date === date && m.meal === meal)).toMatchObject({ recipe });
  });

  it('[RF-ALI-ALIMENTO-019] C04 Alimento sem refeição marcada', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await mark(h, ARROZ, ['lunch', 'dinner']);
    await mark(h, ARROZ, []);
    await generate(h);
    expect(mealsWith(h, ARROZ)).toEqual([]);
    const empty = await makeHarness();
    await mark(empty, ARROZ, ['lunch']);
    await mark(empty, ARROZ, []);
    expect((await generate(empty)).body.code).toBe('no-recipes');
  });

  it('[RF-ALI-ALIMENTO-019] C05 Alimento com restrição de um membro', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    const foodId = await create(h, PAO_DE_QUEIJO);
    await mark(h, foodId, ['breakfast']);
    await generate(h);
    expect(mealsWith(h, foodId).length).toBeGreaterThan(0);
    await h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: MEMBERS.guilherme, restrictions: ['lactose-intolerance'], diet: null });
    await generate(h, WEEK, { replaceExisting: true });
    expect(mealsWith(h, foodId)).toEqual([]);
  });

  it('[RF-ALI-ALIMENTO-019] só adulto marca, e só um alimento que existe', async () => {
    const h = await withBanana();
    expect((await mark(h, BANANA, ['breakfast'], PEOPLE.lia)).status).toBe(403);
    expect((await mark(h, 'alimento-que-nao-existe', ['breakfast'])).body.code).toBe('food-not-found');
    expect((await mark(h, BANANA, ['brunch'])).status).toBe(400);
  });

  it('[RF-ALI-ALIMENTO-019] a cópia na família leva a marcação do alimento base, e excluir o alimento a remove', async () => {
    const h = await withBanana();
    await mark(h, BANANA, SNACKS);
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: BANANA });
    expect(marked(h, foodId)!.meals).toEqual(SNACKS);
    expect(marked(h, BANANA)!.meals).toEqual([]);
    expect(h.eventTypes().slice(-3)).toEqual(['FoodCreated', 'FoodMenuMealsSet', 'FoodMenuMealsSet']);
    expect((await mark(h, BANANA, SNACKS)).body.code).toBe('already-in-family');
    await h.ok(PEOPLE.marina, 'DeleteFood', { familyId: FAMILY, foodId });
    expect(marked(h, foodId)).toBeUndefined();
  });

  it('[RF-ALI-ALIMENTO-019] "Comi o planejado" registra o alimento na medida padrão, com a porção do membro', async () => {
    const h = await makeHarness();
    await exampleTargets(h);
    const foodId = await create(h, CAFE_COM_LEITE);
    await mark(h, foodId, ['breakfast']);
    const { menuId } = (await generate(h)).body.result;
    const log = async (memberId: string) => entryById(h, (await h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'LogPlannedMeal', { familyId: FAMILY, memberId, date: TODAY, meal: 'breakfast' })).entryIds[0]!);
    expect(await log(MEMBERS.guilherme)).toMatchObject({ kind: 'food', sourceId: foodId, quantity: 3, measureName: 'xícara', baseAmount: 600, baseUnit: 'mL', values: { kcal: 300 }, menuRef: { menuId, meal: 'breakfast' } });
  });
});
