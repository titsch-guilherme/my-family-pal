import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';
import { WEEK, exampleTargets, generate, mealOf, menuOf, seedRecipes } from './menu-helpers.ts';
import { CURRY_TWICE, SATURDAY as SHOPPING_SATURDAY, makeShopping } from './shopping-helpers.ts';

const SATURDAY = '2026-12-12';
const TODAY = '2026-12-08';

const approved = async (clock?: Date) => {
  const h = await makeHarness(undefined, clock);
  const recipes = await seedRecipes(h);
  await exampleTargets(h);
  const { menuId } = (await generate(h)).body.result;
  await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
  const clear = (date: string, who: Person = PEOPLE.guilherme) => h.send(who, 'ClearMenuDay', { familyId: FAMILY, menuId, date });
  return { h, recipes, menuId, clear };
};
const onDay = (h: Awaited<ReturnType<typeof makeHarness>>, date: string) => (menuOf(h)!.meals as Array<{ date: string }>).filter((m) => m.date === date);

describe('RF-ALI-CARDAPIO-019 Limpar o planejamento de um dia', () => {
  it('[RF-ALI-CARDAPIO-019] C01 Limpar o dia', async () => {
    const { h, menuId, clear } = await approved();
    const before = menuOf(h)!;
    expect(onDay(h, SATURDAY)).toHaveLength(4);
    const { status, body } = await clear(SATURDAY);
    expect(status, JSON.stringify(body)).toBe(200);
    const menu = menuOf(h)!;
    expect(menu.meals).toEqual(before.meals.filter((m: { date: string }) => m.date !== SATURDAY));
    expect(menu).toMatchObject({ status: 'approved', approvedBy: MEMBERS.marina, version: before.version + 1 });
    expect(menu.changes).toHaveLength(4);
    expect(menu.changes[0]).toMatchObject({ by: MEMBERS.guilherme, date: SATURDAY });
    // Emptied on purpose: no warning about the day, of an empty meal or of a target (RN-ALI-CARDAPIO-024).
    expect(menu.warnings.filter((w: string) => w.includes(SATURDAY))).toEqual([]);
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.WeeklyMenuUpdated.v1', data: { menuId, weekStart: WEEK, changed: expect.arrayContaining([{ date: SATURDAY, meal: 'dinner' }]) } });
    expect(await clear(SATURDAY)).toMatchObject({ status: 422, body: { code: 'day-already-empty' } });
    expect(await clear('2026-12-14')).toMatchObject({ status: 422, body: { code: 'date-outside-week' } });
  });

  it('[RF-ALI-CARDAPIO-019] C01 Limpar o dia: the warnings of its empty meals go with it, the ones of the other days stay', async () => {
    const h = await makeHarness();
    await seedRecipes(h, [{ name: 'Sopa', meals: ['lunch'], kcal: 600 }]);
    const plan = { choices: [], missing: 'complete' };
    const { menuId } = (await generate(h, WEEK, { plan })).body.result;
    const key = `${FAMILY}#menu#${WEEK}`;
    const stored = h.store.records.get(key)!;
    h.store.records.set(key, { ...stored, data: { ...(stored.data as object), warnings: [`empty-meal:${SATURDAY}:dinner`, 'empty-meal:2026-12-11:dinner'] } });
    await h.ok(PEOPLE.guilherme, 'ClearMenuDay', { familyId: FAMILY, menuId, date: SATURDAY });
    expect(menuOf(h)).toMatchObject({ status: 'draft', changes: [], warnings: ['empty-meal:2026-12-11:dinner'] });
  });

  it('[RF-ALI-CARDAPIO-019] C03 Escolher de novo depois de limpar', async () => {
    const { h, recipes, menuId, clear } = await approved();
    await clear(SATURDAY);
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: SATURDAY, meal: 'dinner', recipeId: recipes['Omelete de legumes'] });
    expect(onDay(h, SATURDAY)).toHaveLength(1);
    const dinner = mealOf(h, SATURDAY, 'dinner')!;
    expect(dinner.recipe.name).toBe('Omelete de legumes');
    expect(dinner.servings.map((s: { memberId: string }) => s.memberId)).toEqual(expect.arrayContaining([MEMBERS.guilherme, MEMBERS.marina]));
  });

  it('[RF-ALI-CARDAPIO-019] C04 O diário não muda', async () => {
    const { h, clear } = await approved();
    const plan = (meal: string) => ({ familyId: FAMILY, memberId: MEMBERS.marina, date: TODAY, meal });
    await h.ok(PEOPLE.marina, 'LogPlannedMeal', plan('lunch'));
    const entries = () => [...h.store.records.entries()].filter(([key]) => key.startsWith(`${FAMILY}#entry#`)).map(([, record]) => record);
    const before = entries();
    expect(before).toHaveLength(1);
    expect((await clear(TODAY)).status).toBe(200);
    expect(entries()).toEqual(before);
    // Nothing planned is left to offer "Comi o planejado".
    expect(await h.send(PEOPLE.marina, 'LogPlannedMeal', plan('dinner'))).toMatchObject({ status: 404, body: { code: 'planned-meal-not-found' } });
  });

  it('[RF-ALI-CARDAPIO-019] C05 A lista de compras acompanha', async () => {
    const s = await makeShopping();
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    await s.check('Cebola');
    expect(s.toBuy()).toContain('Peito de frango: 875 g');
    await s.ok('ClearMenuDay', { menuId, date: SHOPPING_SATURDAY });
    expect(s.toBuy()).toContain('Peito de frango: 440 g');
    expect(s.bought()).toEqual(['Cebola: 2 grande']);
  });

  it('[RF-ALI-CARDAPIO-019] C07 Sem permissão ou semana passada', async () => {
    const clock = new Date('2026-12-08T12:00:00.000Z');
    const { h, clear } = await approved(clock);
    const before = menuOf(h);
    expect((await clear(SATURDAY, PEOPLE.lia)).status).toBe(403);
    clock.setTime(Date.parse('2026-12-15T12:00:00.000Z'));
    expect(await clear(SATURDAY)).toMatchObject({ status: 409, body: { code: 'past-week' } });
    expect(menuOf(h)).toEqual(before);
  });
});
