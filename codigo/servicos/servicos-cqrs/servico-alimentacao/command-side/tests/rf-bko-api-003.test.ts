// The weekly menu of a family for the operators (RF-BKO-API-003): the family's own commands, with the team as author.
import { describe, expect, it } from 'vitest';
import { adminMenuCommands } from '../src/application/admin-menu-commands.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, MEMBERS, NOW, OTHER_FAMILY, PEOPLE } from './helpers.ts';
import { NEXT_WEEK, WEEK, exampleTargets, generate, mealOf, menuOf, seedRecipes } from './menu-helpers.ts';

const WEDNESDAY = '2026-12-09';
const SOPA = 'Sopa de legumes';

const withMenu = async () => {
  const h = await makeAdminHarness();
  const ids = await seedRecipes(h, [
    { name: 'Frango ao curry', meals: ['lunch', 'dinner'], kcal: 600 },
    { name: 'Vitamina com leite', meals: ['breakfast'], kcal: 200, allergens: ['milk'] },
  ]);
  await exampleTargets(h);
  const { menuId } = (await generate(h)).body.result;
  const sopa = (await seedRecipes(h, [{ name: SOPA, meals: ['dinner'], kcal: 300 }]))[SOPA]!;
  return { h, ids, menuId, swap: { familyId: FAMILY, menuId, date: WEDNESDAY, meal: 'dinner', recipeId: sopa } as const };
};

/** The use case alone, without the management API. */
const useCases = (h: Awaited<ReturnType<typeof makeAdminHarness>>) => {
  let seq = 0;
  const { updateMenuMeal } = adminMenuCommands({ store: h.store, baseCatalog: new MemoryBaseCatalog(seedBaseFoods()), directory: h.directory, clock: { now: () => NOW }, ids: { next: () => `UC${++seq}` } });
  return (body: Parameters<typeof updateMenuMeal.preview>[0]) => updateMenuMeal.preview(body, { operator: { operatorId: 'bia' } } as never);
};

