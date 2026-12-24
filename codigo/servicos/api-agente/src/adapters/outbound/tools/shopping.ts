import { randomUUID } from 'node:crypto';
import { inOunces, unitsOf } from '../../../domain/units.ts';
import type { ToolContext, ToolOutcome } from '../../../ports/tools.ts';
import { card } from './confirmation-card.ts';
import { joined, numberLabel, portionLabel, textOf, type Reader } from './labels.ts';
import { invalid, isRefusal, outcomeOf, type Read, type Refusal } from './reads.ts';
import type { DescribeDirect, DirectCommand } from './results.ts';
import type { ServiceClient } from './service-client.ts';

interface Amount {
  readonly value: number;
  readonly unit: 'g' | 'mL';
  readonly measure?: { readonly quantity: number; readonly measureName: string };
}

type Item = { readonly itemId: string } & ({ readonly kind: 'written'; readonly text: string } | { readonly kind: 'menu'; readonly food: { readonly name: string }; readonly amount: Amount });

interface ShoppingList {
  /** `false` until someone of the family opens it for the first time. */
  readonly ready: boolean;
  readonly toBuy: readonly Item[];
  /** Last checked first. */
  readonly checked: readonly Item[];
}

/** Of the service: with more than this to buy, it refuses new items. */
const MAX_TO_BUY = 300;
/** The list just made takes a moment to reach the query. */
const PREPARED_WAITS_MS = [0, 300, 700, 1_500] as const;
/** What was bought stays for 30 days: only the last ones go to the model. */
const MAX_CHECKED = 50;

/** Next multiple of `step`; what rounding left over in the sum of the recipes does not count. */
const upTo = (value: number, step: number): number => Math.round(Math.ceil(value / step - 1e-6) * step * 100) / 100;

/** Easy to buy, and always enough, as on the screen: "2 fatias", "325 g", "1,4 kg", "11.4 oz". */
export const buyingLabel = ({ value, unit, measure }: Amount, reader: Reader): string => {
  const { locale, member } = reader;
  if (measure) return portionLabel(upTo(measure.quantity, 1), measure.measureName, reader);
  if (unitsOf(member.units, locale).food === 'us') {
    const ounces = unit === 'mL' ? 'fl oz' : 'oz';
    return `${numberLabel(upTo(inOunces(value, ounces), 0.1), locale)} ${ounces}`;
  }
  const rounded = upTo(value, 5);
  return rounded < 1000 ? `${numberLabel(rounded, locale)} ${unit}` : `${numberLabel(upTo(value / 1000, 0.01), locale)} ${unit === 'mL' ? 'L' : 'kg'}`;
};

const nameOf = (item: Item): string => (item.kind === 'written' ? item.text : item.food.name);

const forModel = ({ toBuy, checked }: ShoppingList, reader: Reader) => {
  const line = (item: Item) => ({ itemId: item.itemId, item: item.kind === 'written' ? item.text : `${item.food.name}, ${buyingLabel(item.amount, reader)}` });
  return { toBuy: toBuy.map(line), checked: checked.slice(0, MAX_CHECKED).map(line), ...(checked.length > MAX_CHECKED ? { olderChecked: checked.length - MAX_CHECKED } : {}) };
};

/** On the first use, the system makes the list from the approved menus, as opening the screen does. */
export const shoppingAnswer = async (services: ServiceClient, context: ToolContext, ask: () => Promise<ToolOutcome>): Promise<ToolOutcome> => {
  const { caller, member, conversationId } = context;
  let outcome = await ask();
  if (outcome.state === 'ok' && !(outcome.result as ShoppingList).ready) {
    const prepared = outcomeOf(await services.send(caller, 'nutrition', 'PrepareShoppingList', { body: { familyId: member.familyId }, conversationId, idempotencyKey: randomUUID() }));
    if (prepared.state !== 'ok') return prepared;
    for (const wait of PREPARED_WAITS_MS) {
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      outcome = await ask();
      if (outcome.state !== 'ok' || (outcome.result as ShoppingList).ready) break;
    }
  }
  if (outcome.state !== 'ok') return outcome;
  const list = outcome.result as ShoppingList;
  // Still not there: an empty list here would be a wrong answer.
  return list.ready ? { state: 'ok', result: forModel(list, context) } : { state: 'failed' };
};

