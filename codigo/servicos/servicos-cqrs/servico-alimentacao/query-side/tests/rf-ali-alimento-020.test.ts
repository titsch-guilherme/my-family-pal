import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { genericWords } from '../../../../../ferramentas-de-carga/alimentos-de-marca/gerar.ts';
import { DynamoBaseCatalog } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { BaseSearchIndex, buildIndex, readArtifact } from '../src/adapters/outbound/search/base-index.ts';
import { BrandedIndex, buildBrandedIndex, type IndexedProduct } from '../src/adapters/outbound/search/branded-index.ts';
import { searchCatalog } from '../src/adapters/outbound/search/catalog-search.ts';
import { publishedBrandedIndex } from '../src/adapters/outbound/search/published-index.ts';
import type { BaseFoodView } from '../src/domain/food-view.ts';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

const CODE = '0078000000017';
const product = (over: Partial<BaseFoodView> = {}): BaseFoodView => ({
  foodId: 'off-00078000000017',
  name: 'Honey oat granola bar',
  brand: 'Green Field',
  barcode: CODE,
  state: 'solid',
  category: 'snacks',
  per100: { kcal: 450, proteinG: 7.5, carbsG: 67.5, fatG: 16.3 },
  nutrientsPer100: { sugars: 27.5 },
  measures: [{ measureId: 'off-porcao', kind: 'serving', baseAmount: 40 }],
  defaultMeasureId: 'off-porcao',
  allergens: [],
  notForDiets: [],
  verified: false,
  active: true,
  ...over,
});

const FOODS = readArtifact(readFileSync(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url)));
const generic = new BaseSearchIndex(buildIndex(FOODS).json);
const PRODUCTS: IndexedProduct[] = [
  { foodId: 'off-00000000000101', name: 'Granola, vanilla almond', brand: 'Sunny Mill', category: 'grains-and-cereals' },
  { foodId: 'off-00078000000017', name: 'Honey oat granola bar', brand: 'Green Field', category: 'snacks' },
  { foodId: 'off-00000000000202', name: 'Sparkling water', brand: 'Green Field', category: 'beverages' },
  { foodId: 'off-00000000000303', name: 'Whole milk', brand: 'Milk', category: 'dairy' },
  { foodId: 'off-00000000000404', name: 'Cheese bread', names: { 'pt-BR': 'Pão de queijo congelado' }, brand: "Lay's", category: 'bread-and-bakery' },
  { foodId: 'off-00000000000505', name: 'Whole milk', brand: 'O Organics', category: 'dairy' },
];
const FILE = buildBrandedIndex(PRODUCTS, genericWords(FOODS));
const branded = new BrandedIndex(FILE);
const none = new Set<string>();
const search = (needle: string, over: object = {}) => searchCatalog(generic, branded, { needle, exclude: none, offset: 0, limit: 25, ...over });

