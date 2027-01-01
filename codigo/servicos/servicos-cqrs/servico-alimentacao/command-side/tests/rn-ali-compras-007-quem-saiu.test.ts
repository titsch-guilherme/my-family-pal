import { createFamilyErasure } from '@mfp/service-kit/data-erasure';
import { describe, expect, it } from 'vitest';
import { shoppingAfterErasure } from '../src/adapters/outbound/dynamodb/shopping-after-erasure.ts';
import { withoutMember } from '../src/application/member-erasure.ts';
import { menuWithoutMember, type WeeklyMenu } from '../src/domain/menu.ts';
import { followMenus, type ShoppingList } from '../src/domain/shopping.ts';
import { FAMILY, MEMBERS } from './helpers.ts';
import { CURRY_TWICE, WEEK, makeShopping } from './shopping-helpers.ts';

type Item = Record<string, any>;
const PK = `FAMILY#${FAMILY}`;

/** DynamoDB does not keep the order of the attributes of a map. */
const reordered = (value: any): any =>
  Array.isArray(value) ? value.map(reordered) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([k, v]) => [k, reordered(v)])) : value;

/** The two tables of the service, filled from the in-memory store of the scenarios; `onPut` runs before each write. */
const tablesOf = (s: Awaited<ReturnType<typeof makeShopping>>) => {
  const write = new Map<string, Item>();
  const read = new Map<string, Item>();
  for (const record of s.h.store.records.values()) {
    const SK = `${record.kind.toUpperCase()}#${record.id}`;
    write.set(SK, { PK, SK, entity: record.kind, ...record });
    if (record.kind === 'menu' || record.kind === 'shopping') read.set(SK, { PK, SK, entity: record.kind, id: record.id, version: record.version, data: record.data });
  }
  const hooks: { onPut?: ((table: string, item: Item) => void) | undefined } = {};
  const send = async (command: unknown): Promise<unknown> => {
    const { input } = command as { input: any };
    const values = input.ExpressionAttributeValues ?? {};
    const items = (table: string) => (table === 'write' ? write : read);
    if (input.KeyConditionExpression) {
      return { Items: [...items(input.TableName).values()].filter(({ SK }) => (values[':sk'] === undefined ? true : input.KeyConditionExpression.includes('begins_with') ? SK.startsWith(values[':sk']) : SK === values[':sk'])).map(reordered) };
    }
    if (input.RequestItems) {
      for (const [table, requests] of Object.entries<any[]>(input.RequestItems)) for (const { DeleteRequest } of requests) items(table).delete(DeleteRequest.Key.SK);
      return {};
    }
    hooks.onPut?.(input.TableName, input.Item);
    const before = items(input.TableName).get(input.Item.SK);
    const ok = input.ConditionExpression === 'version = :v' ? before?.['version'] === values[':v'] : !before || before['version'] < values[':v'];
    if (!ok) throw Object.assign(new Error('The conditional request failed'), { name: 'ConditionalCheckFailedException' });
    items(input.TableName).set(input.Item.SK, structuredClone(input.Item));
    return {};
  };
  const client = { send };
  const erase = createFamilyErasure(client, { tables: ['write', 'read'], directoryTable: 'read', withoutMember, afterMember: shoppingAfterErasure(client, 'write', 'read') });
  const leave = () => erase({ type: 'mfp.family.MemberLeft.v1', familyid: FAMILY, data: { memberId: MEMBERS.lia } });
  const asked = (table: Map<string, Item>) => (table.get('SHOPPING#list')!['data'] as ShoppingList).toBuy.map((i) => (i.kind === 'menu' ? [i.name, Object.values(i.weeks).reduce((a, b) => a + b, i.loose)] : [i.text]));
  return { write, read, hooks, leave, asked };
};

const filled = async () => {
  const s = await makeShopping();
  await s.approve(s.draft(CURRY_TWICE));
  return s;
};

describe('[RN-ALI-COMPRAS-007] the shopping list after somebody left the family (DIV-2741)', () => {
  it('asks only for the portions of who stayed, in both tables, and the written items stay', async () => {
    const s = await filled();
    await s.write('Leite');
    const t = tablesOf(s);
    const before = t.write.get('SHOPPING#list')!;
    expect(t.asked(t.write)).toContainEqual(['Peito de frango', 875]); // 2 x 3.5 portions of 125 g
    await t.leave();
    for (const table of [t.write, t.read]) {
      expect(t.asked(table)).toContainEqual(['Peito de frango', 625]); // 2 x 2.5
      expect(t.asked(table).at(-1)).toEqual(['Leite']);
      expect(table.get('SHOPPING#list')!['version']).toBe(before['version'] + 1);
    }
    expect(t.read.get('SHOPPING#list')!['data']).toEqual(t.write.get('SHOPPING#list')!['data']);
    const after = structuredClone([...t.write.values(), ...t.read.values()]);
    await t.leave();
    expect([...t.write.values(), ...t.read.values()]).toEqual(after);
  });

  it('what was bought stays bought, and the line goes when nothing is missing', async () => {
    const s = await filled();
    await s.check('Peito de frango');
    const t = tablesOf(s);
    await t.leave();
    const list = t.write.get('SHOPPING#list')!['data'] as ShoppingList;
    expect(list.checked).toEqual(s.record()!.checked);
    expect(t.asked(t.write).some(([name]) => name === 'Peito de frango')).toBe(false);
  });

  it('a list changed by somebody meanwhile is not overwritten, and the next try finishes', async () => {
    const t = tablesOf(await filled());
    t.hooks.onPut = (table, item) => {
      if (table !== 'write' || item['SK'] !== 'SHOPPING#list') return;
      t.hooks.onPut = undefined;
      const now = t.write.get('SHOPPING#list')!;
      t.write.set('SHOPPING#list', { ...now, version: now['version'] + 1 });
    };
    await expect(t.leave()).rejects.toThrow('conditional');
    await t.leave();
    expect(t.asked(t.write)).toContainEqual(['Peito de frango', 625]);
  });

  it('a try that stopped between the two tables is finished by the next one', async () => {
    const t = tablesOf(await filled());
    t.hooks.onPut = (table, item) => {
      if (table === 'read' && item['SK'] === 'SHOPPING#list') throw new Error('table down');
    };
    await expect(t.leave()).rejects.toThrow('table down');
    t.hooks.onPut = undefined;
    await t.leave();
    expect(t.read.get('SHOPPING#list')!['data']).toEqual(t.write.get('SHOPPING#list')!['data']);
  });

  it('a week back to draft, one the list never had and a menu without ingredients change nothing', async () => {
    const s = await filled();
    const list = s.record()!;
    const menu = menuWithoutMember(s.h.store.records.get(`${FAMILY}#menu#${WEEK}`)!.data as WeeklyMenu, MEMBERS.lia);
    const old = { ...menu, meals: menu.meals.map((m) => ({ ...m, recipe: { ...m.recipe, ingredientsPerServing: undefined } })) } as unknown as WeeklyMenu;
    for (const menus of [[{ ...menu, status: 'draft' as const }], [{ ...menu, weekStart: '2027-01-04' }], [old], []]) expect(followMenus(list, menus)).toEqual(list);
    expect(followMenus(list, [menu])).not.toEqual(list);
  });

  it('a family without a list keeps without one', async () => {
    const s = await makeShopping();
    const t = tablesOf(s);
    await t.leave();
    expect(t.write.has('SHOPPING#list') || t.read.has('SHOPPING#list')).toBe(false);
  });
});
