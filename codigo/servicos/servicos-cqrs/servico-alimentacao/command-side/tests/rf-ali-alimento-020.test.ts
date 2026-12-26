import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { bySearchOrder, newest } from '../../../../../ferramentas-de-carga/alimentos-de-marca/gerar.ts';
import { reduce } from '../../../../../ferramentas-de-carga/alimentos-de-marca/extrair.ts';
import { allergensOf, categoryOf, foodIdOf, type Mapped, mapProduct, type OffProduct, validGtin } from '../../../../../ferramentas-de-carga/alimentos-de-marca/mapeamento.ts';
import { CatalogWithBrands, DynamoBrandedCatalogLoadStore } from '../src/adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { applyBrandedCatalog } from '../src/application/apply-branded-catalog.ts';
import { shardOf } from '../src/domain/branded-food.ts';
import type { BaseFood } from '../src/domain/food.ts';
import { ALLERGENS, CATEGORIES, DIETS, OPTIONAL_NUTRIENTS } from '../src/domain/reference-data.ts';
import { brandedArtifact, brandedItems } from '../src/main/branded-catalog-load.ts';
import type { BrandedCatalogLoadStore, BrandedItem, HashedItem } from '../src/ports/branded-catalog-load.ts';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

const declared = (value: number, unit = 'g', source = 'packaging') => ({ value, unit, source });
const bar: OffProduct = {
  code: '0078000000016',
  lang: 'en',
  product_name: 'Honey oat granola bar',
  brands: 'Green Field, Other Name',
  categories_tags: ['en:snacks', 'en:cereal-bars'],
  serving_quantity: '40',
  serving_quantity_unit: 'g',
  last_modified_t: 1_790_000_000,
  unique_scans_n: 12,
  product_type: 'food',
  nutrition: {
    preparation: 'as_sold',
    per: '100g',
    nutrients: { 'energy-kcal': declared(450, 'kcal'), proteins: declared(7.5), carbohydrates: declared(67.5), fat: declared(16.25), sodium: declared(0.35), fiber: declared(5, 'g', 'estimate') },
  },
};
const withNutrients = (over: Record<string, ReturnType<typeof declared>>): OffProduct => ({ ...bar, nutrition: { ...bar.nutrition!, nutrients: { ...bar.nutrition!.nutrients, ...over } } });
const mapped = (p: OffProduct): Mapped => {
  const m = mapProduct(p);
  if (typeof m === 'string') throw new Error(m);
  return m;
};

/** The branded table in memory. */
class MemoryBrandedStore implements BrandedCatalogLoadStore {
  readonly versions = new Map<string, string>();
  readonly items = new Map<string, { data: Record<string, unknown>; origin: string; itemHash: string }>();
  writes = 0;
  failOn: string | undefined;
  async appliedVersion(shard: string) { return this.versions.get(shard); }
  async listStored(shard: string) {
    return [...this.items].filter(([id]) => shardOf(id) === shard).map(([itemId, i]) => ({ itemId, itemHash: i.itemHash, origin: i.origin, active: i.data['active'] !== false }));
  }
  #write({ item, itemHash }: HashedItem) {
    if (item.foodId === this.failOn) throw new Error('interrupted');
    this.items.set(item.foodId, { data: { ...item }, origin: 'carga', itemHash });
    this.writes++;
  }
  async create(items: ReadonlyArray<HashedItem>) { for (const i of items) this.#write(i); }
  async replace(item: HashedItem) {
    if (this.items.get(item.item.foodId)?.origin === 'backoffice') return 'backoffice' as const;
    this.#write(item);
    return 'written' as const;
  }
  async deactivate(foodId: string) { this.items.get(foodId)!.data['active'] = false; }
  async setAppliedVersion(shard: string, version: string) { this.versions.set(shard, version); }
}
async function* list(...items: BrandedItem[]) { yield* items; }
const at = (shard: string, n: number, name = 'x'): BrandedItem => ({ foodId: `off-0000000000${n}${shard}`, name, active: true });