describe('management of the weekly menu of a family', () => {
  it('[RF-BKO-API-003] C02 Trocar uma refeição: the rules of the app, with the team in the event', async () => {
    const { h, menuId, swap } = await withMenu();
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    const { status, body, effect } = await h.confirm('bia', 'AdminUpdateMenuMeal', swap);
    expect(status, JSON.stringify(body)).toBe(200);
    const dinner = mealOf(h, WEDNESDAY, 'dinner')!;
    expect(dinner.recipe.name).toBe(SOPA);
    // Dinner is 30% of 2,400 kcal: the servings follow the target, as in the app.
    expect(dinner.servings.find((s: { memberId: string }) => s.memberId === MEMBERS.guilherme).servings).toBe(2.5);
    expect(menuOf(h)).toMatchObject({ status: 'approved', changes: [{ by: 'mfp-team', date: WEDNESDAY, meal: 'dinner' }] });
    // The timeline of the family is written from this event.
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.WeeklyMenuUpdated.v1', actortype: 'admin', familyid: FAMILY });
    expect(effect).toBe(`No jantar de 09/12/2026, sai "Frango ao curry" e entra "${SOPA}". O cardápio continua aprovado, e a alteração fica registrada nele.`);
    expect(h.trail.records.at(-1)).toMatchObject({
      operation: 'AdminUpdateMenuMeal',
      familyId: FAMILY,
      reason: REASON,
      result: 'done',
      changes: [{ field: 'meal', after: `jantar de ${WEDNESDAY}` }, { field: 'recipe', before: 'Frango ao curry', after: SOPA }],
    });
  });

  it('[RF-BKO-API-003] C02 Trocar uma refeição: names the right meal when the menu was approved before the shopping list existed', async () => {
    const { h, menuId, swap } = await withMenu();
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    // Without a list, the command reads the week's menus again to start one.
    const lists = [...h.store.records.keys()].filter((key) => key.startsWith(`${FAMILY}#shopping#`));
    expect(lists).toHaveLength(1);
    for (const key of lists) h.store.records.delete(key);
    const { effect } = await h.confirm('bia', 'AdminUpdateMenuMeal', swap);
    expect(effect).toContain(`No jantar de 09/12/2026, sai "Frango ao curry" e entra "${SOPA}".`);
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'meal', after: `jantar de ${WEDNESDAY}` }, { field: 'recipe', before: 'Frango ao curry', after: SOPA }]);
  });

  it('[RF-BKO-API-003] C02 Trocar uma refeição: with several items, names the ones that enter, leave and change', async () => {
    const { h, ids, swap } = await withMenu();
    const { recipeId: sopa, ...place } = swap;
    const curry = { itemKind: 'recipe', itemId: ids['Frango ao curry']!, quantity: 1 } as const;
    const soup = { itemKind: 'recipe', itemId: sopa, quantity: 1 } as const;
    const shake = { itemKind: 'recipe', itemId: ids['Vitamina com leite']!, quantity: 1 } as const;
    expect((await h.confirm('bia', 'AdminUpdateMenuMeal', { ...place, items: [curry, soup] })).effect).toBe(`No jantar de 09/12/2026, entra "${SOPA}". O cardápio continua em rascunho.`);
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'meal', after: `jantar de ${WEDNESDAY}` }, { field: 'recipe', before: 'Frango ao curry', after: `Frango ao curry, ${SOPA}` }]);
    const { effect } = await h.confirm('bia', 'AdminUpdateMenuMeal', { ...place, items: [curry, shake] });
    expect(effect).toContain(`sai "${SOPA}" e entra "Vitamina com leite". A receita não é indicada para jantar.`);
    expect((await h.confirm('bia', 'AdminUpdateMenuMeal', { ...place, itemAmounts: [{ memberId: MEMBERS.marina, itemId: curry.itemId, quantity: 0.5 }] })).effect).toContain('mudam as porções de "Frango ao curry" e "Vitamina com leite".');
    expect((await h.confirm('bia', 'AdminUpdateMenuMeal', { ...place, items: [curry] })).effect).toContain('sai "Vitamina com leite".');
    expect((await h.preview('bia', 'AdminUpdateMenuMeal', { ...place, items: [{ ...curry, itemId: 'nope' }] }))).toMatchObject({ status: 422, body: { code: 'recipe-not-found' } });
  });

  it('[RF-BKO-API-003] C02 Trocar uma refeição: the use case warns of an incompatible swap, without saying whose restriction', async () => {
    const { h, ids, swap } = await withMenu();
    await h.ok(PEOPLE.marina, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: MEMBERS.marina, restrictions: ['lactose-intolerance'] });
    const { effect } = await useCases(h)({ ...swap, recipeId: ids['Vitamina com leite']! });
    expect(effect).toContain('A receita não é indicada para jantar.');
    expect(effect).toContain('A receita não combina com a restrição alimentar de alguém da família.');
    expect(effect).not.toMatch(/Marina|leite"\s*de|milk|lactose/);
    expect((await useCases(h)(swap)).effect).not.toMatch(/não combina|não é indicada/);
  });

  it('[RF-BKO-API-003] C02 Trocar uma refeição: warns when a food of the menu goes to a meal it is not marked for', async () => {
    const { h, swap } = await withMenu();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { familyId: FAMILY, name: 'Pão de queijo', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 300, proteinG: 6, carbsG: 35, fatG: 15 } });
    await h.ok(PEOPLE.marina, 'SetFoodMenuMeals', { familyId: FAMILY, foodId, meals: ['afternoon_snack'] });
    await generate(h, WEEK, { replaceExisting: true });
    const place = { familyId: FAMILY, menuId: menuOf(h)!.menuId, date: WEDNESDAY, recipeId: foodId };
    expect(menuOf(h)!.meals.some((m: { recipe: { recipeId: string } }) => m.recipe.recipeId === foodId)).toBe(true);
    expect((await useCases(h)({ ...place, meal: swap.meal })).effect).toContain('entra "Pão de queijo". O alimento não está marcado para jantar.');
    expect((await useCases(h)({ ...place, meal: 'afternoon_snack' })).effect).not.toContain('não está marcado');
  });

  it('[RF-BKO-API-003] C03 Gerar de novo: a draft, as if the family had asked', async () => {
    const { h } = await withMenu();
    const { status, body, effect } = await h.confirm('bia', 'AdminGenerateWeeklyMenu', { familyId: FAMILY, weekStart: NEXT_WEEK });
    expect(status, JSON.stringify(body)).toBe(200);
    expect(menuOf(h, NEXT_WEEK)).toMatchObject({ menuId: body.result.menuId, status: 'draft', createdBy: 'mfp-team' });
    expect(h.eventTypes().at(-1)).toBe('WeeklyMenuGenerated');
    expect(effect).toMatch(/^A semana de 14\/12\/2026 ganha um rascunho com \d+ refeições\. A família continua decidindo se aprova\.$/);
    await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: body.result.menuId });
    // Replacing asks for the same flag as the app.
    expect(await h.preview('bia', 'AdminGenerateWeeklyMenu', { familyId: FAMILY, weekStart: NEXT_WEEK })).toMatchObject({ status: 409, body: { code: 'menu-exists' } });
    const again = await h.confirm('bia', 'AdminGenerateWeeklyMenu', { familyId: FAMILY, weekStart: NEXT_WEEK, replaceExisting: true });
    expect(again.effect).toContain('que está aprovado, é substituído por um rascunho');
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'week', after: NEXT_WEEK }, { field: 'status', before: 'aprovado', after: 'rascunho' }]);
    // A menu the family discarded is not replaced: the week has none.
    await h.ok(PEOPLE.marina, 'DiscardWeeklyMenu', { familyId: FAMILY, menuId: again.body.result.menuId });
    expect((await h.confirm('bia', 'AdminGenerateWeeklyMenu', { familyId: FAMILY, weekStart: NEXT_WEEK })).effect).toMatch(/^A semana de 14\/12\/2026 ganha um rascunho/);
  });

  it('[RF-BKO-API-003] C03 Gerar de novo: a food of the base catalog enters with its name in the language asked, as in the app', async () => {
    const base = { ...seedBaseFoods()[0]!, foodId: 'food-usda-1', name: 'Bananas, raw', names: { 'pt-BR': 'Bananas, cruas' }, allergens: [], notForDiets: [] };
    const h = await makeAdminHarness([base]);
    await h.ok(PEOPLE.marina, 'SetFoodMenuMeals', { familyId: FAMILY, foodId: base.foodId, meals: ['afternoon_snack'] });
    const names = async (body: object) => {
      const { status, body: answer } = await h.confirm('bia', 'AdminGenerateWeeklyMenu', { familyId: FAMILY, weekStart: WEEK, ...body });
      expect(status, JSON.stringify(answer)).toBe(200);
      return [...new Set(menuOf(h)!.meals.map((meal: { recipe: { name: string } }) => meal.recipe.name))];
    };
    expect(await names({ locale: 'pt-BR' })).toEqual(['Bananas, cruas']);
    expect(await names({ replaceExisting: true })).toEqual(['Bananas, raw']);
  });

  it('[RF-BKO-API-003] C04 Regra do domínio recusa: 422 with the reason of the app', async () => {
    const { h, swap } = await withMenu();
    const alien = { ...swap, recipeId: 'R-OF-ANOTHER-FAMILY' };
    const app = await h.send(PEOPLE.marina, 'UpdateMenuMeal', alien);
    expect(await h.preview('bia', 'AdminUpdateMenuMeal', alien)).toMatchObject({ status: 422, body: { code: app.body.code } });
    expect(h.trail.records.at(-1)).toMatchObject({ result: 'refused', code: 'recipe-not-found' });
    // What the operator looks for is still a 404.
    expect((await h.preview('bia', 'AdminUpdateMenuMeal', { ...swap, menuId: 'nope' })).status).toBe(404);
    expect((await h.preview('bia', 'AdminUpdateMenuMeal', { ...swap, familyId: OTHER_FAMILY })).status).toBe(404);
  });

  it('[RF-BKO-API-003] C04 Regra do domínio recusa: the use case alone refuses, and writes nothing', async () => {
    const { h, swap } = await withMenu();
    const before = structuredClone([...h.store.records]);
    await expect(useCases(h)({ ...swap, recipeId: 'nope' })).rejects.toMatchObject({ code: 'recipe-not-found', status: 422 });
    expect([...h.store.records]).toEqual(before);
  });

  it('removes a meal and changes servings, and the trail never keeps how much a member eats', async () => {
    const { h, swap } = await withMenu();
    const { recipeId: _recipeId, ...place } = swap;
    const servings = await h.confirm('bia', 'AdminUpdateMenuMeal', { ...place, servings: [{ memberId: MEMBERS.marina, servings: 1.75 }] });
    expect(servings.effect).toBe('No jantar de 09/12/2026, mudam as porções de "Frango ao curry". O cardápio continua em rascunho.');
    expect(h.trail.records.at(-1)?.changes).toEqual([{ field: 'meal', after: `jantar de ${WEDNESDAY}` }, { field: 'servings' }]);
    const removed = await h.confirm('bia', 'AdminUpdateMenuMeal', place);
    expect(removed.effect).toContain('sai "Frango ao curry" e entra nada.');
    expect(mealOf(h, WEDNESDAY, 'dinner')).toBeUndefined();
    expect(menuOf(h, WEEK)?.status).toBe('draft');
  });

  it('says when the same recipe changes nothing, or comes in its current version', async () => {
    const { h, ids, swap } = await withMenu();
    const same = { ...swap, recipeId: ids['Frango ao curry']! };
    expect((await h.preview('bia', 'AdminUpdateMenuMeal', same)).body.result.effect).toContain('No jantar de 09/12/2026, "Frango ao curry" fica como está.');
    await h.ok(PEOPLE.marina, 'UpdateRecipe', { familyId: FAMILY, recipeId: same.recipeId, name: 'Frango ao curry suave' });
    const { effect } = await h.confirm('bia', 'AdminUpdateMenuMeal', same);
    expect(effect).toContain('"Frango ao curry suave" passa para a versão atual da receita.');
    expect(h.trail.records.at(-1)?.changes).toContainEqual({ field: 'recipe', before: 'Frango ao curry', after: 'Frango ao curry suave' });
  });
});
