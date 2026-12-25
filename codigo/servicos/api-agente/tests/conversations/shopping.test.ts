import { describe, expect, it } from 'vitest';
import { IMPERIAL, INTERNATIONAL } from '../../src/domain/units.ts';
import { buyingLabel } from '../../src/adapters/outbound/tools/shopping.ts';
import { cardOf, conversationOf } from '../chat.ts';
import { streamErrors } from '../contract.ts';
import { ScriptedModel, call, say } from '../scripted-model.ts';
import { PEOPLE, makeWorld } from './world.ts';

const guilherme = PEOPLE.guilherme.userId;
const lia = PEOPLE.lia.userId;
type User = typeof guilherme | typeof lia;

type World = Awaited<ReturnType<typeof makeWorld>>;
interface Listed {
  readonly toBuy: ReadonlyArray<{ readonly itemId: string; readonly item: string }>;
  readonly checked: ReadonlyArray<{ readonly itemId: string; readonly item: string }>;
  readonly olderChecked?: number;
}

const look = async (world: World, userId: User = guilherme): Promise<Listed> => {
  world.wait(60_000);
  world.model.add(call('get_shopping_list', {}), say('É isso.'));
  await world.send('o que falta comprar?', userId);
  return (JSON.parse(world.lastAnswers()[0]?.content ?? '{}') as { data: Listed }).data;
};
const names = (items: Listed['toBuy']) => items.map(({ item }) => item);
const idOf = (list: Listed, name: string) => [...list.toBuy, ...list.checked].find(({ item }) => item.startsWith(name))?.itemId ?? 'none';

const change = async (world: World, tool: string, args: object, userId: User = guilherme) => {
  world.wait(60_000);
  world.model.add(call(tool, args), say('Pronto.'));
  const { events } = await world.send('pedido', userId);
  expect(events.flatMap(streamErrors)).toEqual([]);
  return { card: cardOf(events), conversationId: conversationOf(events) };
};
const toConfirm = async (world: World, tool: string, args: object) => {
  world.wait(60_000);
  world.model.add(call(tool, args));
  return cardOf((await world.send('pedido', guilherme)).events);
};
const refused = async (world: World, tool: string, args: object) => {
  world.wait(60_000);
  world.model.add(call(tool, args), say('Não deu.'));
  await world.send('pedido', guilherme);
  return world.lastAnswers()[0]?.content;
};
const withItems = async (...texts: readonly string[]) => {
  const world = await makeWorld(new ScriptedModel());
  await world.onScreen(PEOPLE.marina, 'nutrition', 'AddShoppingItems', { texts });
  return world;
};

