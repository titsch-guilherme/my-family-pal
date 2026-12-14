import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DynamoBaseCatalog } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { buildIndex, ftsQuery, readArtifact, SqliteBaseIndex } from '../src/adapters/outbound/sqlite/base-index.ts';
import type { BaseFoodView } from '../src/domain/food-view.ts';

const food = (foodId: string, name: string, category: string, extra: Partial<BaseFoodView> = {}): BaseFoodView => ({
  foodId,
  name,
  brand: null,
  barcode: null,
  state: 'solid',
  category,
  per100: { kcal: 100, proteinG: 1, carbsG: 1, fatG: 1 },
  nutrientsPer100: {},
  measures: [],
  defaultMeasureId: null,
  allergens: [],
  notForDiets: [],
  verified: true,
  active: true,
  ...extra,
});

const FOODS = [
  food('usda-1', 'Beans, black, mature seeds, cooked', 'legumes'),
  food('usda-2', 'Feijão carioca cozido', 'legumes'),
  food('usda-3', 'Apples, raw, with skin', 'fruits'),
  food('usda-4', 'Applesauce, canned', 'fruits'),
  food('usda-5', 'Bananas, raw', 'fruits'),
  food('usda-6', 'Old item', 'fruits', { active: false }),
];

const index = () => {
  const path = join(mkdtempSync(join(tmpdir(), 'mfp-index-')), 'catalogo-base.sqlite');
  buildIndex(path, FOODS);
  return new SqliteBaseIndex(path);
};

const none = new Set<string>();

describe('RF-ALI-ALIMENTO-017 Catálogo inicial: busca pelo índice da carga (ADR-0074 item 5)', () => {
  it('[RF-ALI-ALIMENTO-017] o índice acha por começo de palavra, sem acento, e na ordem do nome', () => {
    const i = index();
    expect(i.search({ needle: 'appl', exclude: none, offset: 0, limit: 10 })).toEqual({ ids: ['usda-3', 'usda-4'], total: 2 });
    expect(i.search({ needle: 'feijao carioca', exclude: none, offset: 0, limit: 10 }).ids).toEqual(['usda-2']);
    expect(i.search({ needle: 'black beans', exclude: none, offset: 0, limit: 10 }).ids).toEqual(['usda-1']);
  });

  it('[RF-ALI-ALIMENTO-017] sem texto navega por categoria, pagina com total e deixa de fora as cópias e os inativos', () => {
    const i = index();
    expect(i.search({ needle: '', category: 'fruits', exclude: none, offset: 0, limit: 2 })).toEqual({ ids: ['usda-3', 'usda-4'], total: 3 });
    expect(i.search({ needle: '', category: 'fruits', exclude: none, offset: 2, limit: 2 })).toEqual({ ids: ['usda-5'], total: 3 });
    expect(i.search({ needle: '', category: 'fruits', exclude: new Set(['usda-4']), offset: 0, limit: 5 })).toEqual({ ids: ['usda-3', 'usda-5'], total: 2 });
  });

  it('[RF-ALI-ALIMENTO-017] aspas e símbolos do texto não quebram a consulta', () => {
    expect(ftsQuery('a"b (c)')).toBe('"a"* "b"* "c"*');
    expect(index().search({ needle: 'apples"', exclude: none, offset: 0, limit: 5 }).ids).toEqual(['usda-3', 'usda-4']);
  });

  it('[RF-ALI-ALIMENTO-017] o artefato versionado gera o índice com todos os itens ativos', () => {
    const gz = readFileSync(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url));
    const manifest = JSON.parse(readFileSync(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/manifesto.json', import.meta.url), 'utf8')) as { contagem: { itens: number } };
    const items = readArtifact(gz);
    expect(items).toHaveLength(manifest.contagem.itens);
    const path = join(mkdtempSync(join(tmpdir(), 'mfp-index-')), 'catalogo-base.sqlite');
    expect(buildIndex(path, items)).toBe(items.filter((x) => x.active).length);
    expect(new SqliteBaseIndex(path).search({ needle: 'cheddar', exclude: none, offset: 0, limit: 1 }).total).toBeGreaterThan(0);
  });

  it('[RF-ALI-ALIMENTO-017] o catálogo no DynamoDB lê só a página e acha o código de barras pelo ponteiro GTIN', async () => {
    const table = 'mfp-test-alimentacao-write';
    const store = new Map<string, unknown>(FOODS.map((f) => [`FOOD#${f.foodId}`, { data: f }]));
    store.set('FOOD#usda-4', { data: { ...FOODS[3], active: false } }); // deactivated after the index was built
    store.set('GTIN#0001', { foodId: 'usda-5' });
    const asked: string[] = [];
    const client = {
      send: async (cmd: { constructor: { name: string }; input: Record<string, unknown> }) => {
        if (cmd.constructor.name === 'BatchGetCommand') {
          const keys = (cmd.input.RequestItems as Record<string, { Keys: { SK: string }[] }>)[table]?.Keys ?? [];
          asked.push(...keys.map((k) => k.SK));
          return { Responses: { [table]: keys.flatMap((k) => (store.has(k.SK) ? [store.get(k.SK)] : [])) } };
        }
        const key = cmd.input.Key as { SK: string };
        return { Item: store.get(key.SK) };
      },
    };
    const catalog = new DynamoBaseCatalog(client as never, table, index());
    const page = await catalog.search({ needle: '', category: 'fruits', exclude: none, offset: 0, limit: 2 });
    expect(page.items.map((i) => i.foodId)).toEqual(['usda-3']);
    expect(page.total).toBe(3);
    expect(asked).toEqual(['FOOD#usda-3', 'FOOD#usda-4']);
    expect((await catalog.byBarcode('0001'))?.foodId).toBe('usda-5');
    expect(await catalog.byBarcode('9999')).toBeUndefined();
  });
});
