// RF-BKO-CATBASE-008 C01: o histórico do item, e as buscas que seguem as alterações do backoffice (RN-BKO-CATBASE-004, -005).
import { describe, expect, it } from 'vitest';
import { DynamoManagedBaseCatalog } from '../src/adapters/outbound/dynamodb/dynamo-managed-base-catalog.ts';
import { DynamoBaseCatalog } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { BaseSearchIndex, buildIndex } from '../src/adapters/outbound/search/base-index.ts';
import type { HistoryEntry } from '../src/domain/base-catalog.ts';
import type { BaseFoodView } from '../src/domain/food-view.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { LOADED, NOW, makeManagement, managedFood } from './management-helpers.ts';

const entry = (version: number, more: Partial<HistoryEntry> = {}): HistoryEntry => ({
  version, at: NOW.toISOString(), operatorName: 'Caio', channel: 'web', batchId: null, reason: 'Rótulo novo', changes: [{ field: 'values.fatG', before: 2.9, after: 3 }], ...more,
});

describe('RF-BKO-CATBASE-008 C01: histórico do item', () => {
  it('mostra cada alteração com operador, data, canal, lote, campos e motivo, da mais nova para a carga', async () => {
    const food = managedFood({ foodId: 'yogurt', version: 3 });
    const api = makeManagement([food], { yogurt: [entry(2), entry(3, { channel: 'mcp', batchId: 'L-0001', operatorName: 'Rafa' })] });
    const { body } = await api.query('AdminGetBaseFood', { baseFoodId: 'yogurt' });
    const { operatorName: _name, ...second } = entry(2);
    expect(body.history).toEqual([
      { ...second, version: 3, by: 'Rafa', channel: 'mcp', batchId: 'L-0001' },
      { ...second, by: 'Caio' },
      { version: 1, at: LOADED, by: 'system', channel: 'system', batchId: null, reason: null, changes: [] },
    ]);
    expect(api.trail.at(-1)?.target).toEqual({ type: 'baseFood', id: 'yogurt', label: food.name });
  });

  it('mostra os valores com o arredondamento da correção: devolvidos como vieram, não são mudança', async () => {
    const api = makeManagement([managedFood({ foodId: 'yogurt', per100: { kcal: 61.25, proteinG: 1.005, carbsG: 4.35, fatG: 2.15 } })]);
    const { body } = await api.query('AdminGetBaseFood', { baseFoodId: 'yogurt' });
    expect(body.item.values).toEqual({ kcal: 61.3, proteinG: 1, carbsG: 4.4, fatG: 2.2 });
  });

  it('dá no máximo 100 alterações por vez, e o cursor segue até a carga sem repetir nem pular', async () => {
    const changes = Array.from({ length: 200 }, (_, index) => entry(index + 2));
    const api = makeManagement([managedFood({ foodId: 'yogurt', version: 201 }), managedFood({ foodId: 'juice' })], { yogurt: changes });
    const versions: number[][] = [];
    let cursor: string | null = null;
    do {
      const { body } = await api.query('AdminGetBaseFood', { baseFoodId: 'yogurt', ...(cursor ? { cursor } : {}) });
      versions.push(body.history.map((h: { version: number }) => h.version));
      cursor = body.nextCursor;
      if (cursor) expect((await api.query('AdminGetBaseFood', { baseFoodId: 'juice', cursor })).status).toBe(400);
    } while (cursor);
    expect(versions.map((page) => page.length)).toEqual([100, 100, 1]);
    expect(versions.flat()).toEqual(Array.from({ length: 201 }, (_, index) => 201 - index));
  });

  it('lê no DynamoDB só as versões anteriores ao cursor', async () => {
    const asked: Record<string, unknown>[] = [];
    const client = { send: async ({ input }: { input: Record<string, unknown> }) => (asked.push(input), { Items: [] }) };
    const catalog = new DynamoManagedBaseCatalog(client as never, 'write');
    await catalog.history('yogurt', { limit: 101 });
    await catalog.history('yogurt', { limit: 101, before: 102 });
    expect(asked.map(({ ExpressionAttributeValues: values }) => values)).toEqual([
      { ':pk': 'CATALOG#base-history', ':oldest': 'yogurt#00000000', ':newest': 'yogurt#99999999' },
      { ':pk': 'CATALOG#base-history', ':oldest': 'yogurt#00000000', ':newest': 'yogurt#00000101' },
    ]);
  });

  it('um item criado pelo backoffice não mostra a carga', async () => {
    const api = makeManagement([managedFood({ foodId: 'new', loadedAt: undefined })], { new: [entry(1, { changes: [] })] });
    expect((await api.query('AdminGetBaseFood', { baseFoodId: 'new' })).body.history.map((h: { channel: string }) => h.channel)).toEqual(['web']);
  });
});

