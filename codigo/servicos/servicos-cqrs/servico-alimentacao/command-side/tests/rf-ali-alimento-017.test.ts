import { cpSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type ArtifactItem, applyBaseCatalog, itemHash } from '../src/application/apply-base-catalog.ts';
import { readBaseCatalogArtifact } from '../src/main/base-catalog-load.ts';
import { type BaseFood, checkPer100, copyName, NAME_MAX } from '../src/domain/food.ts';
import { ALLERGENS, CATEGORIES, DIETS, OPTIONAL_NUTRIENTS } from '../src/domain/reference-data.ts';
import { allergensOf, isDiscard, mapFood, tidy } from '../../../../../ferramentas-de-carga/alimentos/mapeamento.ts';
import type { BaseCatalogLoadStore, StoredBaseItem } from '../src/ports/base-catalog-load.ts';

/** The base catalog partition in memory, with what each call wrote. */
class MemoryLoadStore implements BaseCatalogLoadStore {
  version: string | undefined;
  readonly items = new Map<string, { data: Record<string, unknown>; origin: string; itemHash?: string }>();
  readonly barcodes = new Map<string, string>();
  writes = 0;

  async appliedVersion() {
    return this.version;
  }
  async listStored(): Promise<StoredBaseItem[]> {
    return [...this.items.entries()].map(([itemId, i]) => ({ itemId, itemHash: i.itemHash, origin: i.origin, active: i.data['active'] !== false, barcode: (i.data['barcode'] as string | null) ?? null }));
  }
  async put(foodId: string, item: Readonly<Record<string, unknown>>, hash: string) {
    if (this.items.get(foodId)?.origin === 'backoffice') return 'backoffice' as const;
    this.items.set(foodId, { data: { ...item }, origin: 'carga', itemHash: hash });
    this.writes++;
    return 'written' as const;
  }
  async deactivate(foodId: string) {
    const i = this.items.get(foodId);
    if (i && i.origin !== 'backoffice') i.data['active'] = false;
  }
  async putBarcode(barcode: string, foodId: string) {
    this.barcodes.set(barcode, foodId);
  }
  async setAppliedVersion(version: string) {
    this.version = version;
  }
}

const item = (foodId: string, name: string, extra: Partial<ArtifactItem> = {}): ArtifactItem => ({ foodId, name, barcode: null, active: true, ...extra });

