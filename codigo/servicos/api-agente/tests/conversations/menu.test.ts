import { describe, expect, it } from 'vitest';
import { streamErrors } from '../contract.ts';
import { cardOf, conversationOf } from '../chat.ts';
import { NOW } from '../helpers.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const TODAY = '2026-12-08';
const WEEK = '2026-12-07';
const NEXT_WEEK = '2026-12-14';

type WithDetails = { readonly details: ReadonlyArray<{ readonly value: string }> };
type World = Awaited<ReturnType<typeof makeWorld>>;
interface Menu {
  readonly menuId: string;
  readonly weekStart: string;
  readonly status: string;
  readonly meals: ReadonlyArray<{ readonly date: string; readonly meal: string; readonly recipe: { readonly recipeId: string; readonly name: string } }>;
}

const menusOf = async ({ nutritionCommands, family }: World) => (await nutritionCommands.store.list<Menu>(family.familyId, 'menu')).map(({ data }) => data);
const menuOf = async (world: World, weekStart = WEEK) => (await menusOf(world)).find((menu) => menu.weekStart === weekStart);
const dishAt = async (world: World, date: string, meal: string) => (await menuOf(world))?.meals.find((each) => each.date === date && each.meal === meal)?.recipe.name;
const summariesOf = ({ actions }: World) => actions.all.map(({ summary }) => summary);

/** A family with one dish for each meal, a second one for lunch, and the menu of this week. */
const setup = async () => {
  const world = await makeWorld(new ScriptedModel());
  const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Base', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } });
  const create = async (name: string, meals: readonly string[]) =>
    (await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name, servings: 1, meals, ingredients: [{ foodId, measureId: 'gram', quantity: 400 }] })).recipeId;
  await create('Omelete', ['breakfast']);
  await create('Iogurte', ['afternoon_snack']);
  await create('Peixe', ['lunch', 'dinner']);
  const { menuId } = await world.onScreen<{ menuId: string }>(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: WEEK });
  const soup = await create('Sopa', ['lunch', 'dinner']);
  const approve = () => world.onScreen(PEOPLE.marina, 'nutrition', 'ApproveWeeklyMenu', { menuId });
  return { world, menuId, soup, approve };
};

const ask = async (world: World, tool: string, args: object, isDirect: boolean) => {
  world.wait(1000);
  world.model.add(call(tool, args), ...(isDirect ? [say('Pronto.')] : []));
  const { events } = await world.send('pedido', guilherme);
  expect(events.flatMap(streamErrors)).toEqual([]);
  const card = cardOf(events);
  expect(card.type).toBe(isDirect ? 'result_card' : 'confirmation');
  return card;
};
const refused = async (world: World, tool: string, args: object) => {
  world.model.add(call(tool, args), say('Não deu.'));
  await world.send('pedido', guilherme);
  return world.lastAnswers()[0]?.content;
};

describe('the menu of a week, asked for in the conversation', () => {
  const asked = async (world: World, args: object) => {
    world.wait(1000);
    world.model.add(call('get_weekly_menu', args), say('Aqui está.'));
    await world.send('O que tem no cardápio essa semana?', guilherme);
    const answer = world.lastAnswers()[0];
    return { failed: answer?.failed, week: (JSON.parse(answer?.content ?? '{}') as { data?: { menu?: { weekStart?: string } } }).data?.menu?.weekStart };
  };

  it('takes any day of the week, and no day as this week, without a refusal (DIV-2777)', async () => {
    const { world } = await setup();
    for (const args of [{ weekStart: WEEK }, { weekStart: TODAY }, { weekStart: '2026-12-13' }, {}, { date: TODAY }, { weekStart: TODAY, date: '2026-12-10' }]) {
      expect(await asked(world, args), JSON.stringify(args)).toEqual({ failed: false, week: WEEK });
    }
    // Another week is still another week: none there.
    expect(await asked(world, { weekStart: '2026-12-16' })).toEqual({ failed: false, week: undefined });
    await world.onScreen(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: NEXT_WEEK });
    expect(await asked(world, { weekStart: '2026-12-16' })).toEqual({ failed: false, week: NEXT_WEEK });
  });

  it('takes this week from the day of the person: late on Sunday it is still the week that ends', async () => {
    const { world } = await setup();
    await world.onScreen(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: NEXT_WEEK });
    // 23:30 of Sunday, December 13, in São Paulo; in UTC it is already Monday.
    world.wait(Date.parse('2026-12-14T02:30:00Z') - NOW.getTime());
    expect(await asked(world, {})).toEqual({ failed: false, week: WEEK });
    world.wait(60 * 60_000);
    expect(await asked(world, {})).toEqual({ failed: false, week: NEXT_WEEK });
  });
});