describe('RF-ALI-ALIMENTO-020 Usar um produto de marca do Open Food Facts', () => {
  it('[RF-ALI-ALIMENTO-020] C01 Fonte do produto no detalhe', async () => {
    const h = await makeHarness([], new MemoryBaseCatalog([product()]));
    const found = await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: CODE });
    expect(found.body).toEqual({ foodId: product().foodId, canCreate: false });
    const { body } = await h.get(PEOPLE.marina, 'GetFood', { foodId: String(found.body.foodId) });
    expect(body).toMatchObject({ source: 'base', dataSource: 'open-food-facts', name: 'Honey oat granola bar', brand: 'Green Field', barcode: CODE, verified: false, measures: [{ kind: 'serving', baseAmount: 40 }], per100: { kcal: 450 } });
  });

  it('[RF-ALI-ALIMENTO-020] C01 o item do USDA continua com a fonte dele, e o da família não tem fonte', async () => {
    const h = await makeHarness([familyFood()], new MemoryBaseCatalog([product({ foodId: 'usda-1' })]));
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: 'usda-1' })).body.dataSource).toBe('usda');
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: familyFood().foodId })).body).not.toHaveProperty('dataSource');
  });

  it('[RF-ALI-ALIMENTO-020] C02 A cópia da família mantém a fonte', async () => {
    const copy = familyFood({ name: 'Barrinha', brand: 'Green Field', barcode: CODE, fromBaseFoodId: product().foodId, version: 4 });
    const h = await makeHarness([copy], new MemoryBaseCatalog([product()]));
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: copy.foodId })).body).toMatchObject({ source: 'family', dataSource: 'open-food-facts', name: 'Barrinha' });
    // A reader may give the same code without the zero in front: it still opens the family's copy.
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: CODE.slice(1) })).body.foodId).toBe(copy.foodId);
  });

  it('[RF-ALI-ALIMENTO-020] C03 Alérgenos que a fonte não informa', async () => {
    const h = await makeHarness([], new MemoryBaseCatalog([product()]));
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: product().foodId })).body.allergens).toEqual([]);
  });

  it('[RF-ALI-ALIMENTO-020] C04 Alimento genérico antes do produto de marca', () => {
    const { ids, total } = search('granola', { limit: 200 });
    const firstBranded = ids.findIndex((id) => id.startsWith('off-'));
    expect(firstBranded).toBeGreaterThan(0);
    expect(ids.slice(0, firstBranded).every((id) => id.startsWith('usda-'))).toBe(true);
    expect(ids.slice(firstBranded)).toEqual(['off-00000000000101', 'off-00078000000017']);
    expect(total).toBe(ids.length);
    // The brand typed: its products open the list.
    expect(search('green field granola').ids[0]).toBe('off-00078000000017');
    expect(search('green field').ids.slice(0, 2)).toEqual(['off-00078000000017', 'off-00000000000202']);
  });

  it('[RF-ALI-ALIMENTO-020] C04 marca com nome de alimento não esconde o alimento', () => {
    expect(search('milk').ids[0]).toMatch(/^usda-/);
  });

  it('[RF-ALI-ALIMENTO-020] C04 marca com uma palavra que o português liga ("o", "de") também vem primeiro', () => {
    for (const locale of ['pt-BR', 'en-US'] as const) {
      expect(branded.search({ needle: 'o organics', exclude: none, locale }).ofTypedBrand, locale).toBe(1);
      expect(search('o organics milk', { locale }).ids[0], locale).toBe('off-00000000000505');
    }
    // The joining word alone is not the brand.
    expect(branded.search({ needle: 'organics', exclude: none, locale: 'pt-BR' }).ofTypedBrand).toBe(0);
  });

  it('[RF-ALI-ALIMENTO-020] C04 as páginas não repetem nem pulam itens entre os grupos', () => {
    const all = search('granola', { limit: 500 }).ids;
    const paged: string[] = [];
    for (let offset = 0; offset < all.length; offset += 7) paged.push(...search('granola', { offset, limit: 7 }).ids);
    expect(paged).toEqual(all);
    expect(new Set(all).size).toBe(all.length);
  });

  it('[RF-ALI-ALIMENTO-020] C04 tolera um erro de digitação em palavras com mais de 4 letras', () => {
    for (const typo of ['sparklin', 'sparkilng', 'sparklling', 'sparkkng', 'spatkling']) {
      expect(branded.search({ needle: typo, exclude: none }), typo).toMatchObject({ whole: 0, partial: typo === 'sparkkng' ? 0 : 1 });
    }
    expect(branded.search({ needle: 'watr', exclude: none }).partial).toBe(0);
  });

  it('[RF-ALI-ALIMENTO-020] C04 categoria, item já copiado, começo de palavra e lista sem texto', () => {
    expect(branded.search({ needle: 'green field', category: 'beverages', exclude: none }).ofTypedBrand).toBe(1);
    expect(branded.search({ needle: 'green field', category: 'eggs', exclude: none }).ofTypedBrand).toBe(0);
    expect(branded.search({ needle: 'granola', exclude: new Set(['off-00078000000017', 'usda-1']) }).whole).toBe(1);
    expect(branded.search({ needle: 'gran', exclude: none })).toMatchObject({ whole: 0, partial: 2 });
    expect(branded.search({ needle: 'lay s', exclude: none }).ofTypedBrand).toBe(1);
    expect(branded.search({ needle: 'lays', exclude: none }).ofTypedBrand).toBe(1);
    // Browsing without text shows the generic foods only.
    expect(search('').total).toBe(generic.search({ needle: '', exclude: none, offset: 0, limit: 1 }).total);
  });

  it('[RF-ALI-ALIMENTO-020] C05 Mesmo código nas duas fontes', async () => {
    const write = 'write';
    const brands = 'branded';
    const rows: Record<string, unknown> = {
      'write|CATALOG#base|GTIN#0078000000017': { foodId: 'usda-9' },
      'write|CATALOG#base|FOOD#usda-9': { data: product({ foodId: 'usda-9' }) },
      'branded|CATALOG#open-food-facts#17|FOOD#off-00078000000017': { data: product() },
      'branded|CATALOG#open-food-facts#24|FOOD#off-00078000000024': { data: product({ foodId: 'off-00078000000024' }) },
    };
    const client = {
      send: async (cmd: { input: { Key?: { PK: string; SK: string }; TableName?: string; RequestItems?: Record<string, { Keys: { PK: string; SK: string }[] }> } }) => {
        const { Key, TableName, RequestItems } = cmd.input;
        if (Key) return { Item: rows[`${TableName}|${Key.PK}|${Key.SK}`] };
        if (!RequestItems) return { Items: [] }; // no change made by the backoffice
        return { Responses: Object.fromEntries(Object.entries(RequestItems).map(([t, { Keys }]) => [t, Keys.flatMap((k) => rows[`${t}|${k.PK}|${k.SK}`] ?? [])])) };
      },
    };
    const index = { search: () => ({ ids: ['usda-9', 'off-00078000000024'], total: 2 }), update: () => undefined };
    const catalog = new DynamoBaseCatalog(client as never, write, index, { brandedTable: brands });
    expect((await catalog.byBarcode('0078000000017'))?.foodId).toBe('usda-9');
    // Only in Open Food Facts, with or without the zeros in front.
    expect((await catalog.byBarcode('0078000000024'))?.foodId).toBe('off-00078000000024');
    expect((await catalog.byBarcode('078000000024'))?.foodId).toBe('off-00078000000024');
    // One page with items of the two tables.
    expect((await catalog.search({ needle: 'x', exclude: none, offset: 0, limit: 2 })).items.map((i) => i.foodId)).toEqual(['usda-9', 'off-00078000000024']);
    // An environment without the branded table never reads it.
    expect(await new DynamoBaseCatalog(client as never, write, index).byBarcode('0078000000024')).toBeUndefined();
  });

  it('[RF-ALI-ALIMENTO-020] C06 Nome do produto em português', async () => {
    const items = [product(), product({ foodId: 'off-00000000000404', name: 'Cheese bread', names: { 'pt-BR': 'Pão de queijo congelado' } })];
    const h = await makeHarness([], new MemoryBaseCatalog(items));
    const name = async (foodId: string, locale: string) => (await h.get(PEOPLE.marina, 'GetFood', { foodId, locale })).body.name;
    expect(await name('off-00000000000404', 'pt-BR')).toBe('Pão de queijo congelado');
    expect(await name('off-00000000000404', 'en-US')).toBe('Cheese bread');
    expect(await name(product().foodId, 'pt-BR')).toBe('Honey oat granola bar');
    expect(branded.search({ needle: 'pao de queijo', exclude: none, locale: 'pt-BR' }).whole).toBe(1);
  });

  it('[RF-ALI-ALIMENTO-020] o índice vem do bucket, com o hash conferido; sem ele a busca segue só com os genéricos', async () => {
    const gz = gzipSync(FILE);
    const manifest = join(mkdtempSync(join(tmpdir(), 'mfp-')), 'manifesto.json');
    const write = (sha256: string) => writeFileSync(manifest, JSON.stringify({ arquivos: [{ nome: 'produtos-de-marca.index.bin.gz', chave: 'a/b', sha256 }] }));
    write(createHash('sha256').update(gz).digest('hex'));
    const read = vi.fn(async () => gz);
    const open = publishedBrandedIndex(read, { manifest });
    expect((await open())?.count).toBe(PRODUCTS.length);
    await open();
    expect(read).toHaveBeenCalledExactlyOnceWith('a/b');

    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    write('0'.repeat(64));
    let now = 0;
    const broken = publishedBrandedIndex(read, { manifest, now: () => now });
    expect(await broken()).toBeUndefined();
    expect(await broken()).toBeUndefined();
    expect(read).toHaveBeenCalledTimes(2); // it waits a minute before it tries again
    now = 60_000;
    await broken();
    expect(read).toHaveBeenCalledTimes(3);
    log.mockRestore();
    expect(searchCatalog(generic, undefined, { needle: 'granola', exclude: none, offset: 0, limit: 5 }).ids.every((id) => id.startsWith('usda-'))).toBe(true);
    expect(await publishedBrandedIndex(read, { manifest: '/nowhere' })()).toBeUndefined();
  });

  it('[RF-ALI-ALIMENTO-020] um índice de outro formato é recusado', () => {
    const other = Buffer.from(FILE);
    other.write('"format":9', other.indexOf('"format":1'));
    expect(() => new BrandedIndex(other)).toThrow(/rebuild it/);
  });
});