describe('RF-ALI-ALIMENTO-020 Usar um produto de marca do Open Food Facts', () => {
  it('[RF-ALI-ALIMENTO-020] C01 o produto entra com nome, marca, código, porção do rótulo e valores declarados', () => {
    const { item, scans } = mapped(bar);
    expect(item).toEqual({
      foodId: 'off-00078000000016',
      origin: 'carga',
      source: 'open-food-facts',
      name: 'Honey oat granola bar',
      brand: 'Green Field',
      barcode: '0078000000016',
      state: 'solid',
      category: 'snacks',
      per100: { kcal: 450, proteinG: 7.5, carbsG: 67.5, fatG: 16.25 },
      nutrientsPer100: { sodium: 350 }, // the estimated fiber is not a declared value
      measures: [{ measureId: 'off-porcao', kind: 'serving', baseAmount: 40 }],
      defaultMeasureId: 'off-porcao',
      allergens: [],
      notForDiets: [],
      verified: false,
      active: true,
    });
    expect(scans).toBe(12);
    // The older shape of the export, in grams and kJ.
    const old = mapped({ code: bar.code!, product_name: 'Bar', nutriments: { 'energy-kj': 1883, proteins: '7.5', carbohydrates: 67.5, fat: 16.25, cholesterol: 0.005 } });
    expect(old.item.per100.kcal).toBe(450);
    expect(old.item.nutrientsPer100).toEqual({ cholesterol: 5 });
    expect(mapped({ ...bar, serving_quantity: 240, serving_quantity_unit: 'ml' }).item.state).toBe('liquid');
  });

  it('[RF-ALI-ALIMENTO-020] C02 A cópia da família mantém a fonte', async () => {
    const h = await makeHarness([mapped(bar).item as unknown as BaseFood]);
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'AddFoodToFamilyCatalog', { familyId: FAMILY, baseFoodId: 'off-00078000000016', locale: 'pt-BR' });
    await h.ok(PEOPLE.marina, 'UpdateFood', { familyId: FAMILY, foodId, name: 'Barrinha de mel' });
    // QRY-GetFood reads the source from the base id, which an edit never changes.
    expect(h.food(foodId)).toMatchObject({ name: 'Barrinha de mel', fromBaseFoodId: 'off-00078000000016', barcode: '0078000000016' });
  });

  it('[RF-ALI-ALIMENTO-020] C03 alérgenos declarados e os de "pode conter"; sem declaração, nenhum', () => {
    expect(mapped({ ...bar, allergens_tags: ['en:gluten', 'en:celery'], traces_tags: ['en:nuts', 'en:peanuts'] }).item.allergens).toEqual(['gluten-cereals', 'peanut', 'tree-nuts', 'wheat']);
    expect(mapped(bar).item.allergens).toEqual([]);
    // What may only have traces of milk is still fit for a vegan; what has milk is not.
    expect(mapped({ ...bar, traces_tags: ['en:milk'] }).item.notForDiets).toEqual([]);
    expect(mapped({ ...bar, allergens_tags: ['en:milk'] }).item.notForDiets).toEqual(['vegan']);
    expect(mapped({ ...bar, ingredients_analysis_tags: ['en:non-vegetarian'] }).item.notForDiets).toEqual(['pescatarian', 'vegan', 'vegetarian']);
    expect(mapped({ ...bar, allergens_tags: ['en:fish'], ingredients_analysis_tags: ['en:non-vegetarian'] }).item.notForDiets).toEqual(['vegan', 'vegetarian']);
  });

  it('[RF-ALI-ALIMENTO-020] C06 o nome em português só vem da fonte', () => {
    expect(mapped({ ...bar, product_name_pt: 'Barra de granola com mel' }).item).toMatchObject({ name: 'Honey oat granola bar', names: { 'pt-BR': 'Barra de granola com mel' } });
    expect(mapped(bar).item).not.toHaveProperty('names');
    expect(mapped({ ...bar, product_name: '  Ben &amp; Jerry&#39;s\n ice  cream ' }).item.name).toBe("Ben & Jerry's ice cream");
    expect(mapped({ ...bar, product_name: 'a'.repeat(200) }).item.name).toHaveLength(120);
  });

  it('[RF-ALI-ALIMENTO-020] C07 Produto com dados ruins fica fora', () => {
    expect(mapProduct({ ...bar, product_name: ' ' })).toBe('sem nome');
    expect(mapProduct({ ...bar, code: '0078000000017' })).toBe('código inválido');
    expect(mapProduct({ ...bar, code: '123' })).toBe('código inválido');
    expect(mapProduct({ ...bar, code: '0212345000007' })).toBe('código interno de loja');
    expect(mapProduct({ ...bar, product_type: 'petfood' })).toBe('não é alimento');
    expect(mapProduct(withNutrients({ fat: declared(16.25, 'g', 'estimate') }))).toBe('sem calorias, proteína, carboidrato ou gordura');
    expect(mapProduct(withNutrients({ 'energy-kcal': declared(0, 'kcal') }))).toBe('sem calorias, proteína, carboidrato ou gordura');
    expect(mapProduct(withNutrients({ 'energy-kcal': declared(901, 'kcal') }))).toBe('valores impossíveis');
    expect(mapProduct(withNutrients({ fat: declared(40) }))).toBe('valores impossíveis');
    expect(mapProduct({ ...bar, nutrition: { ...bar.nutrition!, preparation: 'prepared' } })).toBe('valores só do produto preparado');
    expect(validGtin('012345678905')).toBe(true);
    expect(foodIdOf('012345678905')).toBe(foodIdOf('0012345678905'));
  });

  it('[RF-ALI-ALIMENTO-020] C07 de um código repetido fica o produto mais recente', () => {
    const older = mapped({ ...bar, product_name: 'Older', last_modified_t: 1 });
    expect(newest(older, mapped(bar)).item.name).toBe('Honey oat granola bar');
    expect(newest(mapped(bar), older).item.name).toBe('Honey oat granola bar');
    expect(bySearchOrder(mapped(bar), older)).toBeLessThan(0);
  });

  it('[RF-ALI-ALIMENTO-020] o extrato guarda só os vendidos nos EUA e a origem de cada valor', () => {
    const raw = { code: '1', countries_tags: ['en:united-states'], product_name: 'Bar', images: {}, nutrition: { aggregated_set: { preparation: 'as_sold', per: '100g', nutrients: { fat: { value: 1, unit: 'g', source: 'estimate', source_index: 1 }, iron: { value: 2 } } } } };
    expect(reduce(raw)).toEqual({ code: '1', product_name: 'Bar', nutrition: { preparation: 'as_sold', per: '100g', nutrients: { fat: { value: 1, unit: 'g', source: 'estimate' } } } });
    expect(reduce({ ...raw, countries_tags: ['en:france'] })).toBeNull();
  });

  it('[RF-ALI-ALIMENTO-020] alérgenos, categorias, dietas e nutrientes existem nos catálogos', () => {
    const tags = ['milk', 'eggs', 'fish', 'crustaceans', 'nuts', 'peanuts', 'soybeans', 'sesame-seeds', 'gluten', 'molluscs'].map((t) => `en:${t}`);
    expect(new Set(allergensOf(tags))).toEqual(new Set(ALLERGENS));
    for (const tag of ['meals', 'tofu', 'sweets', 'snacks', 'sauces', 'nuts', 'fats', 'beverages', 'dairies', 'eggs', 'seafood', 'poultry', 'pork', 'beef', 'pastas', 'breads', 'cereals', 'legumes', 'vegetables', 'fruits', 'nothing']) {
      expect(CATEGORIES).toContain(categoryOf([`en:${tag}`]));
    }
    const all = mapped({ ...bar, allergens_tags: ['en:fish'], ingredients_analysis_tags: ['en:non-vegetarian'], nutriments: {}, ...withNutrients(Object.fromEntries(['added-sugars', 'cholesterol', 'potassium', 'saturated-fat', 'sugars', 'trans-fat', 'unsaturated-fat', 'fiber'].map((n) => [n, declared(1)]))) }).item;
    for (const id of Object.keys(all.nutrientsPer100)) expect(OPTIONAL_NUTRIENTS).toContain(id);
    for (const d of all.notForDiets) expect(DIETS).toContain(d);
  });
});