describe('a meal of the menu, with the real services', () => {
  it('in a draft it changes right away, with what was there and what is there now', async () => {
    const { world, menuId, soup } = await setup();
    const where = { menuId, date: TODAY, meal: 'dinner' };
    expect(await ask(world, 'update_menu_meal', { ...where, recipeId: soup }, true)).toMatchObject({ domain: 'nutrition', title: 'Sopa', meta: 'Jantar · Hoje: Peixe → Sopa', link: { destination: 'nutrition.menu' } });
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Sopa');
    expect(await ask(world, 'update_menu_meal', { ...where, servings: [{ memberId: world.family.marinaId, servings: 1.5 }] }, true)).toMatchObject({ title: 'Sopa', meta: 'Jantar · Hoje: Sopa · Marina 1,5 porção' });
    expect(summariesOf(world)[0]).toBe('Ajustar refeição: Jantar · 8 de dezembro: Peixe → Sopa');
    expect(await refused(world, 'update_menu_meal', where)).toContain('Nothing to change');
    // Without a recipe and without servings, the service takes the meal out of the menu.
    expect(await refused(world, 'update_menu_meal', { ...where, servings: [] })).toContain('Nothing to change');
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Sopa');
    expect(await refused(world, 'update_menu_meal', { ...where, menuId: 'another', recipeId: soup })).toContain('no such menu');
  });

  it('in an approved menu, it waits for the touch, and the menu stays approved', async () => {
    const { world, menuId, soup, approve } = await setup();
    await approve();
    const card = await ask(world, 'update_menu_meal', { menuId, date: TODAY, meal: 'dinner', recipeId: soup }, false);
    expect(card).toMatchObject({ level: 'simple', titleKey: 'menu.adjustMeal', details: [{ value: 'Cardápio da semana · Aprovado' }, { value: 'Jantar · Hoje: Peixe → Sopa' }] });
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Peixe');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Sopa');
    expect((await menuOf(world))?.status).toBe('approved');
    expect(summariesOf(world)).toEqual(['Ajustar refeição: Jantar · 8 de dezembro: Peixe → Sopa']);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: with a dish that someone may not eat, a draft waits for the touch too, and the card says who', async () => {
    const { world, menuId } = await setup();
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Pasta de amendoim', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 }, allergens: ['peanut'], notForDiets: [] });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Frango com amendoim', servings: 1, meals: ['lunch', 'dinner'], ingredients: [{ foodId, measureId: 'gram', quantity: 400 }] });
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId: world.family.liaId, diet: null, restrictions: ['allergy-peanut'] });
    const card = await ask(world, 'update_menu_meal', { menuId, date: TODAY, meal: 'dinner', recipeId }, false);
    expect(card).toMatchObject({ level: 'simple', titleKey: 'menu.adjustMeal', details: [{ value: 'Cardápio da semana · Rascunho' }, { value: 'Jantar · Hoje: Peixe → Frango com amendoim' }, { value: 'Contém amendoim (Pasta de amendoim): atenção à alergia a amendoim de Lia' }] });
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Peixe');
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Frango com amendoim');
    // The record of actions keeps no health data (RN-IA-LIMITES-015).
    expect(summariesOf(world)).toEqual(['Ajustar refeição: Jantar · 8 de dezembro: Peixe → Frango com amendoim']);
  });

  /** A dish with peanut, which Lia and Guilherme may not eat. */
  const withPeanut = async (...foods: readonly string[]) => {
    const { world, menuId } = await setup();
    const ingredients = [];
    for (const name of foods) {
      const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name, state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 }, allergens: ['peanut'], notForDiets: [] });
      ingredients.push({ foodId, measureId: 'gram', quantity: 200 });
    }
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Frango com amendoim', servings: 1, meals: ['lunch', 'dinner'], ingredients });
    for (const memberId of [world.family.liaId, world.family.guilhermeId]) await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId, diet: null, restrictions: ['allergy-peanut'] });
    return { world, where: { menuId, date: TODAY, meal: 'dinner' }, recipeId };
  };

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: with long names of ingredients, and in a list of changes, it still says who', async () => {
    const { world, where, recipeId } = await withPeanut('Peanut butter, smooth style, with salt, reduced fat', 'Peanuts, all types, dry-roasted, without salt added', 'Peanut flour, defatted, for baking and thickening');
    const { details } = (await ask(world, 'update_menu_meal', { ...where, recipeId }, false)) as unknown as WithDetails;
    expect(details.slice(2).map(({ value }) => value)).toEqual(['Guilherme Silva', 'Lia'].map((name) => expect.stringMatching(new RegExp(`^Contém amendoim \\(Peanut butter.*…\\): atenção à alergia a amendoim de ${name}$`))));
    world.wait(1000);
    world.model.add({ calls: [['update_menu_meal', { ...where, recipeId }], ['update_menu_meal', { ...where, meal: 'lunch', recipeId }]] });
    const list = cardOf((await world.send('pedido', guilherme)).events) as unknown as WithDetails;
    expect(list).toMatchObject({ titleKey: 'assistant.confirm.title.batch' });
    for (const { value } of list.details) expect(value).toMatch(/de Guilherme Silva; .* de Lia$/);
  });

  it('[RF-ALI-RESTRICAO-004] C04 Troca manual de receita: what cannot be read is not taken for no restriction, and nothing changes', async () => {
    const { world, where, recipeId } = await withPeanut('Pasta de amendoim');
    for (const query of ['GetDietaryRestrictions', 'GetRecipe', 'ListFamilyMembers']) {
      world.down.add(query);
      world.wait(1000);
      world.model.add(call('update_menu_meal', { ...where, recipeId }), say('Não deu.'));
      const { events } = await world.send('pedido', guilherme);
      expect(events.some((event) => event.type === 'part.added'), query).toBe(false);
      expect(await dishAt(world, TODAY, 'dinner'), query).toBe('Peixe');
      world.down.delete(query);
    }
  });

  it('someone who was only invited has no restrictions to read: the dish still changes', async () => {
    const { world, menuId, soup } = await setup();
    await world.identity.commands.ok(PEOPLE.guilherme, 'CreateInvite', { familyId: world.family.familyId, invitedName: 'Pedro' });
    await world.identity.sync();
    await ask(world, 'update_menu_meal', { menuId, date: TODAY, meal: 'dinner', recipeId: soup }, true);
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Sopa');
  });

  it('[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível: a draft waits for the touch, and the card says for which meals the recipe is', async () => {
    const { world, menuId } = await setup();
    const yogurt = (await menuOf(world))?.meals.find(({ meal }) => meal === 'afternoon_snack')?.recipe.recipeId;
    const card = await ask(world, 'update_menu_meal', { menuId, date: TODAY, meal: 'dinner', recipeId: yogurt }, false);
    expect(card).toMatchObject({ details: [{}, {}, { value: 'A receita é de lanche da tarde: a categoria não combina com o jantar.' }] });
    expect(await dishAt(world, TODAY, 'dinner')).toBe('Peixe');
    // A snack also serves the late one (RN-ALI-CARDAPIO-006).
    await ask(world, 'update_menu_meal', { menuId, date: TODAY, meal: 'late_snack', recipeId: yogurt }, true);
  });

  it('[RN-ALI-CARDAPIO-018] the amount of a flexible ingredient changes for one person, and the card says of whom and from what', async () => {
    const { world, menuId } = await setup();
    const where = { menuId, date: TODAY, meal: 'dinner' };
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Arroz', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 350, proteinG: 7, carbsG: 78, fatG: 1 } });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Curry', servings: 1, meals: ['dinner'], ingredients: [{ foodId, measureId: 'gram', quantity: 60, flexible: true }] });
    const { marinaId } = world.family;
    const amountOf = (amount: number, id = foodId) => ({ ingredientAmounts: [{ memberId: marinaId, foodId: id, amount }] });
    // Not of the recipe that is there, nor while it is swapped: the amounts of the new one are only known after.
    expect(await refused(world, 'update_menu_meal', { ...where, ...amountOf(50) })).toContain('Only the flexible ingredients');
    expect(await refused(world, 'update_menu_meal', { ...where, recipeId, ...amountOf(50) })).toContain('not while the recipe is swapped');
    await world.onScreen(PEOPLE.marina, 'nutrition', 'UpdateMenuMeal', { ...where, recipeId, servings: [{ memberId: marinaId, servings: 1 }] });
    expect((await ask(world, 'update_menu_meal', { ...where, ...amountOf(50) }, true)).meta).toBe('Jantar · Hoje: Curry · Arroz (Marina) 60 g → 50 g');
    const dinner = (await menuOf(world))?.meals.find(({ date, meal }) => date === TODAY && meal === 'dinner');
    expect(dinner).toMatchObject({ servings: expect.arrayContaining([expect.objectContaining({ memberId: marinaId, ingredientAmounts: { [foodId]: 50 } })]) });
    expect(await refused(world, 'update_menu_meal', { ...where, ingredientAmounts: [{ memberId: 'stranger', foodId, amount: 50 }] })).toContain('not in the family');
  });

  describe('with several items (RF-ALI-CARDAPIO-021)', () => {
    const food = (world: World, name: string, body: object = {}) =>
      world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name, state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 }, ...body }).then(({ foodId }) => foodId);
    const pick = (itemId: string, quantity: number, more: object = { measureId: 'gram' }) => ({ itemKind: 'food', itemId, quantity, ...more });
    const itemsAt = async (world: World) => ((await menuOf(world))?.meals.find(({ date, meal }) => date === TODAY && meal === 'dinner') as unknown as { items?: ReadonlyArray<{ servings: ReadonlyArray<{ memberId: string; quantity: number }> }> })?.items;

    it('[RF-ALI-CARDAPIO-021] C06 the card says what enters, what leaves and what changes of the meal', async () => {
      const { world, menuId, soup } = await setup();
      const where = { menuId, date: TODAY, meal: 'dinner' };
      const [rice, egg] = [await food(world, 'Arroz'), await food(world, 'Ovo', { measures: [{ kind: 'unit', baseAmount: 50 }] })];
      expect((await ask(world, 'update_menu_meal', { ...where, items: [pick(rice, 150), pick(egg, 100)] }, true)).meta).toBe('Jantar · Hoje: + Arroz 150 g · + Ovo 100 g · − Peixe');
      expect((await ask(world, 'update_menu_meal', { ...where, items: [pick(rice, 200), { itemKind: 'recipe', itemId: soup, quantity: 1 }] }, true)).meta).toBe('Jantar · Hoje: Arroz 150 g → 200 g · + Sopa 1 porção · − Ovo');
      expect(await itemsAt(world)).toHaveLength(2);
      const { marinaId } = world.family;
      const amount = (itemId: string) => ({ ...where, itemAmounts: [{ memberId: marinaId, itemId, quantity: 80 }] });
      expect((await ask(world, 'update_menu_meal', amount(rice), true)).meta).toMatch(/^Jantar · Hoje: .* · Arroz \(Marina\) .* → 80 g$/);
      expect((await itemsAt(world))?.[0]?.servings.find(({ memberId }) => memberId === marinaId)?.quantity).toBe(80);
      expect(await refused(world, 'update_menu_meal', amount(egg))).toContain('not in the meal');
      expect(await refused(world, 'update_menu_meal', { ...where, items: [pick(rice, 200), { itemKind: 'recipe', itemId: soup, quantity: 1 }] })).toContain('already has these items');
      expect(await refused(world, 'update_menu_meal', { ...where, recipeId: soup, items: [pick(rice, 200)] })).toContain('not both');
      // The soup alone takes the rest of the plate out.
      expect((await ask(world, 'update_menu_meal', { ...where, recipeId: soup }, true)).meta).toContain('→ Sopa');
      expect(await itemsAt(world)).toBeUndefined();
    });

    it('[RN-ALI-CARDAPIO-026] without a measure, the card and the menu both take the default one of the food', async () => {
      const { world, menuId } = await setup();
      const egg = await food(world, 'Ovo', { measures: [{ kind: 'unit', baseAmount: 50 }] });
      const dinner = { menuId, date: TODAY, meal: 'dinner' };
      const calories = async () => ((await menuOf(world))?.meals.find(({ date, meal }) => date === TODAY && meal === 'dinner')?.recipe as unknown as { perServing: { kcal: number } }).perServing.kcal;
      await ask(world, 'update_menu_meal', { ...dinner, items: [pick(egg, 100)] }, true);
      expect((await ask(world, 'update_menu_meal', { ...dinner, items: [pick(egg, 2, {})] }, true)).meta).toMatch(/^Jantar · Hoje: Ovo 100 g → 2 .*\(100 g\)$/);
      expect(await calories()).toBe(100);
      expect(await refused(world, 'update_menu_meal', { ...dinner, items: [pick(egg, 2, {})] })).toContain('already has these items');
      // A food that is only in a plate goes alone to another meal.
      expect((await ask(world, 'update_menu_meal', { ...dinner, meal: 'lunch', recipeId: egg }, true)).meta).toContain('Ovo');
      expect(await dishAt(world, TODAY, 'lunch')).toBe('Ovo');
    });

    it('[RF-ALI-CARDAPIO-021] C07 with an item that someone may not eat, a draft waits for the touch, and the card says who', async () => {
      const { world, menuId } = await setup();
      const [rice, peanut] = [await food(world, 'Arroz'), await food(world, 'Amendoim', { allergens: ['peanut'], notForDiets: [] })];
      await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId: world.family.liaId, diet: null, restrictions: ['allergy-peanut'] });
      const card = await ask(world, 'update_menu_meal', { menuId, date: TODAY, meal: 'dinner', items: [pick(rice, 150), pick(peanut, 20)] }, false);
      expect(card).toMatchObject({ details: [{}, { value: 'Jantar · Hoje: + Arroz 150 g · + Amendoim 20 g · − Peixe' }, { value: 'Amendoim: Contém amendoim: atenção à alergia a amendoim de Lia' }] });
      expect(await dishAt(world, TODAY, 'dinner')).toBe('Peixe');
      expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
      expect(await itemsAt(world)).toHaveLength(2);
    });

    it('[RF-ALI-CARDAPIO-021] C09 what was planned is logged item by item, all of them or only the ones that were eaten', async () => {
      const { world, menuId } = await setup();
      const [rice, egg] = [await food(world, 'Arroz'), await food(world, 'Ovo')];
      await world.onScreen(PEOPLE.marina, 'nutrition', 'UpdateMenuMeal', { menuId, date: TODAY, meal: 'dinner', items: [pick(rice, 150), pick(egg, 100)] });
      const names = async () => (await world.nutritionCommands.store.list<{ name: string }>(world.family.familyId, 'entry')).map(({ data }) => data.name).toSorted();
      const some = await ask(world, 'log_planned_meal', { date: TODAY, meal: 'dinner', items: [{ itemId: egg, quantity: 50 }] }, true);
      expect(some).toMatchObject({ title: 'Ovo', meta: 'Jantar · Hoje · 50 g · 50 kcal', undo: { state: 'available' } });
      expect(await names()).toEqual(['Ovo']);
      const all = await ask(world, 'log_planned_meal', { date: TODAY, meal: 'dinner' }, true);
      expect(all.title).toBe('Arroz e ovo');
      expect(all).not.toHaveProperty('undo');
      expect(await names()).toEqual(['Arroz', 'Ovo', 'Ovo']);
      expect(await refused(world, 'log_planned_meal', { date: TODAY, meal: 'dinner', items: [{ itemId: 'nope' }] })).toContain('not in this meal');
    });
  });

  it('is repeated in others, saying what each one had', async () => {
    const { world, menuId, soup, approve } = await setup();
    await world.onScreen(PEOPLE.marina, 'nutrition', 'UpdateMenuMeal', { menuId, date: TODAY, meal: 'dinner', recipeId: soup });
    const copy = (date: string) => ({ menuId, from: { date: TODAY, meal: 'dinner' }, to: [{ date, meal: 'lunch' }, { date, meal: 'dinner' }] });
    expect(await ask(world, 'duplicate_meal', copy('2026-12-09'), true)).toMatchObject({ title: 'Sopa', meta: 'Almoço · 9 de dezembro: Peixe → Sopa; Jantar · 9 de dezembro: Peixe → Sopa' });
    expect(await dishAt(world, '2026-12-09', 'lunch')).toBe('Sopa');
    await approve();
    const card = await ask(world, 'duplicate_meal', copy('2026-12-10'), false);
    expect(card.details).toHaveLength(3);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await dishAt(world, '2026-12-10', 'dinner')).toBe('Sopa');
    expect(await refused(world, 'duplicate_meal', { ...copy('2026-12-10'), from: { date: TODAY, meal: 'late_snack' } })).toContain('nothing in that meal');
  });
});

