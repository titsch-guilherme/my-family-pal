import { describe, expect, it } from 'vitest';
import { FAMILY, MEMBERS, PEOPLE, makeHarness, type Person } from './helpers.ts';
import { NEXT_WEEK, WEEK, exampleTargets, generate, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';
import { CURRY_TWICE, SATURDAY, WEEK as SHOPPING_WEEK, makeShopping } from './shopping-helpers.ts';

const TODAY = '2026-12-08';

const withMenu = async (clock?: Date) => {
  const h = await makeHarness(undefined, clock);
  await seedRecipes(h);
  await exampleTargets(h);
  const { menuId } = (await generate(h)).body.result;
  const discard = (who: Person = PEOPLE.guilherme, id = menuId) => h.send(who, 'DiscardWeeklyMenu', { familyId: FAMILY, menuId: id });
  return { h, menuId, discard };
};

describe('RF-ALI-CARDAPIO-020 Descartar o cardápio da semana', () => {
  it.each(['draft', 'approved'])('[RF-ALI-CARDAPIO-020] C01 Descartar: %s', async (status) => {
    const { h, menuId, discard } = await withMenu();
    await generate(h, NEXT_WEEK);
    const next = menuOf(h, NEXT_WEEK);
    if (status === 'approved') await h.ok(PEOPLE.marina, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId });
    const { version } = menuOf(h)!;
    const { status: answered, body } = await discard();
    expect(answered, JSON.stringify(body)).toBe(200);
    // Nothing of what was planned stays; the version goes on, for the next menu of the week.
    expect(menuOf(h)).toEqual({ familyId: FAMILY, menuId, weekStart: WEEK, status: 'discarded', discardedBy: MEMBERS.guilherme, discardedAt: '2026-12-08T12:00:00.000Z', version: version + 1 });
    expect(menuOf(h, NEXT_WEEK)).toEqual(next);
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.WeeklyMenuDiscarded.v1', data: { menuId, weekStart: WEEK } });
    expect(h.store.outbox.at(-1)!.data).toEqual({ menuId, weekStart: WEEK });
    // The menu is gone for every command.
    for (const [name, extra] of [['DiscardWeeklyMenu', {}], ['ApproveWeeklyMenu', {}], ['ClearMenuDay', { date: TODAY }]] as const) {
      expect(await h.send(PEOPLE.marina, name, { familyId: FAMILY, menuId, ...extra }), name).toMatchObject({ status: 404, body: { code: 'menu-not-found' } });
    }
    // Not offered to "Repetir uma semana", and a change of target has no draft to redo.
    expect(await h.send(PEOPLE.marina, 'DuplicateWeeklyMenu', { familyId: FAMILY, sourceWeekStart: WEEK, targetWeekStart: '2026-12-21' })).toMatchObject({ status: 404, body: { code: 'menu-not-found' } });
    await setTargets(h, MEMBERS.marina, { mode: 'grams', proteinG: 150, carbsG: null, fatG: null }, PEOPLE.marina);
    expect(menuOf(h)!.status).toBe('discarded');
  });

  it('[RF-ALI-CARDAPIO-020] C03 O diário não muda', async () => {
    const { h, discard } = await withMenu();
    const plan = (meal: string) => ({ familyId: FAMILY, memberId: MEMBERS.marina, date: TODAY, meal });
    await h.ok(PEOPLE.marina, 'LogPlannedMeal', plan('lunch'));
    const entries = () => [...h.store.records.entries()].filter(([key]) => key.startsWith(`${FAMILY}#entry#`)).map(([, record]) => record);
    const before = entries();
    expect(before).toHaveLength(1);
    await discard();
    expect(entries()).toEqual(before);
    expect(await h.send(PEOPLE.marina, 'LogPlannedMeal', plan('dinner'))).toMatchObject({ status: 404, body: { code: 'planned-meal-not-found' } });
  });

  it('[RF-ALI-CARDAPIO-020] C04 A lista de compras acompanha', async () => {
    const s = await makeShopping();
    const menuId = s.draft(CURRY_TWICE);
    await s.approve(menuId);
    await s.write('Papel-toalha');
    await s.check('Cebola');
    await s.ok('DiscardWeeklyMenu', { menuId });
    expect(s.toBuy()).toEqual(['Papel-toalha']);
    expect(s.bought()).toEqual(['Cebola: 2 grande']);
    // What was bought still counts for the next menu of the week.
    const again = await s.h.ok<{ menuId: string }>(PEOPLE.guilherme, 'GenerateWeeklyMenu', { familyId: FAMILY, weekStart: SHOPPING_WEEK });
    expect(again.menuId).not.toBe(menuId);
    expect(s.toBuy()).toEqual(['Papel-toalha']);
  });

  it('[RF-ALI-CARDAPIO-020] C04 A lista de compras acompanha: what another week asks for stays, and a menu never approved leaves the list alone', async () => {
    const s = await makeShopping();
    const other = s.draft([{ date: '2026-12-22', recipe: 'Moqueca' }], '2026-12-21');
    await s.approve(other);
    const before = s.record();
    await s.ok('DiscardWeeklyMenu', { menuId: s.draft([{ date: SATURDAY, recipe: 'Moqueca' }]) });
    expect(s.record()).toEqual(before);
    expect(s.toBuy()).toEqual(['Leite de coco: 350 mL']);
  });

  it('[RF-ALI-CARDAPIO-020] C05 Criar outro depois de descartar', async () => {
    const { h, menuId, discard } = await withMenu();
    await discard();
    const { version } = menuOf(h)!;
    const { status, body } = await generate(h);
    expect(status, JSON.stringify(body)).toBe(200);
    expect(body.result.menuId).not.toBe(menuId);
    // Above the discarded one, or the projection would take it for an old copy (ADR-0078).
    expect(menuOf(h)).toMatchObject({ status: 'draft', version: version + 1 });
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.WeeklyMenuGenerated.v1', data: { replaced: false } });
    // Repeating another week works the same way.
    await discard(PEOPLE.guilherme, body.result.menuId);
    await generate(h, NEXT_WEEK);
    await h.ok(PEOPLE.guilherme, 'DuplicateWeeklyMenu', { familyId: FAMILY, sourceWeekStart: NEXT_WEEK, targetWeekStart: WEEK });
    expect(menuOf(h)).toMatchObject({ status: 'draft', version: version + 3 });
  });

  it('[RF-ALI-CARDAPIO-020] C07 Sem permissão ou semana passada', async () => {
    const clock = new Date('2026-12-08T12:00:00.000Z');
    const { h, discard } = await withMenu(clock);
    const before = menuOf(h);
    expect((await discard(PEOPLE.lia)).status).toBe(403);
    clock.setTime(Date.parse('2026-12-15T12:00:00.000Z'));
    expect(await discard()).toMatchObject({ status: 409, body: { code: 'past-week' } });
    expect(menuOf(h)).toEqual(before);
  });
});