describe('RF-ALI-ALIMENTO-017 Gerar o catálogo inicial de alimentos e aplicá-lo no deploy', () => {
  it('[RF-ALI-ALIMENTO-017] C01 Gerar o artefato', () => {
    const usda = {
      fdcId: 170899,
      description: 'Cheese, cheddar, sharp, sliced',
      foodCategory: { description: 'Dairy and Egg Products' },
      foodNutrients: [
        { nutrient: { number: '208' }, amount: 410 },
        { nutrient: { number: '203' }, amount: 24.2 },
        { nutrient: { number: '205' }, amount: 2.13 },
        { nutrient: { number: '204' }, amount: 33.8 },
        { nutrient: { number: '307' }, amount: 644 },
        { nutrient: { number: '645' }, amount: 8.4 },
        { nutrient: { number: '646' }, amount: 1.46 },
      ],
      foodPortions: [
        { id: 2, gramWeight: 28, amount: 1, modifier: 'slice (1 oz)', measureUnit: { name: 'undetermined' } },
        { id: 3, gramWeight: 30, amount: 1, measureUnit: { name: 'RACC' } },
      ],
    };
    const mapped = mapFood(usda, 'usda-sr-legacy');
    expect(isDiscard(mapped)).toBe(false);
    expect(mapped).toMatchObject({
      foodId: 'usda-170899',
      category: 'dairy',
      per100: { kcal: 410, proteinG: 24.2, carbsG: 2.13, fatG: 33.8 },
      nutrientsPer100: { sodium: 644, 'unsaturated-fat': 9.86 },
      measures: [{ measureId: 'usda-porcao-2', kind: 'custom', name: 'slice (1 oz)', baseAmount: 28 }],
      allergens: ['milk'],
      notForDiets: ['vegan'],
    });
    // Left out: no macros, or macros above 100 g per 100 g (ADR-0074 item 6).
    expect(mapFood({ fdcId: 1, description: 'Salt', foodNutrients: [] }, 'usda-sr-legacy')).toMatchObject({ reason: 'sem energia, proteína, carboidrato ou gordura' });
    const impossible = { ...usda, foodNutrients: [{ nutrient: { number: '208' }, amount: 100 }, { nutrient: { number: '203' }, amount: 60 }, { nutrient: { number: '205' }, amount: 30 }, { nutrient: { number: '204' }, amount: 20 }] };
    expect(mapFood(impossible, 'usda-sr-legacy')).toMatchObject({ reason: 'valores impossíveis' });
    expect(allergensOf('Peanut butter, smooth', 'Legumes and Legume Products')).toEqual(['peanut']);
    // Every item of the versioned artifact speaks the service's reference lists.
    const { items } = readBaseCatalogArtifact(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/', import.meta.url).pathname);
    for (const i of items as unknown as Array<{ category: string; allergens: string[]; notForDiets: string[]; nutrientsPer100: Record<string, number> }>) {
      expect(CATEGORIES).toContain(i.category);
      for (const a of i.allergens) expect(ALLERGENS).toContain(a);
      for (const d of i.notForDiets) expect(DIETS).toContain(d);
      for (const n of Object.keys(i.nutrientsPer100)) expect(OPTIONAL_NUTRIENTS).toContain(n);
    }
  });

  it('[RF-ALI-ALIMENTO-017] todo item da carga pode ser copiado e salvo de novo: nome limpo, macros até 100 g e cópia com até 80 caracteres', () => {
    const { items } = readBaseCatalogArtifact(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/', import.meta.url).pathname);
    const wrong = (items as unknown as BaseFood[]).filter((i) =>
      [i.name, i.names!['pt-BR']!].some((n) => n !== n.trim().replace(/\s+/g, ' ') || copyName(n).length === 0 || copyName(n).length > NAME_MAX));
    expect(wrong.map((i) => i.name)).toEqual([]);
    expect(() => (items as unknown as BaseFood[]).forEach((i) => checkPer100(i.per100))).not.toThrow();
    const oil = { ...(items[0] as unknown as BaseFood), name: 'Oil,  flaxseed ', per100: { kcal: 884, proteinG: 0.11, carbsG: 0, fatG: 100 } };
    expect(tidy(oil as never)).toMatchObject({ name: 'Oil, flaxseed', per100: { kcal: 884, proteinG: 0.11, carbsG: 0, fatG: 99.9 } });
  });

  it('[RF-ALI-ALIMENTO-017] C03 Carga aplicada no deploy', async () => {
    const store = new MemoryLoadStore();
    store.items.set('alimento-seed', { data: { foodId: 'alimento-seed', origin: 'seed', active: true }, origin: 'seed' });
    const report = await applyBaseCatalog(store, '2026-12-14.1', [item('usda-1', 'Apples, raw'), item('off-1', 'Granola', { barcode: '0001' })]);
    expect(report).toMatchObject({ status: 'applied', written: 2, unchanged: 0, deactivated: 1, conflicts: [] });
    expect(store.version).toBe('2026-12-14.1');
    expect(store.barcodes.get('0001')).toBe('off-1');
    // The synthetic seed leaves the environment as inactive, never deleted (ADR-0074 item 3).
    expect(store.items.get('alimento-seed')?.data['active']).toBe(false);
  });

  it('[RF-ALI-ALIMENTO-017] C04 Deploy com a mesma versão do artefato', async () => {
    const store = new MemoryLoadStore();
    await applyBaseCatalog(store, '2026-12-14.1', [item('usda-1', 'Apples, raw')]);
    store.writes = 0;
    const report = await applyBaseCatalog(store, '2026-12-14.1', [item('usda-1', 'Apples, raw')]);
    expect(report.status).toBe('already-applied');
    expect(store.writes).toBe(0);
  });

  it('[RF-ALI-ALIMENTO-017] C05 Versão nova do artefato', async () => {
    const store = new MemoryLoadStore();
    await applyBaseCatalog(store, '2026-12-14.1', [item('usda-1', 'Apples, raw'), item('usda-2', 'Bananas, raw'), item('usda-3', 'Old food')]);
    store.writes = 0;
    const report = await applyBaseCatalog(store, '2027-01-10.1', [item('usda-1', 'Apples, raw'), item('usda-2', 'Bananas, raw, ripe'), item('usda-4', 'Cherries')]);
    expect(report).toMatchObject({ status: 'applied', written: 2, unchanged: 1, deactivated: 1 });
    expect(store.writes).toBe(2);
    expect(store.items.get('usda-2')?.data['name']).toBe('Bananas, raw, ripe');
    expect(store.items.get('usda-3')?.data['active']).toBe(false);
    expect(store.items.has('usda-3')).toBe(true);
  });

  it('[RF-ALI-ALIMENTO-017] C06 Item corrigido no backoffice', async () => {
    const store = new MemoryLoadStore();
    store.items.set('usda-1', { data: { foodId: 'usda-1', name: 'Maçã com casca', active: true }, origin: 'backoffice', itemHash: itemHash({ x: 1 }) });
    const report = await applyBaseCatalog(store, '2026-12-14.1', [item('usda-1', 'Apples, raw')]);
    expect(report.conflicts).toEqual(['usda-1']);
    expect(store.items.get('usda-1')?.data['name']).toBe('Maçã com casca');
    // Not in the next artifact either: an operator's item is never deactivated by the load.
    await applyBaseCatalog(store, '2027-01-10.1', []);
    expect(store.items.get('usda-1')?.data['active']).toBe(true);
  });

  it('RN-BKO-CATBASE-003: a carga não toma o código de barras que o backoffice deu a outro item', async () => {
    const store = new MemoryLoadStore();
    store.items.set('usda-1', { data: { foodId: 'usda-1', name: 'Suco', barcode: '7890000000017', active: true }, origin: 'backoffice', itemHash: itemHash({ x: 1 }) });
    store.barcodes.set('7890000000017', 'usda-1');
    const report = await applyBaseCatalog(store, '2026-12-14.1', [item('usda-1', 'Juice'), item('off-1', 'Juice box', { barcode: '7890000000017' }), item('off-2', 'Oats', { barcode: '7890000000024' })]);
    expect(report).toMatchObject({ written: 1, conflicts: ['off-1', 'usda-1'] });
    expect(store.items.has('off-1')).toBe(false);
    expect([...store.barcodes]).toEqual([['7890000000017', 'usda-1'], ['7890000000024', 'off-2']]);
  });

  it('[RF-ALI-ALIMENTO-017] o artefato versionado bate com o manifesto, e um arquivo alterado é recusado', () => {
    const dir = new URL('../../../../../ferramentas-de-carga/alimentos/artefato/', import.meta.url);
    const { version, items } = readBaseCatalogArtifact(dir.pathname);
    expect(version).toMatch(/^\d{4}-\d{2}-\d{2}\.\d+$/);
    expect(items.length).toBeGreaterThan(8000);
    expect(new Set(items.map((i) => i.foodId)).size).toBe(items.length);
    const copy = mkdtempSync(join(tmpdir(), 'mfp-artefato-'));
    cpSync(dir.pathname, copy, { recursive: true });
    writeFileSync(join(copy, 'alimentos-base.jsonl.gz'), Buffer.from('tampered'));
    expect(() => readBaseCatalogArtifact(copy)).toThrow(/SHA-256/);
  });
});