describe('the menu of a week, with the real services', () => {
  it('is approved after a touch', async () => {
    const { world, menuId } = await setup();
    const card = await ask(world, 'approve_weekly_menu', { menuId, weekStart: WEEK }, false);
    expect(card).toMatchObject({ titleKey: 'menu.approveTitle', titleParams: { range: '7 a 13 de dezembro' }, confirmLabelKey: 'menu.approve' });
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await menuOf(world))?.status).toBe('approved');
    expect(await refused(world, 'approve_weekly_menu', { menuId, weekStart: WEEK })).toContain('already approved');
  });

  it('[RF-ALI-CARDAPIO-019] a day is cleared after a touch, and the card says how many meals leave', async () => {
    const { world, menuId } = await setup();
    const card = await ask(world, 'clear_menu_day', { menuId, date: '2026-12-12' }, false);
    expect(card).toMatchObject({ titleKey: 'menu.clearDayTitle', titleParams: { day: '12 de dezembro' }, details: [{ value: 'As 4 refeições desse dia saem do cardápio da família. O que já está no diário continua lá.' }], confirmLabelKey: 'menu.clearDay' });
    expect(await dishAt(world, '2026-12-12', 'dinner')).toBeDefined();
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await menuOf(world))?.meals).toHaveLength(24);
    expect(await refused(world, 'clear_menu_day', { menuId, date: '2026-12-12' })).toContain('already has no meals');
  });

  it('[RF-ALI-CARDAPIO-020] is discarded after a touch, with the warning that there is no undo', async () => {
    const { world, menuId } = await setup();
    const card = await ask(world, 'discard_weekly_menu', { menuId, weekStart: WEEK }, false);
    expect(card).toMatchObject({ titleKey: 'menu.discardTitle', titleParams: { range: '7 a 13 de dezembro' }, consequenceKey: 'assistant.confirm.irreversible', confirmLabelKey: 'menu.discard' });
    expect((await menuOf(world))?.meals).toHaveLength(28);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await menuOf(world))?.status).toBe('discarded');
    expect(await refused(world, 'discard_weekly_menu', { menuId, weekStart: WEEK })).toContain('no such menu');
  });

  it('is repeated right away in an empty week, and only after a touch where there is one', async () => {
    const { world, menuId } = await setup();
    const repeat = { sourceWeekStart: WEEK, targetWeekStart: NEXT_WEEK };
    expect(await ask(world, 'duplicate_weekly_menu', repeat, true)).toMatchObject({ title: 'Cardápio da semana', meta: '14 a 20 de dezembro · Rascunho' });
    const first = (await menuOf(world, NEXT_WEEK))?.menuId;
    const card = await ask(world, 'duplicate_weekly_menu', repeat, false);
    expect(card).toMatchObject({ level: 'simple', titleKey: 'menu.replaceWeekTitle', titleParams: { range: '14 a 20 de dezembro' }, confirmLabelKey: 'menu.replace' });
    expect((await menuOf(world, NEXT_WEEK))?.menuId).toBe(first);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect((await menuOf(world, NEXT_WEEK))?.menuId).not.toBe(first);
    expect((await menuOf(world))?.menuId).toBe(menuId);
    expect(await refused(world, 'duplicate_weekly_menu', { sourceWeekStart: '2026-11-30', targetWeekStart: NEXT_WEEK })).toContain('no menu in the week');
  });

  it('any day says which weeks they are (DIV-2779)', async () => {
    const { world } = await setup();
    const card = await ask(world, 'duplicate_weekly_menu', { sourceWeekStart: TODAY, targetWeekStart: '2026-12-16' }, true);
    expect(card).toMatchObject({ link: { entityId: NEXT_WEEK } });
    expect((await menuOf(world, NEXT_WEEK))?.status).toBe('draft');

    world.wait(1000);
    world.model.add(call('duplicate_weekly_menu', { sourceWeekStart: '2026-12-13', targetWeekStart: '2026-12-20' }));
    const again = cardOf((await world.send('pedido', guilherme)).events);
    expect(again).toMatchObject({ titleKey: 'menu.replaceWeekTitle', titleParams: { range: '14 a 20 de dezembro' } });
    expect(await world.touch(again.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
  });

  it('two days of one week, or a week that is over, are refused before the card', async () => {
    const { world } = await setup();
    expect(await refused(world, 'duplicate_weekly_menu', { sourceWeekStart: WEEK, targetWeekStart: '2026-12-09' })).toContain('in the same week');
    expect(await refused(world, 'duplicate_weekly_menu', { sourceWeekStart: WEEK, targetWeekStart: '2026-12-06' })).toContain('is over');
  });

  it('the model cannot skip the touch', async () => {
    const { world } = await setup();
    expect(await refused(world, 'duplicate_weekly_menu', { sourceWeekStart: WEEK, targetWeekStart: WEEK, replaceExisting: true })).toContain('additional properties');
  });
});

