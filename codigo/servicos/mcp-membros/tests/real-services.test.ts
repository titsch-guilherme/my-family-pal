import { describe, expect, it } from 'vitest';
// The real services, in memory: the same world where the conversations of the assistant are tested (ADR-0085 §3).
import { PEOPLE, makeWorld as makeServices } from '../../api-agente/tests/conversations/world.ts';
import { ScriptedModel } from '../../api-agente/tests/scripted-model.ts';
import { call, connect, makeWorld, namesOf, type Said } from './helpers.ts';

const NOW = new Date('2026-12-08T13:30:00.000Z');
const TODAY = '2026-12-08';

const setup = async () => {
  const world = await makeServices(new ScriptedModel());
  const person = (name: string): string => PEOPLE[name as 'guilherme'].userId;
  const access = { check: () => Promise.resolve({ state: 'granted', familyId: world.family.familyId } as const) };
  const mcp = makeWorld({}, { fetcher: world.fetcher, access, tokens: { issue: ({ personId }) => Promise.resolve(`token-of-${person(personId)}`) }, now: () => NOW });
  return { ...world, mcp, guilherme: await connect(mcp), marina: await connect(mcp, 'marina') };
};

const confirmed = async (client: Parameters<typeof call>[0], tool: string, args: Record<string, unknown>): Promise<Said> => {
  const preview = await call(client, tool, args);
  expect(preview).toMatchObject({ kind: 'preview' });
  return await call(client, tool, { ...args, confirmation_id: preview.data.confirmation_id });
};

