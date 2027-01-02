import { describe, expect, it } from 'vitest';
import { CURRY, PAO, makeWorld } from './flexible-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, generate, mealOf, menuOf, seedRecipes, setTargets } from './menu-helpers.ts';
import { ON_SATURDAY, SATURDAY, makePlates } from './plate-helpers.ts';
import { packed } from '../src/application/menu-records.ts';
import { assertWeekFits, eatenInMeal, plateName } from '../src/domain/menu-items.ts';
import type { MenuMeal, WeeklyMenu } from '../src/domain/menu.ts';
import { needsOf } from '../src/domain/shopping.ts';

const { guilherme, marina, lia } = MEMBERS;
type Plates = Awaited<ReturnType<typeof makePlates>>;
const target = (w: Plates, memberId: string, kcal: number) => setTargets(w.h, memberId, { mode: 'percent', kcal, proteinG: null, carbsG: null, fatG: null, percent: { carbs: 50, protein: 20, fat: 30 } });
/** One serving of the lunch is 336.3 kcal, and lunch is 35% of the day: this gives 1.75 servings. */
const FOR_175 = 1682;

describe('RF-ALI-CARDAPIO-021 Montar uma refeição com vários alimentos', () => {
  it('[RF-ALI-CARDAPIO-021] C01 Compor o almoço com alimentos da busca', async () => {
    const w = await makePlates();
    expect((await w.plan(w.lunch)).status).toBe(200);
    expect(w.meal().items.map((i: any) => i.recipe.name)).toEqual(['Arroz integral cozido', 'Feijão preto cozido', 'Ovo cozido', 'Salada de folhas']);
    expect(w.meal().recipe.name).toBe('Arroz integral cozido, feijão preto cozido e mais 2');
    // The preview shows the same meal before it exists, and what the day has.
    const { body } = await w.preview({ choices: [{ ...ON_SATURDAY, items: w.lunch }] });
    expect(body.meals).toHaveLength(1);
    expect(body.meals[0].items.map((i: any) => i.members)).toEqual(w.meal().items.map((i: any) => i.servings));
  });

  it('[RF-ALI-CARDAPIO-021] C02 Porção de partida', async () => {
    const w = await makePlates();
    await target(w, marina, 2400);
    await w.plan([w.pick('feijao', 1)]);
    const { items } = w.meal();
    expect(items[0]).toMatchObject({ quantity: 1, recipe: { perServing: { kcal: 69.3 }, food: { quantity: 1 } } });
    expect(w.eats(marina)[0]).toBe(3);
    expect(w.eats(lia)[0]).toBe(1);
    // Another measure of the same food, and the same food picked twice.
    await w.change({ items: [w.pick('feijao', 45, 'gram')] });
    expect(w.meal().items[0].recipe.perServing.kcal).toBe(34.7);
    await w.change({ items: [w.pick('feijao', 1), w.pick('arroz', 100), w.pick('feijao', 45, 'gram')] });
    expect(w.meal().items.map((i: any) => i.quantity)).toEqual([1.5, 100]);
  });

  it('[RF-ALI-CARDAPIO-021] C03 Quantidades de cada pessoa', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan(w.lunch);
    expect(w.meal().servings).toContainEqual({ memberId: guilherme, servings: 1.75, manual: false });
    expect(w.eats(guilherme)).toEqual([265, 1.75, 1.75, 105]);
    expect(w.eats(lia)).toEqual([150, 1, 1, 60]);
  });

  it('[RF-ALI-CARDAPIO-021] C04 Mudar um item só para uma pessoa', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await target(w, marina, 1300);
    await w.plan(w.lunch);
    const [marinas, before] = [w.eats(marina), eatenInMeal(w.meal() as MenuMeal, guilherme).kcal];
    await w.change({ itemAmounts: [{ memberId: guilherme, itemId: w.ids.arroz, quantity: 200 }] });
    expect(w.eats(guilherme)).toEqual([200, 1.75, 1.75, 105]);
    expect(w.meal().items[0].servings.find((s: any) => s.memberId === guilherme).manual).toBe(true);
    expect(w.eats(marina)).toEqual(marinas);
    expect(before - eatenInMeal(w.meal() as MenuMeal, guilherme).kcal).toBeCloseTo(78, 5);
    // The plate moves everything together, what was set by hand too; "Voltar ao calculado" forgets it all.
    await w.change({ servings: [{ memberId: guilherme, servings: 2 }] });
    expect(w.eats(guilherme)).toEqual([300, 2, 2, 120]);
    await w.change({ recalculate: [guilherme] });
    expect(w.eats(guilherme)).toEqual([265, 1.75, 1.75, 105]);
    expect(w.meal().servings.some((s: any) => s.manual)).toBe(false);
    expect((await w.update({ itemAmounts: [{ memberId: guilherme, itemId: w.ids.queijo, quantity: 1 }] })).body).toMatchObject({ code: 'item-not-in-meal' });
  });

  it('[RF-ALI-CARDAPIO-021] C06 Adicionar e tirar um item', async () => {
    const w = await makePlates();
    await target(w, guilherme, 2400);
    await w.plan([w.pick('frango', 150)]);
    const alone = w.eats(guilherme);
    await w.change({ items: [w.pick('frango', 150), w.pick('arroz', 250)] });
    // Both together have the calories the lunch asks for, so there is less chicken than when it was alone.
    expect(w.eats(guilherme)[0]).toBeLessThan(alone[0]!);
    expect(w.meal().recipe.name).toBe('Peito de frango grelhado e arroz integral cozido');
    await w.change({ items: [w.pick('frango', 150)] });
    expect(w.eats(guilherme)).toEqual(alone);
    // What someone set by hand stays when another item comes in.
    await w.change({ itemAmounts: [{ memberId: guilherme, itemId: w.ids.frango, quantity: 100 }] });
    await w.change({ items: [w.pick('frango', 150), w.pick('arroz', 250)] });
    expect(w.eats(guilherme)[0]).toBe(100);
    await w.change({});
    expect(w.meal()).toBeUndefined();
  });

  it('[RN-ALI-CARDAPIO-009] trocar um item mantém as calorias dele, e os outros não mudam', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan([w.pick('arroz', 150), w.pick('ovo', 2)]);
    const [rice, eggs] = w.eats(guilherme);
    await w.change({ items: [w.pick('arroz', 150), w.pick('frango', 100)] });
    expect(w.eats(guilherme)).toEqual([rice, Math.round((eggs! * 75) / 1.6 / 5) * 5]);
    expect(w.eats(lia)).toEqual([150, 100]);
  });

  it('[RN-ALI-CARDAPIO-009] quem não comia o item trocado não come o que entra no lugar', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan([w.pick('arroz', 150), w.pick('ovo', 2)]);
    await w.change({ itemAmounts: [guilherme, lia].map((memberId) => ({ memberId, itemId: w.ids.ovo, quantity: 0 })) });
    const [rice] = w.eats(guilherme);
    await w.change({ items: [w.pick('arroz', 150), w.pick('frango', 100)] });
    expect([w.eats(guilherme), w.eats(lia)]).toEqual([[rice, 0], [150, 0]]);
    expect(w.eats(marina)[1]).toBeGreaterThan(0);
    // It is not by hand: "Voltar ao calculado" gives him his part of the plate.
    expect(w.meal().items[1].servings.some((s: any) => s.manual)).toBe(false);
    await w.change({ recalculate: [guilherme] });
    expect(w.eats(guilherme)[1]).toBeGreaterThan(0);
  });

  it('[RN-ALI-CARDAPIO-026] sem medida, a quantidade é na medida padrão do alimento, e não na que ele tem em outra refeição', async () => {
    const w = await makePlates();
    await w.plan([w.pick('feijao', 200, 'gram')]);
    const bare = { itemKind: 'food', itemId: w.ids.feijao, quantity: 1 };
    const at = (meal: string) => mealOf(w.h, SATURDAY, meal)!.items[0].recipe;
    await w.change({ meal: 'dinner', items: [bare] });
    expect(at('dinner').food).toMatchObject({ measureId: w.pick('feijao', 1).measureId, quantity: 1 });
    expect(at('dinner').perServing.kcal).toBeCloseTo(69.3, 1);
    // The preview of the change says the same, and so does the meal that already had it in grams.
    const { body } = await w.preview({ adjust: { meal: 'lunch', items: [bare] } });
    await w.change({ items: [bare] });
    expect(at('lunch').food).toMatchObject({ measureId: w.pick('feijao', 1).measureId, quantity: 1 });
    expect(body.adjusted.meal.items[0].members).toEqual(w.meal().items[0].servings);
    // Out of the catalog, there is only the measure of the copy.
    await w.h.ok(PEOPLE.guilherme, 'DeleteFood', { familyId: FAMILY, foodId: w.ids.feijao });
    await w.change({ items: [{ ...bare, quantity: 2 }] });
    expect(at('lunch').food).toMatchObject({ measureId: w.pick('feijao', 1).measureId, quantity: 2 });
  });

  it('[RN-ALI-CARDAPIO-026] a medida que o alimento ganhou depois de entrar no cardápio também serve', async () => {
    const w = await makePlates();
    await w.plan([w.pick('arroz', 150)]);
    await w.h.ok(PEOPLE.marina, 'AddFoodMeasure', { familyId: FAMILY, foodId: w.ids.arroz, measure: { kind: 'custom', name: 'escumadeira', baseAmount: 80 } });
    const { measureId } = (w.h.food(w.ids.arroz)!.measures as Array<{ measureId: string }>)[0]!;
    await w.change({ meal: 'dinner', items: [w.pick('arroz', 2, measureId)] });
    expect(mealOf(w.h, SATURDAY, 'dinner')!.items[0].recipe.perServing.kcal).toBeCloseTo(192, 5);
  });

  it('[RF-ALI-ALIMENTO-019] um alimento que só está num prato vai sozinho para outra refeição, na porção dele', async () => {
    const w = await makePlates();
    await w.plan(w.lunch);
    await w.change({ meal: 'dinner', recipeId: w.ids.ovo });
    expect(mealOf(w.h, SATURDAY, 'dinner')!.recipe).toMatchObject({ recipeId: w.ids.ovo, perServing: { kcal: 75 }, food: { measureId: w.pick('ovo', 1).measureId, quantity: 1 } });
    await w.change({ meal: 'dinner', recipeId: w.ids.arroz });
    expect(mealOf(w.h, SATURDAY, 'dinner')!.recipe).toMatchObject({ recipeId: w.ids.arroz, perServing: { kcal: 120 }, food: { measureId: 'gram', quantity: 100 } });
    // The copy of a plate leaves out the measures every food has; alone, the food has them again, for its diary entry.
    await w.change({ meal: 'dinner', recipeId: w.ids.ovo });
    expect(mealOf(w.h, SATURDAY, 'dinner')!.recipe.food.basis.measures.map((m: any) => m.measureId)).toEqual(expect.arrayContaining(['gram', 'ounce']));
  });

  it('[RF-ALI-CARDAPIO-021] C07 Aviso de restrição para quem come', async () => {
    const w = await makePlates();
    await w.h.ok(PEOPLE.marina, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: marina, restrictions: [], diet: 'vegetarian' });
    await w.h.ok(PEOPLE.guilherme, 'SetDietaryRestrictions', { familyId: FAMILY, memberId: guilherme, restrictions: ['lactose-intolerance'] });
    const items = [w.pick('arroz', 150), w.pick('frango', 100), w.pick('queijo', 30)];
    const { body } = await w.preview({ choices: [{ ...ON_SATURDAY, items }] });
    expect(body.meals[0].items.map((i: any) => i.warnings)).toEqual([[], ['diet:vegetarian'], ['allergen:milk']]);
    expect(body.meals[0].warnings.sort()).toEqual(['allergen:milk', 'diet:vegetarian']);
    expect((await w.plan(items)).status).toBe(200);
  });

  it('[RF-ALI-CARDAPIO-021] C08 Cobertura do dia com vários itens', async () => {
    const w = await makePlates();
    await target(w, guilherme, 2000);
    const recipes = await seedRecipes(w.h);
    const others = [['breakfast', 'Mingau de aveia'], ['afternoon_snack', 'Vitamina de morango'], ['dinner', 'Feijoada light']].map(([meal, name]) => ({ date: SATURDAY, meal, recipeId: recipes[name!] }));
    await w.plan(w.lunch, others);
    const menu = menuOf(w.h)!;
    const eaten = (menu.meals as MenuMeal[]).filter((m) => m.date === SATURDAY).reduce((sum, m) => sum + eatenInMeal(m, guilherme).kcal, 0);
    const { percent } = menu.coverage.find((c: any) => c.memberId === guilherme && c.date === SATURDAY);
    expect(percent.kcal).toBe(Math.round(eaten / 20));
    expect(percent.kcal).toBeGreaterThanOrEqual(90);
    expect(percent.kcal).toBeLessThanOrEqual(110);
    // The lunch has the part of a lunch, 700 kcal, not one part for each of its four items.
    expect(Math.abs(eatenInMeal(w.meal() as MenuMeal, guilherme).kcal - 700)).toBeLessThan(60);
  });

  it('[RF-ALI-CARDAPIO-021] C09 Registrar o planejado com vários itens', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    const TODAY = '2026-12-08';
    await generate(w.h, WEEK, { plan: { choices: [{ date: TODAY, meal: 'lunch', items: w.lunch }], missing: 'empty' } });
    const log = (body: object = {}) => w.h.send<{ entryIds: string[] }>(PEOPLE.guilherme, 'LogPlannedMeal', { familyId: FAMILY, memberId: guilherme, date: TODAY, meal: 'lunch', ...body });
    const entry = (id: string) => w.h.store.records.get(`${FAMILY}#entry#${guilherme}#${TODAY}#${id}`)!.data as any;
    const three = (await log({ items: [w.ids.arroz, w.ids.feijao, w.ids.ovo].map((itemId) => ({ itemId })) })).body.result.entryIds.map(entry);
    expect(three.map((e: any) => [e.name, e.quantity, e.meal, e.menuRef.meal])).toEqual([
      ['Arroz integral cozido', 265, 'lunch', 'lunch'],
      ['Feijão preto cozido', 1.75, 'lunch', 'lunch'],
      ['Ovo cozido', 1.75, 'lunch', 'lunch'],
    ]);
    // The entry can still go to any measure of the food.
    expect(three[0].basis.measures.map((m: any) => m.measureId)).toContain('ounce');
    // A client from before the items records all of them; one of them can change on the way.
    expect((await log()).body.result.entryIds).toHaveLength(4);
    const [less, swapped] = (await log({ items: [{ itemId: w.ids.arroz, quantity: 100 }, { itemId: w.ids.ovo, replacement: { kind: 'food', foodId: w.ids.queijo, measureId: 'gram', quantity: 30 } }] })).body.result.entryIds.map(entry);
    expect([less.quantity, swapped.name]).toEqual([100, 'Queijo minas']);
    expect((await log({ items: [{ itemId: w.ids.queijo }] })).body).toMatchObject({ code: 'item-not-in-meal' });
  });

  it('[RF-ALI-CARDAPIO-021] C10 Lista de compras com alimentos avulsos', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan(w.lunch);
    await w.h.ok(PEOPLE.guilherme, 'ApproveWeeklyMenu', { familyId: FAMILY, menuId: menuOf(w.h)!.menuId });
    const list = [...w.h.store.records.values()].find((r) => r.kind === 'shopping')!.data as any;
    const asked = Object.fromEntries(list.weeks[WEEK].asked.map((n: any) => [n.foodId, n.amount]));
    const everyone = (food: number) => w.meal().items[food].servings.reduce((sum: number, s: any) => sum + s.quantity, 0);
    expect(asked).toEqual({ [w.ids.arroz]: everyone(0), [w.ids.feijao]: everyone(1) * 90, [w.ids.ovo]: everyone(2) * 50, [w.ids.salada]: everyone(3) });
  });

  it('[RF-ALI-CARDAPIO-021] C11 Limite de itens', async () => {
    const w = await makePlates();
    await w.plan(w.lunch);
    const many = Array.from({ length: 11 }, (_, i) => ({ itemKind: 'food', itemId: `F${i}`, quantity: 1 }));
    expect((await w.update({ items: many })).status).toBe(400);
    const meal = { items: Array.from({ length: 10 }, () => ({})) } as unknown as MenuMeal;
    expect(() => assertWeekFits(Array.from({ length: 15 }, () => meal))).not.toThrow();
    expect(() => assertWeekFits([...Array.from({ length: 15 }, () => meal), { ...meal, items: undefined } as unknown as MenuMeal])).toThrow(expect.objectContaining({ code: 'week-full' }));
  });

  it('[RF-ALI-CARDAPIO-021] C12 Alimento sem refeição marcada', async () => {
    const w = await makePlates();
    await seedRecipes(w.h);
    expect((await w.plan([w.pick('ovo', 2)])).status).toBe(200);
    await generate(w.h, WEEK, { replaceExisting: true });
    expect((menuOf(w.h)!.meals as any[]).some((m) => m.recipe.food || m.items)).toBe(false);
    expect((await w.update({ items: [w.pick('ovo', 2)] })).status).toBe(200);
  });

  it('[RF-ALI-CARDAPIO-021] C13 Cardápio criado antes', async () => {
    const w = await makePlates();
    await target(w, guilherme, 2400);
    const recipes = await seedRecipes(w.h);
    const recipeId = recipes['Feijoada light']!;
    await generate(w.h, WEEK, { plan: { choices: [{ ...ON_SATURDAY, recipeId }], missing: 'empty' } });
    const before = w.meal();
    expect(before).not.toHaveProperty('items');
    await w.change({ servings: [{ memberId: lia, servings: 0.5 }] });
    await w.change({ items: [{ itemKind: 'recipe', itemId: recipeId, quantity: 1 }, w.pick('salada', 60)] });
    expect(w.meal().items.map((i: any) => i.recipe.name)).toEqual(['Feijoada light', 'Salada de folhas']);
    expect(w.eats(lia)).toEqual([0.5, 60]);
    // The app from before swaps the whole meal, with one dish.
    await w.change({ recipeId });
    expect(w.meal()).not.toHaveProperty('items');
  });

  /** The stored menu of the week, with `change` made to it: a week too full to write one meal at a time in a test. */
  const storedMenu = (w: Plates, change: (menu: any) => any) => {
    const key = `${FAMILY}#menu#${WEEK}`;
    const record = w.h.store.records.get(key)!;
    w.h.store.records.set(key, { ...record, data: change(structuredClone(record.data)) });
    return () => structuredClone(w.h.store.records.get(key)!);
  };

  it('[RF-ALI-CARDAPIO-021] C14 Semana com 150 itens: juntar mais um é recusado, e nada é salvo', async () => {
    const weekWith = async (total: number) => {
      const w = await makePlates();
      await w.plan(w.lunch, [{ date: '2026-12-13', meal: 'lunch', items: w.lunch }]);
      const read = storedMenu(w, (menu) => {
        const [saturday, other] = [menu.meals.find((m: any) => m.date === SATURDAY), menu.meals.find((m: any) => m.date !== SATURDAY)];
        const days = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-13'];
        const places = days.flatMap((date) => ['breakfast', 'lunch', 'dinner'].map((meal) => ({ date, meal })));
        const meals = [saturday];
        for (let left = total - saturday.items.length; left > 0; left -= 10) meals.push({ ...other, ...places[meals.length - 1], items: Array.from({ length: Math.min(10, left) }, (_, i) => other.items[i % 4]) });
        return { ...menu, meals };
      });
      return { w, read };
    };
    const full = await weekWith(150);
    const before = full.read();
    expect((before.data as any).meals.flatMap((m: any) => m.items)).toHaveLength(150);
    expect(await full.w.update({ items: [...full.w.lunch, full.w.pick('queijo', 30)] })).toMatchObject({ status: 422, body: { code: 'week-full' } });
    expect(full.read()).toEqual(before);
    // With room for one more, the same change is saved.
    const almost = await weekWith(149);
    await almost.w.change({ items: [...almost.w.lunch, almost.w.pick('queijo', 30)] });
    expect(almost.w.meal().items).toHaveLength(5);
  });

  it('[RF-ALI-CARDAPIO-021] C15 Cardápio grande demais: juntar um item que passa do tamanho é recusado, e nada é salvo', async () => {
    const weekOfSize = async (bytes: number) => {
      const w = await makePlates();
      await w.plan(w.lunch, [{ date: '2026-12-13', meal: 'lunch', items: [w.pick('frango', 100)] }]);
      // The dish of Sunday takes the space that many different dishes would.
      const read = storedMenu(w, (menu) => {
        const sunday = menu.dishes.find((d: any) => d.name === 'Peito de frango grelhado');
        sunday.name = sunday.name.padEnd(sunday.name.length + bytes - Buffer.byteLength(JSON.stringify(menu)), 'x');
        return menu;
      });
      return { w, read };
    };
    const full = await weekOfSize(379_990);
    const before = full.read();
    expect(Buffer.byteLength(JSON.stringify(before.data))).toBe(379_990);
    expect(await full.w.update({ items: [...full.w.lunch, full.w.pick('queijo', 30)] })).toMatchObject({ status: 422, body: { code: 'menu-too-large' } });
    expect(full.read()).toEqual(before);
    // With room for the item, the same change is saved.
    const almost = await weekOfSize(370_000);
    await almost.w.change({ items: [...almost.w.lunch, almost.w.pick('queijo', 30)] });
    expect(almost.w.meal().items).toHaveLength(5);
  });

  it('[RN-ALI-CARDAPIO-019] a receita com flexível fica em 1 porção e os outros itens seguem o prato', async () => {
    const w = await makeWorld(['Pão francês', 'Arroz branco cru']);
    await w.targets(guilherme, { proteinG: 160, carbsG: 330, fatG: 90 });
    const items = [{ itemKind: 'recipe', itemId: w.recipes[CURRY], quantity: 1 }, { itemKind: 'food', itemId: w.foods['Jantar pronto'], measureId: 'gram', quantity: 60 }];
    const choices = [{ ...ON_SATURDAY, items }, { date: SATURDAY, meal: 'breakfast', recipeId: w.recipes[PAO] }, { date: SATURDAY, meal: 'afternoon_snack', recipeId: w.recipes['Lanche'] }, { date: SATURDAY, meal: 'dinner', recipeId: w.recipes['Jantar'] }];
    await w.generate({ plan: { choices, missing: 'empty' } });
    const mine = mealOf(w.h, SATURDAY, 'lunch')!.items.map((i: any) => i.servings.find((s: any) => s.memberId === guilherme));
    expect(mine[0]).toMatchObject({ quantity: 1, ingredientAmounts: { [w.foods['Arroz branco cru']]: expect.any(Number) } });
    expect(mine[1].quantity).not.toBe(60);
    const percent = menuOf(w.h)!.coverage.find((c: any) => c.memberId === guilherme && c.date === SATURDAY).percent;
    for (const value of Object.values(percent) as number[]) expect(value).toSatisfy((v: number) => v >= 90 && v <= 110);
    // Swapping a food for the flexible recipe keeps its calories with the rice, and the amount by hand names the recipe.
    await w.change({ meal: 'lunch', ingredientAmounts: [{ memberId: guilherme, itemId: w.recipes[CURRY], foodId: w.foods['Arroz branco cru'], amount: 40 }] });
    expect(mealOf(w.h, SATURDAY, 'lunch')!.items[0].servings.find((s: any) => s.memberId === guilherme)).toMatchObject({ ingredientAmounts: { [w.foods['Arroz branco cru']]: 40 }, manualIngredients: [w.foods['Arroz branco cru']] });
  });

  it('[RF-ALI-CARDAPIO-021] C04 quem fica com 0 da receita não come nem compra o ingrediente que tinha mudado à mão', async () => {
    const w = await makeWorld(['Arroz branco cru']);
    await w.targets(guilherme, { proteinG: 160, carbsG: 330, fatG: 90 });
    const [curry, rice] = [w.recipes[CURRY]!, w.foods['Arroz branco cru']];
    const items = [{ itemKind: 'recipe', itemId: curry, quantity: 1 }, { itemKind: 'food', itemId: w.foods['Jantar pronto'], measureId: 'gram', quantity: 60 }];
    await w.generate({ plan: { choices: [{ ...ON_SATURDAY, items }], missing: 'empty' } });
    await w.change({ meal: 'lunch', ingredientAmounts: [{ memberId: guilherme, itemId: curry, foodId: rice, amount: 40 }] });
    const bought = () => needsOf(menuOf(w.h) as WeeklyMenu, WEEK).find((n) => n.foodId === rice)!.amount;
    const before = bought();
    await w.change({ meal: 'lunch', itemAmounts: [{ memberId: guilherme, itemId: curry, quantity: 0 }] });
    const lunch = mealOf(w.h, SATURDAY, 'lunch')!;
    expect(lunch.items[0].servings.find((s: any) => s.memberId === guilherme)).toEqual({ memberId: guilherme, quantity: 0, manual: true });
    expect(eatenInMeal({ ...lunch, items: [lunch.items[0]] } as unknown as MenuMeal, guilherme).kcal).toBe(0);
    expect(before - bought()).toBeCloseTo(40, 5);
    // Another flexible recipe in its place is not for him either.
    await w.change({ meal: 'lunch', items: [{ itemKind: 'recipe', itemId: w.recipes[PAO], quantity: 1 }, items[1]] });
    expect(mealOf(w.h, SATURDAY, 'lunch')!.items[0].servings.find((s: any) => s.memberId === guilherme)).toEqual({ memberId: guilherme, quantity: 0, manual: false });
  });

  it('[RN-ALI-CARDAPIO-012] repetir a refeição, o dia e a semana leva todos os itens', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan(w.lunch);
    const { menuId } = menuOf(w.h)!;
    await w.h.ok(PEOPLE.guilherme, 'DuplicateMeal', { familyId: FAMILY, menuId, from: ON_SATURDAY, to: [{ date: '2026-12-13', meal: 'dinner' }] });
    expect(mealOf(w.h, '2026-12-13', 'dinner')!.items).toEqual(w.meal().items);
    await w.h.ok(PEOPLE.guilherme, 'DuplicateWeeklyMenu', { familyId: FAMILY, sourceWeekStart: WEEK, targetWeekStart: '2026-12-14' });
    expect(mealOf(w.h, '2026-12-19', 'lunch', '2026-12-14')).toMatchObject({ recipe: { name: w.meal().recipe.name }, items: w.meal().items });
  });

  it('[RF-ALI-CARDAPIO-021] ADR-0096: o item que se repete na semana é gravado uma vez, e a semana grande demais é recusada', async () => {
    const w = await makePlates();
    const days = ['2026-12-10', '2026-12-11', '2026-12-13'];
    await w.plan(w.lunch, days.map((date) => ({ date, meal: 'lunch', items: w.lunch })));
    const stored = w.h.store.records.get(`${FAMILY}#menu#${WEEK}`)!.data as any;
    expect(stored.dishes).toHaveLength(4);
    expect(stored.meals.map((m: any) => m.items.map((i: any) => i.dish))).toEqual(Array(4).fill([0, 1, 2, 3]));
    expect(mealOf(w.h, days[2]!, 'lunch')!.items.map((i: any) => i.recipe.recipeId)).toEqual(w.lunch.map((i) => i.itemId));
    const menu = menuOf(w.h) as WeeklyMenu;
    const name = 'x'.repeat(100_000);
    const huge = { ...menu, meals: menu.meals.map((m, i) => ({ ...m, items: m.items!.map((item) => ({ ...item, recipe: { ...item.recipe, name: `${name}${i}` } })) })) };
    expect(() => packed(huge)).toThrow(expect.objectContaining({ code: 'menu-too-large', status: 422 }));
  });

  it('[RN-ALI-CARDAPIO-022] o item que saiu do catálogo volta para escolher, e os outros ficam', async () => {
    const w = await makePlates();
    await w.h.ok(PEOPLE.guilherme, 'DeleteFood', { familyId: FAMILY, foodId: w.ids.ovo });
    const choices = [{ ...ON_SATURDAY, items: w.lunch }];
    const { body } = await w.preview({ choices, complete: true });
    expect(body.unavailable).toEqual([{ ...ON_SATURDAY, itemIds: [w.ids.ovo] }]);
    expect(body.meals[0].items).toHaveLength(3);
    expect(body.completed[0].items).toHaveLength(3);
    expect((await w.plan(w.lunch)).status).toBe(404);
  });

  it('[RN-ALI-CARDAPIO-020] a prévia do ajuste é a refeição que o comando grava', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan(w.lunch);
    const items = [...w.lunch, w.pick('queijo', 30)];
    const { body } = await w.preview({ adjust: { meal: 'lunch', items } });
    await w.change({ items });
    expect(body.adjusted.meal.items.map((i: any) => i.members)).toEqual(w.meal().items.map((i: any) => i.servings));
    expect(body.adjusted.dayTotals.find((t: any) => t.memberId === guilherme).values.kcal).toBeCloseTo(eatenInMeal(w.meal() as MenuMeal, guilherme).kcal, 0);
  });

  it('[RN-ALI-CARDAPIO-009] a prévia conta com o que foi mudado à mão, e o comando grava o mesmo', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan(w.lunch);
    const change = { items: [...w.lunch, w.pick('queijo', 30)], itemAmounts: [{ memberId: guilherme, itemId: w.ids.arroz, quantity: 50 }] };
    const { body } = await w.preview({ adjust: { meal: 'lunch', ...change } });
    const shown = body.adjusted.meal.items.map((i: any) => i.members.find((m: any) => m.memberId === guilherme).quantity);
    const without = await w.preview({ adjust: { meal: 'lunch', items: change.items } });
    expect(shown[0]).toBe(50);
    // The others make up for the rice.
    expect(shown[1]).toBeGreaterThan(without.body.adjusted.meal.items[1].members.find((m: any) => m.memberId === guilherme).quantity);
    await w.change(change);
    expect(w.eats(guilherme)).toEqual(shown);
    expect((await w.preview({ adjust: { meal: 'lunch', itemAmounts: [{ memberId: guilherme, itemId: w.ids.frango, quantity: 50 }] } })).status).toBe(422);
  });

  it('[RN-ALI-CARDAPIO-026] o que é mudado depois da prévia vai com a porção do prato, e os outros itens ficam como estavam nela', async () => {
    const w = await makePlates();
    await target(w, guilherme, FOR_175);
    await w.plan(w.lunch);
    const items = [...w.lunch, w.pick('queijo', 30)];
    const { body } = await w.preview({ adjust: { meal: 'lunch', items } });
    const mine = (i: any) => i.members.find((m: any) => m.memberId === guilherme).quantity;
    const { servings } = body.adjusted.meal.servings.find((s: any) => s.memberId === guilherme);
    await w.change({ items, servings: [{ memberId: guilherme, servings }], itemAmounts: [{ memberId: guilherme, itemId: w.ids.arroz, quantity: 50 }] });
    expect(w.eats(guilherme)).toEqual([50, ...body.adjusted.meal.items.slice(1).map(mine)]);
  });

  it('[RN-ALI-CARDAPIO-026] o nome da refeição', () => {
    const names = ['Arroz integral', 'Feijão preto', 'Ovo cozido', 'Salada'];
    expect(plateName(names.slice(0, 1), 'pt-BR')).toBe('Arroz integral');
    expect(plateName(names.slice(0, 3), undefined)).toBe('Arroz integral, feijão preto e ovo cozido');
    expect(plateName(names, 'pt-BR')).toBe('Arroz integral, feijão preto e mais 2');
    expect(plateName(['Brown rice', 'Greek yogurt', 'BBQ', 'Egg'], 'en-US')).toBe('Brown rice, Greek yogurt and 2 more');
    expect(plateName(['a'.repeat(100), 'b'.repeat(100)], 'pt-BR')).toHaveLength(120);
  });
});

it('[RF-ALI-CARDAPIO-021] nenhuma semana sem itens muda de formato', async () => {
  const h = await makeHarness();
  await seedRecipes(h);
  await generate(h);
  expect((menuOf(h)!.meals as any[]).every((m) => !('items' in m))).toBe(true);
});