describe('the shopping list, with the real services', () => {
  it('on the first use, the system makes it from the menu already approved, with amounts easy to buy', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { foodId } = await world.onScreen<{ foodId: string }>(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Arroz', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 100, proteinG: 7.5, carbsG: 12.5, fatG: 2.2 } });
    await world.onScreen(PEOPLE.marina, 'nutrition', 'CreateRecipe', { name: 'Risoto', servings: 1, meals: ['breakfast', 'lunch', 'afternoon_snack', 'dinner'], ingredients: [{ foodId, measureId: 'gram', quantity: 123 }] });
    const { menuId } = await world.onScreen<{ menuId: string }>(PEOPLE.marina, 'nutrition', 'GenerateWeeklyMenu', { weekStart: '2026-12-07' });
    await world.onScreen(PEOPLE.marina, 'nutrition', 'ApproveWeeklyMenu', { menuId });
    // As in a family that approved its menu before there was a list.
    world.nutritionCommands.store.records.delete([...world.nutritionCommands.store.records].find(([, { kind }]) => kind === 'shopping')?.[0] ?? '');
    await world.onScreen(PEOPLE.marina, 'nutrition', 'CreateFood', { name: 'Outro', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 1, proteinG: 0, carbsG: 0, fatG: 0 } });
    const list = await look(world);
    expect(names(list.toBuy)).toEqual([expect.stringMatching(/^Arroz, [\d,]+ kg$/)]);
    expect(list).not.toHaveProperty('ready');
    const prepared = () => world.reached.filter(({ query }) => query === 'PrepareShoppingList').length;
    const before = prepared();
    await look(world);
    expect(prepared()).toBe(before);
  });

  it('takes what the person says, for a dependent too, and one item can be undone', async () => {
    const world = await makeWorld(new ScriptedModel());
    const { card } = await change(world, 'add_shopping_items', { texts: ['Leite', 'Papel-toalha'] }, lia);
    expect(card).toMatchObject({ type: 'result_card', domain: 'nutrition', title: 'Lista de compras', meta: 'Leite, Papel-toalha', link: { destination: 'nutrition.shopping' } });
    // The service takes out one at a time.
    expect(card).not.toHaveProperty('undo');
    const one = await change(world, 'add_shopping_items', { texts: ['Pão'] }, lia);
    expect(one.card).toMatchObject({ undo: { state: 'available' } });
    expect(names((await look(world)).toBuy)).toEqual(['Leite', 'Papel-toalha', 'Pão']);
    expect(await world.undo(one.card.actionId, lia)).toBe('ok');
    expect(names((await look(world)).toBuy)).toEqual(['Leite', 'Papel-toalha']);
  });

  it('checks and brings back several at once, by the names on the list', async () => {
    const world = await withItems('Leite', 'Pão', 'Café');
    const list = await look(world);
    const itemIds = [idOf(list, 'Leite'), idOf(list, 'Café')];
    const { card } = await change(world, 'set_shopping_items_checked', { itemIds, checked: true });
    expect(card).toMatchObject({ title: 'Comprados', meta: 'Leite, Café', undo: { state: 'available' } });
    const after = await look(world);
    expect([names(after.toBuy), names(after.checked).toSorted()]).toEqual([['Pão'], ['Café', 'Leite']]);
    expect(await refused(world, 'set_shopping_items_checked', { itemIds, checked: true })).toContain('not on the list');
    const back = await change(world, 'set_shopping_items_checked', { itemIds: [idOf(list, 'Leite')], checked: false });
    expect(back.card).toMatchObject({ title: 'A comprar', meta: 'Leite' });
    expect(names((await look(world)).toBuy)).toEqual(['Pão', 'Leite']);
  });

  it('changes the text and the place of an item, saying both', async () => {
    const world = await withItems('Leite', 'Pão', 'Café');
    const list = await look(world);
    const itemId = idOf(list, 'Café');
    const { card } = await change(world, 'update_shopping_item', { itemId, text: 'Café 500 g', beforeItemId: idOf(list, 'Leite') });
    expect(card).toMatchObject({ title: 'Lista de compras', meta: 'Café → Café 500 g · Mover Café 500 g: 3 → 1' });
    expect(names((await look(world)).toBuy)).toEqual(['Café 500 g', 'Leite', 'Pão']);
    expect((await change(world, 'update_shopping_item', { itemId, beforeItemId: null })).card).toMatchObject({ meta: 'Mover Café 500 g: 1 → 3' });
    expect(await refused(world, 'update_shopping_item', { itemId })).toContain('Nothing to change');
    expect(await refused(world, 'update_shopping_item', { itemId: 'other', text: 'x' })).toContain('not on the list');
  });

  it('only removes an item, or clears what was bought, after the touch', async () => {
    const world = await withItems('Leite', 'Pão', 'Café');
    const list = await look(world);
    const remove = await toConfirm(world, 'remove_shopping_item', { itemId: idOf(list, 'Pão') });
    expect(remove).toMatchObject({ type: 'confirmation', level: 'simple', titleKey: 'nutrition.deleteNamed', titleParams: { name: 'Pão' }, details: [{ value: 'Lista de compras' }] });
    expect(names((await look(world)).toBuy)).toContain('Pão');
    expect(await refused(world, 'clear_checked_shopping_items', {})).toContain('Nothing on the list is checked');
    await world.onScreen(PEOPLE.marina, 'nutrition', 'SetShoppingItemsChecked', { itemIds: [idOf(list, 'Leite'), idOf(list, 'Café')], checked: true });
    const clear = await toConfirm(world, 'clear_checked_shopping_items', {});
    expect(clear).toMatchObject({ titleKey: 'shopping.clear', details: [{ value: '2 comprados: Café, Leite' }] });
    expect(await world.touch(clear.pendingActionId, 'confirm', guilherme)).toBe('confirmed');
    expect(await look(world)).toMatchObject({ checked: [] });
  });

  it('says why a full list takes nothing else, and never calls an unread list empty', async () => {
    const world = await makeWorld(new ScriptedModel());
    for (let batch = 0; batch < 15; batch += 1) await world.onScreen(PEOPLE.marina, 'nutrition', 'AddShoppingItems', { texts: Array.from({ length: 20 }, (_, index) => `Item ${batch * 20 + index}`) });
    expect(await refused(world, 'add_shopping_items', { texts: ['Mais um'] })).toContain('up to 300 items');
    const fresh = await makeWorld(new ScriptedModel());
    fresh.down.add('PrepareShoppingList');
    await refused(fresh, 'get_shopping_list', {});
    expect(fresh.lookups().map(({ query }) => query)).toContain('PrepareShoppingList');
    expect(JSON.stringify(fresh.model.requests)).not.toContain('toBuy');
  });
});

describe('an amount to buy', () => {
  it('is always rounded up, as on the screen', () => {
    expect(buyingLabel({ value: 321.4, unit: 'g' }, { member: {}, locale: 'pt-BR' })).toBe('325 g');
    expect(buyingLabel({ value: 996, unit: 'mL' }, { member: {}, locale: 'pt-BR' })).toBe('1 L');
    expect(buyingLabel({ value: 1391, unit: 'g' }, { member: {}, locale: 'pt-BR' })).toBe('1,4 kg');
    expect(buyingLabel({ value: 60, unit: 'g', measure: { quantity: 1.2, measureName: 'slice' } }, { member: {}, locale: 'pt-BR' })).toBe('2 fatias');
    expect(buyingLabel({ value: 2000, unit: 'mL' }, { member: { units: INTERNATIONAL }, locale: 'en-US' })).toBe('2 L');
  });

  it('comes in ounces for who chose them, rounded up too', () => {
    expect(buyingLabel({ value: 321.4, unit: 'g' }, { member: { units: IMPERIAL }, locale: 'pt-BR' })).toBe('11,4 oz');
    expect(buyingLabel({ value: 2000, unit: 'mL' }, { member: {}, locale: 'en-US' })).toBe('67.7 fl oz');
    // Two pounds are 32 oz, not 32.1.
    expect(buyingLabel({ value: 907.18, unit: 'g' }, { member: {}, locale: 'en-US' })).toBe('32 oz');
    expect(buyingLabel({ value: 60, unit: 'g', measure: { quantity: 1.2, measureName: 'slice' } }, { member: {}, locale: 'en-US' })).toBe('2 slices');
  });
});