const listOf = (read: Read): Promise<ShoppingList> => read<ShoppingList>('nutrition', 'GetShoppingList');

const NOT_ON_LIST = invalid('One of these items is not on the list anymore: look the list up again.');

const itemsIn = (items: readonly Item[], itemIds: readonly string[]): readonly Item[] | Refusal => {
  const found = itemIds.flatMap((itemId) => items.find((item) => item.itemId === itemId) ?? []);
  return found.length === itemIds.length ? found : NOT_ON_LIST;
};

const onList = (title: DirectCommand['title'], change: string, { locale }: ToolContext, heading: DirectCommand['title'] = 'shopping.title'): Pick<DirectCommand, 'title' | 'value' | 'result'> => ({
  title,
  value: change,
  result: { title: textOf(heading, locale), meta: change, link: { destination: 'nutrition.shopping' } },
});

export const addShoppingItems: DescribeDirect = async (args, context, read) => {
  const texts = args.texts as readonly string[];
  if ((await listOf(read)).toBuy.length + texts.length > MAX_TO_BUY) return invalid(`The list takes up to ${MAX_TO_BUY} items to buy: some have to be checked or removed first.`);
  return {
    ...onList('shopping.add', texts.join(', '), context),
    // The service takes out one at a time.
    ...(texts.length === 1 ? { undo: (made) => ({ service: 'nutrition', name: 'RemoveShoppingItem', body: { familyId: context.member.familyId, itemId: (made as { itemIds: [string] }).itemIds[0] } }) } : {}),
  };
};

export const setShoppingItemsChecked: DescribeDirect = async (args, context, read) => {
  const { itemIds, checked } = args as { readonly itemIds: readonly string[]; readonly checked: boolean };
  const list = await listOf(read);
  const items = itemsIn(checked ? list.toBuy : list.checked, itemIds);
  if (isRefusal(items)) return items;
  const part = checked ? 'shopping.checked' : 'shopping.toBuy';
  return {
    ...onList(part, items.map(nameOf).join(', '), context, part),
    ...(checked ? { undo: () => ({ service: 'nutrition', name: 'SetShoppingItemsChecked', body: { familyId: context.member.familyId, itemIds, checked: false } }) } : {}),
  };
};

export const updateShoppingItem: DescribeDirect = async (args, context, read) => {
  const { itemId, text, beforeItemId } = args as { readonly itemId: string; readonly text?: string; readonly beforeItemId?: string | null };
  if (text === undefined && beforeItemId === undefined) return invalid('Nothing to change was given.');
  const { toBuy } = await listOf(read);
  const items = itemsIn(toBuy, [itemId, ...(beforeItemId ? [beforeItemId] : [])]);
  if (isRefusal(items)) return items;
  const name = nameOf(items[0] as Item);
  const others = toBuy.filter((item) => item.itemId !== itemId);
  const from = toBuy.findIndex((item) => item.itemId === itemId);
  const to = beforeItemId === itemId ? from : beforeItemId ? others.findIndex((item) => item.itemId === beforeItemId) : others.length;
  const edited = text === undefined ? undefined : `${name} → ${text}`;
  const moved = beforeItemId === undefined ? undefined : `${textOf('shopping.move', context.locale, { name: text ?? name })}: ${from + 1} → ${to + 1}`;
  return onList('shopping.item', joined(edited, moved), context);
};

export const removeShoppingItem = card(async (read, { itemId }, { locale }) => {
  const { toBuy, checked } = await listOf(read);
  const items = itemsIn([...toBuy, ...checked], [String(itemId)]);
  if (isRefusal(items)) return items;
  return { title: 'nutrition.deleteNamed', params: { name: nameOf(items[0] as Item) }, details: [['data', textOf('shopping.title', locale)]], note: textOf('shopping.title', locale) };
});

export const clearCheckedShoppingItems = card(async (read, _args, { locale }) => {
  const { checked } = await listOf(read);
  if (checked.length === 0) return invalid('Nothing on the list is checked.');
  const count = checked.length === 1 ? textOf('shopping.checkedOne', locale) : textOf('shopping.checkedMany', locale, { count: String(checked.length) });
  return { title: 'shopping.clear', details: [['data', `${count}: ${checked.map(nameOf).join(', ')}`]], note: count };
});
