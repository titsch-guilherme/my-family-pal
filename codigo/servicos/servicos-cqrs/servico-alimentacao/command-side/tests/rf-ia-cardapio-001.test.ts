import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { VARIED, WEEK, generate, menuOf, seedRecipes } from './menu-helpers.ts';
import { recipeOf } from './recipe-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;

const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** A lunch or dinner dish of 600 kcal whose only food has this category, with this preparation time. */
const addDish = async (h: Harness, name: string, opts: { category?: string; prepMinutes?: number; allergens?: string[] } = {}) => {
  const food = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', {
    familyId: FAMILY,
    name: `Base de ${name}`,
    state: 'solid',
    basis: { kind: 'per100' },
    values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 },
    ...(opts.category ? { category: opts.category } : {}),
    allergens: opts.allergens ?? [],
  });
  const body = { familyId: FAMILY, name, servings: 1, meals: ['lunch', 'dinner'], ...(opts.prepMinutes ? { prepMinutes: opts.prepMinutes } : {}), ingredients: [{ foodId: food.foodId, measureId: 'gram', quantity: 600 }] };
  return (await h.ok<{ recipeId: string }>(PEOPLE.marina, 'CreateRecipe', body)).recipeId;
};

const withConstraints = (constraints: object[]) => ({ options: { constraints } });
const names = (h: Harness) => (menuOf(h)!.meals as any[]).map((m) => m.recipe.name as string);

describe('RF-IA-CARDAPIO-001 Gerar o cardápio da semana com pedidos (serviço)', () => {
  it('[RF-IA-CARDAPIO-001] C01 Excluir um ingrediente ou uma categoria', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await addDish(h, 'Salmão grelhado', { category: 'fish-and-seafood' });
    await addDish(h, 'Moqueca de peixe', { category: 'fish-and-seafood' });
    const coentro = await addDish(h, 'Arroz com coentro', { category: 'vegetables' });
    const coentroFood = recipeOf(h, coentro)!.ingredients[0].foodId;
    const reply = await generate(h, WEEK, withConstraints([{ type: 'exclude_category', categoryId: 'fish-and-seafood' }, { type: 'exclude_food', foodId: coentroFood }]));
    expect(reply.status).toBe(200);
    expect(names(h)).not.toContain('Salmão grelhado');
    expect(names(h)).not.toContain('Moqueca de peixe');
    expect(names(h)).not.toContain('Arroz com coentro');
    expect(menuOf(h)!.meals).toHaveLength(28);
    expect(reply.body.result.warnings.filter((w: string) => w.startsWith('constraint:'))).toEqual([]);
  });

  it('[RF-IA-CARDAPIO-001] C02 Fixar uma receita', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h);
    const soup = ids['Sopa de legumes com frango']!;
    await generate(h, WEEK, withConstraints([{ type: 'pin_recipe', recipeId: soup, weekday: 'wednesday', meal: 'dinner' }]));
    const meals = menuOf(h)!.meals as any[];
    expect(meals.find((m) => m.date === addDays(WEEK, 2) && m.meal === 'dinner').recipe.recipeId).toBe(soup);
    // The rest is planned around it: the pinned recipe counts in the limit of twice a week (RN-ALI-CARDAPIO-006).
    expect(meals.filter((m) => m.recipe.recipeId === soup).length).toBeLessThanOrEqual(2);
    expect(meals).toHaveLength(28);
  });

  it('[RF-IA-CARDAPIO-001] C03 Limitar o tempo de preparo', async () => {
    const h = await makeHarness();
    await seedRecipes(h);
    await addDish(h, 'Lasanha de forno', { prepMinutes: 90 });
    await addDish(h, 'Omelete rápida de forno', { prepMinutes: 15 });
    const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    await generate(h, WEEK, withConstraints([{ type: 'max_prep_minutes', minutes: 30, weekdays }]));
    const meals = menuOf(h)!.meals as any[];
    const monToFri = new Set([0, 1, 2, 3, 4].map((d) => addDays(WEEK, d)));
    expect(meals.filter((m) => monToFri.has(m.date)).some((m) => m.recipe.name === 'Lasanha de forno')).toBe(false);
    // Without weekdays the limit is for the whole week.
    await generate(h, WEEK, { replaceExisting: true, ...withConstraints([{ type: 'max_prep_minutes', minutes: 30 }]) });
    expect(names(h)).not.toContain('Lasanha de forno');
  });

  it('[RF-IA-CARDAPIO-001] C05 Pedido que não pode ser atendido', async () => {
    const h = await makeHarness();
    const ids = await seedRecipes(h);
    // Every recipe of the example uses the same food: excluding it leaves every meal without recipes.
    const food = recipeOf(h, ids['Feijoada light']!)!.ingredients[0].foodId;
    await addDish(h, 'Arroz de forno');
    const reply = await generate(h, WEEK, withConstraints([{ type: 'exclude_food', foodId: food }, { type: 'pin_recipe', recipeId: 'R-NAO-EXISTE', weekday: 'monday', meal: 'lunch' }]));
    expect(reply.status).toBe(200);
    // What is possible is generated: only the dish without that food, at lunch and dinner; the other meals stay empty.
    const meals = menuOf(h)!.meals as any[];
    expect(meals.length).toBeGreaterThan(0);
    expect(new Set(meals.map((m) => m.recipe.name))).toEqual(new Set(['Arroz de forno']));
    expect(meals.some((m) => m.meal === 'breakfast')).toBe(false);
    // One warning per request not met (RN-IA-CARDAPIO-003, DEC-341).
    expect(reply.body.result.warnings).toEqual(expect.arrayContaining(['constraint:0:empty-meal', 'constraint:1:recipe-not-found']));
  });

  it('[RF-IA-CARDAPIO-001] C09 Restrições permanentes continuam valendo', async () => {
    const h = await makeHarness();
    await seedRecipes(h, VARIED);
    const peanut = await addDish(h, 'Frango xadrez com amendoim', { allergens: ['peanut'] });
    await h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: MEMBERS.lia, restrictions: ['allergy-peanut'] });
    const reply = await generate(h, WEEK, withConstraints([{ type: 'pin_recipe', recipeId: peanut, weekday: 'friday', meal: 'dinner' }]));
    expect(names(h)).not.toContain('Frango xadrez com amendoim');
    expect(reply.body.result.warnings).toContain('constraint:0:restricted');
  });
});