/** The write table as the two searches read it. */
const makeTable = (foods: ReadonlyArray<BaseFoodView>) => {
  const TABLE = 'write';
  const rows = new Map<string, object>(foods.map((data) => [`CATALOG#base|FOOD#${data.foodId}`, { data, loadVersion: 'v1' }]));
  rows.set('CATALOG#base|META#load', { version: 'v1', appliedAt: LOADED });
  const asked: string[] = [];
  let down = false;
  const client = {
    async send({ constructor, input }: { constructor: { name: string }; input: Record<string, any> }) {
      asked.push(`${constructor.name} ${input.ExpressionAttributeValues?.[':pk'] ?? ''}`.trim());
      if (constructor.name === 'GetCommand') return { Item: rows.get(`${input.Key.PK}|${input.Key.SK}`) };
      if (constructor.name === 'BatchGetCommand') {
        if (down) throw new Error('down');
        return { Responses: { [TABLE]: input.RequestItems[TABLE].Keys.flatMap(({ PK, SK }: { PK: string; SK: string }) => rows.get(`${PK}|${SK}`) ?? []) } };
      }
      const { ':pk': pk, ':from': from = '' } = input.ExpressionAttributeValues;
      return {
        Items: [...rows].filter(([key]) => key.startsWith(`${pk}|`) && (pk !== 'CATALOG#base' || key.includes('|FOOD#')) && key.split('|')[1]! >= from).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, row]) => ({ SK: key.split('|')[1], ...row })),
      };
    },
  };
  /** What the command side writes. */
  const change = (foodId: string, changes: Partial<BaseFoodView>, at: string) => {
    const key = `CATALOG#base|FOOD#${foodId}`;
    const row = rows.get(key) as { data: BaseFoodView; version?: number };
    rows.set(key, { ...row, data: { ...row.data, ...changes }, version: (row.version ?? 1) + 1, updatedAt: at });
    rows.set(`CATALOG#base-changes|${at}#${foodId}`, { foodId });
  };
  return { client: client as never, table: TABLE, change, asked, rows, fail: (value: boolean) => { down = value; } };
};

const [YOGURT, JUICE] = seedBaseFoods() as [BaseFoodView, BaseFoodView];
const search = (needle: string) => ({ needle, exclude: new Set<string>(), offset: 0, limit: 25 });

describe('as buscas seguem o que o backoffice muda', () => {
  const start = () => {
    const table = makeTable(seedBaseFoods());
    return { ...table, families: () => new DynamoBaseCatalog(table.client, table.table, new BaseSearchIndex(buildIndex(seedBaseFoods()).json)) };
  };
  const namesOf = async (catalog: DynamoBaseCatalog, needle: string) => (await catalog.search(search(needle))).items.map((i) => i.name);

  it('das famílias: o item desativado some, o renomeado é achado pelo nome novo e entra na ordem dele', async () => {
    const { change, families } = start();
    change(JUICE.foodId, { active: false }, '2026-12-24T11:00:00.000Z');
    change(YOGURT.foodId, { name: 'Coalhada', verified: false }, '2026-12-24T11:00:01.000Z');
    const catalog = families();
    expect(await namesOf(catalog, 'suco')).toEqual([]);
    expect(await namesOf(catalog, 'iogurte')).not.toContain(YOGURT.name);
    expect(await namesOf(catalog, 'coalhada')).toEqual(['Coalhada']);
    const all = await catalog.search(search(''));
    expect(all.total).toBe(seedBaseFoods().filter((f) => f.active).length - 1);
    expect(all.items.map((i) => i.name)).toEqual(all.items.map((i) => i.name).sort((a, b) => a.localeCompare(b, 'pt-BR')));
  });

  it('das famílias: em pt-BR, o item corrigido segue achado pela tradução, e o renomeado pelo nome novo', async () => {
    const { change, families } = start();
    change(YOGURT.foodId, { name: 'Yogurt, plain', names: { 'pt-BR': 'Coalhada, natural' } }, '2026-12-24T11:00:00.000Z');
    change(JUICE.foodId, { name: 'Néctar de laranja', names: undefined }, '2026-12-24T11:00:01.000Z');
    const catalog = families();
    const inPortuguese = async (needle: string) => (await catalog.search({ ...search(needle), locale: 'pt-BR' })).items.map((i) => i.foodId);
    expect(await inPortuguese('coalhada')).toEqual([YOGURT.foodId]);
    expect(await inPortuguese('nectar')).toEqual([JUICE.foodId]);
  });

  it('das famílias: o reativado volta, e uma leitura que falhou é refeita na busca seguinte', async () => {
    const { change, families, fail } = start();
    change(JUICE.foodId, { active: false }, '2026-12-24T11:00:00.000Z');
    change(JUICE.foodId, { active: true }, '2026-12-24T11:00:05.000Z');
    const catalog = families();
    fail(true);
    await expect(catalog.search(search('suco'))).rejects.toThrow('down');
    fail(false);
    expect(await namesOf(catalog, 'suco')).toEqual([JUICE.name]);
  });

  it('dos operadores: a correção aparece na busca seguinte, sem ler o catálogo de novo, também se chegou fora de ordem', async () => {
    const { client, table, change, asked, rows } = start();
    const catalog = new DynamoManagedBaseCatalog(client, table);
    const get = async (foodId: string) => (await catalog.list()).find((f) => f.foodId === foodId);
    expect(await get(YOGURT.foodId)).toMatchObject({ version: 1, updatedAt: LOADED, loadedAt: LOADED, active: true });
    change(YOGURT.foodId, { active: false }, '2026-12-24T11:00:30.000Z');
    expect(await get(YOGURT.foodId)).toMatchObject({ version: 2, updatedAt: '2026-12-24T11:00:30.000Z', active: false });
    change(JUICE.foodId, { name: 'Suco' }, '2026-12-24T11:00:10.000Z');
    expect((await get(JUICE.foodId))?.name).toBe('Suco');
    expect(asked.filter((a) => a === 'QueryCommand CATALOG#base')).toHaveLength(1);
    rows.set('CATALOG#base|META#load', { version: 'v2', appliedAt: NOW.toISOString() });
    await catalog.list();
    expect(asked.filter((a) => a === 'QueryCommand CATALOG#base')).toHaveLength(2);
  });
});