describe('a menu made from what was asked, with the real services', () => {
  const noticesOf = (events: Awaited<ReturnType<World['send']>>['events']) =>
    events.flatMap((event) => (event.type === 'part.added' && event.part.type === 'notice' ? [event.part] : []));

  it('[RF-IA-CARDAPIO-001] C04 Cartão do cardápio', async () => {
    const { world, soup } = await setup();
    const options = { constraints: [{ type: 'pin_recipe', recipeId: soup, weekday: 'friday', meal: 'dinner' }, { type: 'max_prep_minutes', minutes: 30, weekdays: ['monday', 'tuesday'] }] };
    const card = await ask(world, 'generate_weekly_menu', { weekStart: NEXT_WEEK, options }, true);
    expect(card).toMatchObject({ title: 'Cardápio da semana', link: { destination: 'nutrition.menu', entityId: NEXT_WEEK } });
    expect(card.meta).toBe('14 a 20 de dezembro · Rascunho · Jantar, sexta-feira: Sopa · ≤ 30 min (seg., ter.)');
    const menu = await menuOf(world, NEXT_WEEK);
    expect(menu?.status).toBe('draft');
    expect(menu?.meals.find(({ date, meal }) => date === '2026-12-18' && meal === 'dinner')?.recipe.name).toBe('Sopa');
  });

  it('what could not be met is said, by the app and to the model', async () => {
    const { world, soup } = await setup();
    const pin = { type: 'pin_recipe', recipeId: soup, weekday: 'friday', meal: 'dinner' };
    world.wait(1000);
    world.model.add(call('generate_weekly_menu', { weekStart: NEXT_WEEK, options: { constraints: [pin, pin] } }), say('Pronto.'));
    const { events } = await world.send('pedido', guilherme);
    expect(events.flatMap(streamErrors)).toEqual([]);
    expect(cardOf(events)).toMatchObject({ meta: '14 a 20 de dezembro · Rascunho · Jantar, sexta-feira: Sopa' });
    expect(noticesOf(events)).toEqual([{ type: 'notice', kind: 'error', messageKey: 'assistant.menu.notApplied', params: { detail: 'Jantar, sexta-feira: Sopa' } }]);
    expect(world.lastAnswers()[0]?.content).toContain('"notMet"');
  });

  it('without recipes, the model is told why there is no menu (DIV-2774)', async () => {
    const world = await makeWorld(new ScriptedModel());
    const answer = await refused(world, 'generate_weekly_menu', { weekStart: NEXT_WEEK });
    expect(world.reached.at(-1)).toMatchObject({ query: 'GenerateWeeklyMenu', status: 422 });
    expect(answer).toContain('no-recipes');
    expect(await menuOf(world, NEXT_WEEK)).toBeUndefined();
  });

  it('where there is one, it waits for the touch, and says then what could not be met', async () => {
    const { world, menuId, soup } = await setup();
    const pin = { type: 'pin_recipe', recipeId: soup, weekday: 'friday', meal: 'dinner' };
    world.wait(1000);
    world.model.add(call('generate_weekly_menu', { weekStart: WEEK, options: { constraints: [pin, pin] } }));
    const { events } = await world.send('pedido', guilherme);
    const card = cardOf(events);
    expect(card).toMatchObject({ level: 'simple', titleKey: 'menu.replaceWeekTitle', titleParams: { range: '7 a 13 de dezembro' }, confirmLabelKey: 'menu.replace' });
    expect((await menuOf(world))?.menuId).toBe(menuId);
    expect(await world.touch(card.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await dishAt(world, '2026-12-11', 'dinner')).toBe('Sopa');
    expect((await world.read(conversationOf(events), guilherme)).messages[1].parts).toMatchObject([{ state: 'confirmed' }, { messageKey: 'assistant.menu.notApplied', params: { detail: 'Jantar, sexta-feira: Sopa' } }]);
  });

  it('[RF-IA-CARDAPIO-001] C09 Restrições permanentes continuam valendo', async () => {
    const { world, soup } = await setup();
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Pasta de amendoim', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 }, allergens: ['peanut'] });
    await world.onScreen(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Frango com amendoim', servings: 1, meals: ['lunch', 'dinner'], ingredients: [{ foodId, measureId: 'gram', quantity: 400 }] });
    const options = { constraints: [{ type: 'pin_recipe', recipeId: soup, weekday: 'friday', meal: 'dinner' }] };
    const dishesOf = async (weekStart: string) => new Set((await menuOf(world, weekStart))?.meals.map(({ recipe }) => recipe.name));

    await ask(world, 'generate_weekly_menu', { weekStart: NEXT_WEEK, options }, true);
    expect(await dishesOf(NEXT_WEEK)).toContain('Frango com amendoim');

    // Nobody mentions the allergy: the service keeps it, whatever is asked.
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId: world.family.liaId, diet: null, restrictions: ['allergy-peanut'] });
    await ask(world, 'generate_weekly_menu', { weekStart: '2026-12-21', options }, true);
    const dishes = await dishesOf('2026-12-21');
    expect(dishes).toContain('Sopa');
    expect(dishes).not.toContain('Frango com amendoim');
  });

  it('any day says which week it is, in the card, in the command and in the list to confirm (DIV-2779)', async () => {
    const { world } = await setup();
    const card = await ask(world, 'generate_weekly_menu', { weekStart: '2026-12-16' }, true);
    expect(card).toMatchObject({ meta: '14 a 20 de dezembro · Rascunho', link: { entityId: NEXT_WEEK } });
    expect((await menuOf(world, NEXT_WEEK))?.meals[0]?.date).toBe(NEXT_WEEK);

    world.wait(1000);
    world.model.add(call('generate_weekly_menu', { weekStart: '2026-12-20' }));
    const again = cardOf((await world.send('pedido', guilherme)).events);
    expect(again).toMatchObject({ titleKey: 'menu.replaceWeekTitle', titleParams: { range: '14 a 20 de dezembro' } });
    expect(await world.touch(again.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
  });

  it('late on Sunday, the day of the person says which week is over', async () => {
    const { world } = await setup();
    // 23:30 of Sunday, December 13, in São Paulo; in UTC it is already Monday.
    world.wait(Date.parse('2026-12-14T02:30:00Z') - NOW.getTime());
    world.model.add(call('generate_weekly_menu', { weekStart: '2026-12-13' }));
    expect(cardOf((await world.send('pedido', guilherme)).events)).toMatchObject({ titleKey: 'menu.replaceWeekTitle', titleParams: { range: '7 a 13 de dezembro' } });
    world.wait(60 * 60_000);
    expect(await refused(world, 'generate_weekly_menu', { weekStart: '2026-12-13' })).toContain('is over');
    expect(await ask(world, 'generate_weekly_menu', { weekStart: '2026-12-14' }, true)).toMatchObject({ link: { entityId: NEXT_WEEK } });
  });

  it('only for a week that is not over', async () => {
    const { world } = await setup();
    expect(await refused(world, 'generate_weekly_menu', { weekStart: '2026-12-06' })).toContain('is over');
    expect(await refused(world, 'generate_weekly_menu', { weekStart: '2026-11-30' })).toContain('is over');
    expect(await refused(world, 'generate_weekly_menu', { weekStart: NEXT_WEEK, replaceExisting: true })).toContain('additional properties');
  });
});
