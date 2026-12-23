import { describe, expect, it } from 'vitest';
import { ARROZ, TODAY, entryById } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { exampleTargets, generate, mealOf, seedRecipes } from './menu-helpers.ts';

const CURRY = { name: 'Frango ao curry com arroz integral', meals: ['lunch', 'dinner'], kcal: 600 };
const plan = (memberId: string, meal = 'dinner', extra: object = {}) => ({ familyId: FAMILY, memberId, date: TODAY, meal, ...extra });

const setup = async () => {
  const h = await makeHarness();
  await seedRecipes(h, [CURRY]);
  await exampleTargets(h);
  const { menuId } = (await generate(h)).body.result;
  return { h, menuId };
};

describe('RF-ALI-DIARIO-006 Registrar a refeição planejada no cardápio ("Comi o planejado")', () => {
  it('[RF-ALI-DIARIO-006] C01 Comi o planejado', async () => {
    const { h, menuId } = await setup();
    // Dinner is 30% of 2,400 kcal = 720 kcal over 600 per serving -> 1.25 for Guilherme.
    expect(mealOf(h, TODAY, 'dinner')!.servings.find((s: any) => s.memberId === MEMBERS.guilherme).servings).toBe(1.25);
    const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'LogPlannedMeal', plan(MEMBERS.guilherme));
    expect(entryById(h, entryIds[0]!)).toMatchObject({
      kind: 'planned',
      name: CURRY.name,
      quantity: 1.25,
      meal: 'dinner',
      menuRef: { menuId, meal: 'dinner' },
      values: { kcal: 750 },
    });
    expect(h.eventTypes().at(-1)).toBe('DiaryEntriesLogged');
  });

  it('[RF-ALI-DIARIO-006] C02 Comi diferente', async () => {
    const { h } = await setup();
    const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.guilherme, 'LogPlannedMeal', plan(MEMBERS.guilherme));
    await h.ok(PEOPLE.guilherme, 'UpdateDiaryEntry', { familyId: FAMILY, entryId: entryIds[0], quantity: 1 });
    expect(entryById(h, entryIds[0]!)).toMatchObject({ kind: 'planned', quantity: 1, values: { kcal: 600 } });
    // The serving can also be chosen when confirming.
    const other = await h.ok<{ entryIds: string[] }>(PEOPLE.marina, 'LogPlannedMeal', plan(MEMBERS.marina, 'dinner', { servings: 0.75 }));
    expect(entryById(h, other.entryIds[0]!)).toMatchObject({ kind: 'planned', quantity: 0.75 });
  });

  it('[RF-ALI-DIARIO-006] C03 Sem cardápio para a refeição', async () => {
    const { h, menuId } = await setup();
    await h.ok(PEOPLE.guilherme, 'UpdateMenuMeal', { familyId: FAMILY, menuId, date: TODAY, meal: 'lunch' });
    const reply = await h.send(PEOPLE.guilherme, 'LogPlannedMeal', plan(MEMBERS.guilherme, 'lunch'));
    expect(reply.status).toBe(404);
    expect(reply.body.code).toBe('planned-meal-not-found');
    // A future day is planned, not recorded (RN-ALI-DIARIO-005).
    expect((await h.send(PEOPLE.guilherme, 'LogPlannedMeal', plan(MEMBERS.guilherme, 'dinner', { date: '2026-12-11' }))).status).toBe(422);
  });

  it('[RF-ALI-DIARIO-006] C04 Membro sem meta', async () => {
    const { h } = await setup();
    const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.lia, 'LogPlannedMeal', plan(MEMBERS.lia));
    expect(entryById(h, entryIds[0]!)).toMatchObject({ kind: 'planned', quantity: 1, recordedBy: MEMBERS.lia });
  });

  it('[RF-ALI-DIARIO-006] C05 Trocar um item (decidido em 2026-12-16, DEC-526)', async () => {
    const { h, menuId } = await setup();
    // A food in place of the planned recipe: still linked to the menu meal, with the food's own measure.
    const food = await h.ok<{ entryIds: string[] }>(
      PEOPLE.guilherme,
      'LogPlannedMeal',
      plan(MEMBERS.guilherme, 'dinner', { replacement: { kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 300 } }),
    );
    expect(entryById(h, food.entryIds[0]!)).toMatchObject({ kind: 'food', sourceId: ARROZ, quantity: 300, menuRef: { menuId, meal: 'dinner' } });
    // A recipe in place of it keeps the recipe kind of the menu ("planned") with the chosen servings.
    const ids = await seedRecipes(h, [{ name: 'Omelete de legumes', meals: ['dinner'], kcal: 400 }]);
    const other = await h.ok<{ entryIds: string[] }>(
      PEOPLE.marina,
      'LogPlannedMeal',
      plan(MEMBERS.marina, 'dinner', { replacement: { kind: 'recipe', recipeId: ids['Omelete de legumes'], quantity: 1.5 } }),
    );
    expect(entryById(h, other.entryIds[0]!)).toMatchObject({ kind: 'planned', name: 'Omelete de legumes', quantity: 1.5, menuRef: { menuId, meal: 'dinner' } });
    // An unknown food is refused.
    const reply = await h.send(PEOPLE.guilherme, 'LogPlannedMeal', plan(MEMBERS.guilherme, 'dinner', { replacement: { kind: 'food', foodId: 'nao-existe', quantity: 1 } }));
    expect(reply.status).toBe(404);
    expect(reply.body.code).toBe('food-not-found');
  });
});