describe('RF-ALI-ALIMENTO-017 A carga dos produtos de marca (ADR-0074)', () => {
  it('[RF-ALI-ALIMENTO-017] grava o que é novo ou mudou, inativa o que saiu e não toca no que o operador corrigiu', async () => {
    const store = new MemoryBrandedStore();
    expect(await applyBrandedCatalog(store, 'v1', list(at('01', 10), at('01', 11), at('02', 10)))).toEqual({ version: 'v1', finished: true, shards: 2, written: 3, unchanged: 0, deactivated: 0, conflicts: 0 });
    expect(await applyBrandedCatalog(store, 'v1', list(at('01', 10, 'other')))).toMatchObject({ shards: 0, written: 0 });
    store.items.get(at('02', 10).foodId)!.origin = 'backoffice';
    const second = await applyBrandedCatalog(store, 'v2', list(at('01', 10), at('01', 12), at('02', 10, 'new name')));
    expect(second).toEqual({ version: 'v2', finished: true, shards: 2, written: 1, unchanged: 1, deactivated: 1, conflicts: 1 });
    expect(store.items.get(at('01', 11).foodId)!.data['active']).toBe(false);
    expect(store.items.get(at('02', 10).foodId)!.data['name']).toBe('x');
  });

  it('[RF-ALI-ALIMENTO-017] uma carga interrompida continua da parte que faltou', async () => {
    const store = new MemoryBrandedStore();
    let asked = 0;
    const partial = await applyBrandedCatalog(store, 'v1', list(at('01', 10), at('02', 10), at('03', 10)), () => ++asked <= 2);
    expect(partial).toMatchObject({ finished: false, shards: 2 });
    store.failOn = at('03', 10).foodId;
    await expect(applyBrandedCatalog(store, 'v1', list(at('01', 10), at('02', 10), at('03', 10)))).rejects.toThrow('interrupted');
    expect(store.versions.get('03')).toBeUndefined();
    store.failOn = undefined;
    expect(await applyBrandedCatalog(store, 'v1', list(at('01', 10), at('02', 10), at('03', 10)))).toMatchObject({ finished: true, shards: 1, written: 1 });
    expect(store.writes).toBe(3);
    await expect(applyBrandedCatalog(store, 'v2', list(at('01', 10), at('02', 10), at('01', 11)))).rejects.toThrow('not grouped by shard');
  });

  it('[RF-ALI-ALIMENTO-017] escreve em lotes de 25, repete o que o DynamoDB devolve e o que ele segura', async () => {
    const sizes: number[] = [];
    let call = 0;
    const client = {
      send: async (cmd: { input: { RequestItems: Record<string, unknown[]> } }) => {
        const requests = cmd.input.RequestItems['t']!;
        sizes.push(requests.length);
        call++;
        if (call === 1) return { UnprocessedItems: { t: requests.slice(0, 5) } };
        if (call === 2) throw Object.assign(new Error('slow down'), { name: 'ThrottlingException' });
        return {};
      },
    };
    const store = new DynamoBrandedCatalogLoadStore(client as never, 't', async () => {});
    await store.create(Array.from({ length: 30 }, (_, i) => ({ item: at('01', 10 + i), itemHash: 'h' })), 'v1');
    expect([...sizes].sort((a, b) => a - b)).toEqual([5, 5, 5, 25]);
    const denied = new DynamoBrandedCatalogLoadStore({ send: async () => { throw Object.assign(new Error('no'), { name: 'AccessDeniedException' }); } }, 't', async () => {});
    await expect(denied.create([{ item: at('01', 10), itemHash: 'h' }], 'v1')).rejects.toThrow('no');
  });

  it('[RF-ALI-ALIMENTO-017] o arquivo com hash diferente do manifesto é recusado', async () => {
    const gz = gzipSync(`${JSON.stringify(at('01', 10))}\n${JSON.stringify(at('02', 10))}\n`);
    const artifact = { version: 'v1', key: 'k', sha256: createHash('sha256').update(gz).digest('hex'), openCopy: true };
    const read = async (a: typeof artifact) => { const out: BrandedItem[] = []; for await (const i of brandedItems(gz, a)) out.push(i); return out; };
    expect(await read(artifact)).toHaveLength(2);
    await expect(read({ ...artifact, sha256: '0' })).rejects.toThrow('does not match the manifest');
    expect(brandedArtifact('/nowhere')).toBeUndefined();
  });

  it('[RF-ALI-ALIMENTO-020] os commands leem o produto da tabela dele e o resto do catálogo de antes', async () => {
    const keys: unknown[] = [];
    const client = { send: async (cmd: { input: { TableName: string; Key: unknown } }) => { keys.push([cmd.input.TableName, cmd.input.Key]); return { Item: { data: { foodId: 'off' } } }; } };
    const catalog = new CatalogWithBrands<{ foodId: string }>({ get: async () => ({ foodId: 'usda' }) }, client as never, 'branded');
    expect(await catalog.get('usda-1')).toEqual({ foodId: 'usda' });
    expect(await catalog.get('off-00078000000016')).toEqual({ foodId: 'off' });
    expect(keys).toEqual([['branded', { PK: 'CATALOG#open-food-facts#16', SK: 'FOOD#off-00078000000016' }]]);
  });
});