describe('over the real services', () => {
  it('[RF-IA-MCP-004] C02 Alterar: what is logged is in the diary', async () => {
    const { guilherme } = await setup();
    const { items } = (await call(guilherme, 'search_foods', { text: 'ovo' })).data as { items: Array<{ foodId: string }> };
    const foodId = items[0]?.foodId;
    expect(await call(guilherme, 'log_food', { date: TODAY, meal: 'breakfast', items: [{ kind: 'food', foodId, measureId: 'gram', quantity: 100 }] })).toMatchObject({ kind: 'done' });
    expect(JSON.stringify((await call(guilherme, 'get_food_diary', { date: TODAY })).data)).toContain(foodId);
  });

  it('[RF-IA-MCP-005] C02 Confirmar: a recipe created here is deleted once', async () => {
    const { guilherme } = await setup();
    const { items } = (await call(guilherme, 'search_foods', { text: 'ovo' })).data as { items: Array<{ foodId: string }> };
    const created = await call(guilherme, 'create_recipe', { name: 'Omelete', servings: 1, meals: ['breakfast'], ingredients: [{ foodId: items[0]?.foodId, measureId: 'gram', quantity: 100 }] });
    const { id } = created.data.item as { id: string };
    expect(await call(guilherme, 'get_recipe', { recipeId: id })).toMatchObject({ data: { name: 'Omelete' } });
    expect(await confirmed(guilherme, 'delete_recipe', { recipeId: id })).toMatchObject({ kind: 'done' });
    expect(await call(guilherme, 'get_recipe', { recipeId: id })).toMatchObject({ code: 'not_found' });
  });

  it('[RF-IA-MCP-004] C04 O serviço dá a palavra final', async () => {
    const { guilherme, marina, mcp } = await setup();
    expect(await namesOf(marina)).not.toContain('promote_member_to_admin');
    expect(await call(marina, 'create_invite', { invitedName: 'Rafa' })).toMatchObject({ isError: true });
    expect(mcp.records.at(-1)).toMatchObject({ tool: 'create_invite', outcome: 'declined' });
    expect(await confirmed(marina, 'rename_family', { name: 'Outra' })).toMatchObject({ isError: true });
    expect(mcp.records.at(-1)).toMatchObject({ tool: 'rename_family', outcome: 'declined' });
    expect(JSON.stringify((await call(guilherme, 'get_family')).data)).not.toContain('Outra');
  });

  it('[RF-IA-MCP-004] C05 Outra família', async () => {
    const { guilherme } = await setup();
    for (const tool of ['get_member_profile', 'list_goals', 'get_dietary_restrictions']) expect(await call(guilherme, tool, { memberId: 'someone-else' }), tool).toMatchObject({ code: 'not_found' });
  });

  it('[RF-IA-MCP-004] C07 Ação que depende do aparelho', async () => {
    const { guilherme } = await setup();
    const answer = await call(guilherme, 'create_invite', { invitedName: 'Rafa' });
    expect(answer).toMatchObject({ kind: 'done', data: { openInApp: { path: expect.stringContaining('Share') } } });
    expect(JSON.stringify(answer)).not.toMatch(/\/invite\//);
  });

  /** Peanut in a food and in a recipe with it, which `memberId` may not eat. */
  const withPeanut = async (whose: 'guilhermeId' | 'liaId', diet: string | null = null) => {
    const world = await setup();
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Pasta de amendoim', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 }, allergens: ['peanut'], notForDiets: diet ? [diet] : [] });
    const { recipeId } = await world.onScreen<{ recipeId: string }>(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Vitamina', servings: 1, meals: ['breakfast'], ingredients: [{ foodId, measureId: 'gram', quantity: 40 }] });
    const memberId = world.family[whose];
    await world.onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId, diet, restrictions: ['allergy-peanut'] });
    const food = { kind: 'food', foodId, measureId: 'gram', quantity: 30 };
    const recipe = { kind: 'recipe', recipeId, quantity: 1 };
    const quick = { kind: 'quick', quickName: 'Pastel', quick: { kcal: 300, proteinG: 0, carbsG: 0, fatG: 0 } };
    const eaten = async (): Promise<string> => JSON.stringify((await call(world.guilherme, 'get_food_diary', { date: TODAY, memberId })).data);
    return { ...world, memberId, food, recipe, quick, eaten, args: (...items: object[]) => ({ date: TODAY, meal: 'breakfast', memberId, items }) };
  };

  it('[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro: what the person may not eat is said before it is logged, and logged once confirmed', async () => {
    const { guilherme, mcp, food, recipe, quick, args, eaten } = await withPeanut('guilhermeId');
    const asked = args(food, recipe, quick);
    const preview = await call(guilherme, 'log_food', asked);
    expect(preview).toMatchObject({ kind: 'preview' });
    const text = JSON.stringify(preview.data);
    expect(text).toContain('Pasta de amendoim: Contains peanuts: mind Guilherme Silva\'s peanut allergy');
    expect(text).toContain('Vitamina: Contains peanuts (Pasta de amendoim): mind Guilherme Silva\'s peanut allergy');
    expect(await eaten()).not.toContain(food.foodId);
    expect(await call(guilherme, 'log_food', { ...asked, confirmation_id: preview.data.confirmation_id })).toMatchObject({ kind: 'done' });
    expect(await eaten()).toContain(food.foodId);
    // The record of actions keeps no health data (RN-IA-LIMITES-015).
    expect(mcp.records.at(-1)).toMatchObject({ tool: 'log_food', outcome: 'done' });
    expect(JSON.stringify(mcp.records)).not.toMatch(/amendoim|peanut|allergy/i);
  });

  it('[RF-ALI-DIARIO-003] C06 Alimento com restrição do membro: it is about who eats it, and not who asks', async () => {
    const { guilherme, marina, family, food, args } = await withPeanut('liaId');
    for (const adult of [guilherme, marina]) expect(JSON.stringify((await call(adult, 'log_food', args(food))).data)).toContain('mind Lia\'s peanut allergy');
    expect(await call(guilherme, 'log_food', { ...args(food), memberId: family.guilhermeId })).toMatchObject({ kind: 'done' });
  });

  it('[RN-ALI-DIARIO-012] a food that is not for the diet is said too', async () => {
    const { guilherme, food, args } = await withPeanut('guilhermeId', 'vegan');
    const { details } = (await call(guilherme, 'log_food', args(food))).data as { details: Array<{ label: string; value: string }> };
    expect(details.filter(({ label }) => label === 'effect')).toEqual([{ label: 'effect', value: expect.stringContaining('peanut allergy') }, { label: 'effect', value: 'Pasta de amendoim: Doesn\'t fit Guilherme Silva\'s vegan diet' }]);
  });

  it('[RF-IA-MCP-005] C05 Sem confirmação: without a conflict it is logged at once', async () => {
    const { guilherme, quick, args } = await withPeanut('guilhermeId');
    expect(await call(guilherme, 'log_food', args(quick))).toMatchObject({ kind: 'done' });
  });

  it('[RN-ALI-DIARIO-012] what cannot be read is not taken for no restriction, and nothing is logged', async () => {
    const { guilherme, down, food, recipe, args, eaten } = await withPeanut('liaId');
    for (const query of ['GetDietaryRestrictions', 'GetFood', 'GetRecipe', 'ListFamilyMembers']) {
      down.add(query);
      expect(await call(guilherme, 'log_food', args(food, recipe)), query).toMatchObject({ isError: true });
      down.delete(query);
      expect(await eaten(), query).not.toContain(food.foodId);
    }
  });

  it('[RF-IA-MCP-006] a preview that tells of someone else is on record as a lookup, without the restriction, even if nobody confirms it', async () => {
    const { guilherme, mcp, family, food, recipe, args, onScreen } = await withPeanut('liaId');
    await call(guilherme, 'log_food', args(food));
    expect(mcp.records).toMatchObject([{ kind: 'lookup', tool: 'log_food', targetMemberId: family.liaId, targetName: 'Lia', outcome: 'done' }]);
    const plain = await onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Base', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } });
    await onScreen(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Prato', servings: 1, meals: ['breakfast', 'lunch', 'afternoon_snack', 'dinner'], ingredients: [{ foodId: plain.foodId, measureId: 'gram', quantity: 400 }] });
    const { menuId } = await onScreen<{ menuId: string }>(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: '2026-12-07' });
    await onScreen(PEOPLE.guilherme, 'nutrition', 'SetDietaryRestrictions', { memberId: family.guilhermeId, diet: null, restrictions: ['allergy-peanut'] });
    mcp.records.length = 0;
    expect(await call(guilherme, 'update_menu_meal', { menuId, date: TODAY, meal: 'breakfast', recipeId: recipe.recipeId })).toMatchObject({ kind: 'preview' });
    // Of the person of the connection nothing is recorded, as in any other lookup.
    expect(mcp.records).toMatchObject([{ kind: 'lookup', tool: 'update_menu_meal', targetMemberId: family.liaId }]);
    expect(JSON.stringify(mcp.records)).not.toMatch(/amendoim|peanut|allergy/i);
  });

  it('[RF-IA-MCP-006] a preview about someone else that cannot be recorded is not given', async () => {
    const { guilherme, mcp, food, args } = await withPeanut('liaId');
    mcp.records.push = () => {
      throw new Error('down');
    };
    const answer = await call(guilherme, 'log_food', args(food));
    expect(answer).toMatchObject({ isError: true });
    expect(JSON.stringify(answer)).not.toMatch(/amendoim|peanut|allergy/i);
  });

  describe('foods made of other foods', () => {
    /** Coffee, whole milk and sugar of the family, with values per 100 g or mL. */
    const withIngredients = async () => {
      const world = await setup();
      const create = async (name: string, state: string, kcal: number, more: object = {}): Promise<string> =>
        (await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name, state, basis: { kind: 'per100' }, values: { kcal, proteinG: 0, carbsG: 0, fatG: 0 }, ...more })).foodId;
      const [coffee, milk, sugar] = [await create('Café coado', 'liquid', 2), await create('Leite integral', 'liquid', 61, { allergens: ['milk'] }), await create('Açúcar', 'solid', 392, { measures: [{ kind: 'custom', name: 'colherinha', baseAmount: 5 }] })];
      const line = (foodId: string, measureId: string, quantity: number) => ({ foodId, measureId, quantity });
      const latte = { name: 'Café com leite', servingName: '1 xícara', ingredients: [line(coffee, 'milliliter', 150), line(milk, 'milliliter', 50), line(sugar, 'gram', 10)] };
      const detail = async (foodId: string) => (await call(world.guilherme, 'get_food', { foodId })).data as { name: string; allergens: string[]; menuMeals: string[]; per100: { kcal: number }; composition: { servingName: string; servingAmount: number; servings: number; ingredients: Array<{ foodId: string; quantity: number }> } };
      return { ...world, coffee, milk, sugar, line, latte, detail };
    };
    const idOf = ({ data }: Said): string => (data.item as { id: string }).id;

    it('[RF-ALI-ALIMENTO-018] C01 Valores pelos ingredientes: one is created here from its ingredients, and the person sees them', async () => {
      const { guilherme, latte, detail, mcp } = await withIngredients();
      const made = await call(guilherme, 'create_composite_food', { ...latte, menuMeals: ['breakfast', 'late_snack'] });
      expect(made).toMatchObject({ kind: 'done', data: { item: { title: 'Café com leite', meta: expect.stringMatching(/^1 xícara \(.+\): 73 kcal · .+ · Café coado .+ · Leite integral .+ · Açúcar .+/) } } });
      const food = await detail(idOf(made));
      expect(food).toMatchObject({ name: 'Café com leite', allergens: ['milk'], menuMeals: ['breakfast', 'late_snack'], composition: { servingName: '1 xícara', servingAmount: 210, servings: 1 } });
      expect(Math.round((food.per100.kcal * 210) / 100)).toBe(73);
      expect(mcp.records.at(-1)).toMatchObject({ tool: 'create_composite_food', outcome: 'done' });
    });

    it('[RF-ALI-ALIMENTO-021] C01 Panela dividida em porções: the serving is a part of the sum', async () => {
      const { guilherme, latte, detail } = await withIngredients();
      const made = await call(guilherme, 'create_composite_food', { ...latte, servings: 5 });
      expect(made).toMatchObject({ data: { item: { meta: expect.stringMatching(/: 15 kcal .+ · 5 servings · /) } } });
      expect((await detail(idOf(made))).composition).toMatchObject({ servings: 5, servingAmount: 42 });
    });

    it('[RF-ALI-ALIMENTO-018] a measure of the food goes by its id or by its name, and one it does not have is refused with the ones it has', async () => {
      const { guilherme, latte, sugar, line, detail } = await withIngredients();
      const using = (measureId: string) => call(guilherme, 'create_composite_food', { ...latte, ingredients: [line(sugar, measureId, 2)] });
      expect((await detail(idOf(await using('colherinha')))).composition.servingAmount).toBe(10);
      const refused = await using('cup');
      expect(refused).toMatchObject({ isError: true });
      expect(JSON.stringify(refused)).toContain('colherinha');
      // Editing takes the same.
      const foodId = idOf(await call(guilherme, 'create_composite_food', latte));
      const editing = (measureId: string) => call(guilherme, 'update_composite_food', { foodId, ingredients: [line(sugar, measureId, 3)] });
      expect(await editing('colherinha')).toMatchObject({ kind: 'done' });
      expect((await detail(foodId)).composition.servingAmount).toBe(15);
      const refusedEdit = await editing('cup');
      expect(refusedEdit).toMatchObject({ isError: true });
      expect(JSON.stringify(refusedEdit)).toContain('colherinha');
      expect(await call(guilherme, 'create_composite_food', { ...latte, ingredients: [line('made-up', 'gram', 2)] })).toMatchObject({ isError: true });
    });

    it('[RF-ALI-RECEITA-001] a recipe takes the measure of a food by its name too, when created and when edited, and refuses the others with the ones it has', async () => {
      const { guilherme, sugar, milk, line } = await withIngredients();
      const recipe = { name: 'Vitamina', servings: 1, meals: ['breakfast'] };
      const measuresOf = async (recipeId: string) =>
        ((await call(guilherme, 'get_recipe', { recipeId })).data as { ingredients: Array<{ measureName: string; quantity: number; flexible?: boolean }> }).ingredients.map(({ measureName, quantity, flexible }) => [measureName, quantity, flexible ?? false]);
      const made = await call(guilherme, 'create_recipe', { ...recipe, ingredients: [{ ...line(sugar, 'colherinha', 2), flexible: true }] });
      expect(made).toMatchObject({ kind: 'done' });
      const recipeId = idOf(made);
      expect(await measuresOf(recipeId)).toEqual([['colherinha', 2, true]]);
      expect(await call(guilherme, 'update_recipe', { recipeId, ingredients: [line(milk, 'milliliter', 100), { ...line(sugar, 'colherinha', 3), flexible: false }] })).toMatchObject({ kind: 'done' });
      expect(await measuresOf(recipeId)).toEqual([['milliliter', 100, false], ['colherinha', 3, false]]);
      for (const refused of [await call(guilherme, 'create_recipe', { ...recipe, ingredients: [line(sugar, 'cup', 1)] }), await call(guilherme, 'update_recipe', { recipeId, ingredients: [line(sugar, 'cup', 1)] })]) {
        expect(refused).toMatchObject({ isError: true });
        expect(JSON.stringify(refused)).toContain('colherinha');
      }
    });

    it('[RF-ALI-ALIMENTO-018] more ingredients than are read at once keep their order and their amounts', async () => {
      const { guilherme, onScreen, line, detail } = await withIngredients();
      const ids: string[] = [];
      for (let index = 0; index < 12; index += 1) ids.push((await onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: `Item ${index}`, state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 0, carbsG: 0, fatG: 0 } })).foodId);
      const made = await call(guilherme, 'create_composite_food', { name: 'Mix', servingName: 'pote', ingredients: ids.map((id, index) => line(id, 'gram', index + 1)) });
      expect((await detail(idOf(made))).composition.ingredients.map(({ foodId, quantity }) => ({ foodId, quantity }))).toEqual(ids.map((foodId, index) => ({ foodId, quantity: index + 1 })));
    });

    it('[RF-ALI-ALIMENTO-021] C04 Mudar as porções de um alimento que já existe: only what changes is told, and the rest stays', async () => {
      const { guilherme, latte, coffee, milk, line, detail } = await withIngredients();
      const foodId = idOf(await call(guilherme, 'create_composite_food', latte));
      expect(await call(guilherme, 'update_composite_food', { foodId, servings: 2, servingName: 'copo' })).toMatchObject({ kind: 'done', data: { item: { meta: '1 xícara → copo · 1 → 2 servings' } } });
      expect((await detail(foodId)).composition).toMatchObject({ servings: 2, servingAmount: 105, ingredients: [{}, {}, {}] });
      expect(await call(guilherme, 'update_composite_food', { foodId, ingredients: [line(coffee, 'milliliter', 100), line(milk, 'milliliter', 50)] })).toMatchObject({ data: { item: { meta: expect.stringMatching(/^Café coado .+ → .+ · − Açúcar$/) } } });
      expect((await detail(foodId)).composition).toMatchObject({ servings: 2, servingAmount: 75 });
      expect(await call(guilherme, 'update_composite_food', { foodId, servings: 2 })).toMatchObject({ isError: true });
      expect(await call(guilherme, 'update_composite_food', { foodId: coffee, name: 'Outro' })).toMatchObject({ isError: true });
      // Made of itself.
      expect(await call(guilherme, 'update_composite_food', { foodId, ingredients: [line(foodId, 'gram', 10)] })).toMatchObject({ isError: true });
    });
  });
});
