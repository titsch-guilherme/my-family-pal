import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BRAND_MAX, MEASURES_MAX, NAME_MAX } from '../src/domain/food.ts';
import { ALLERGENS, CATEGORIES, DIETS, ENERGY_FACTORS, OPTIONAL_NUTRIENTS } from '../src/domain/reference-data.ts';

// The artifacts are the source of truth (01-requisitos-funcionais/_artefatos); the domain keeps a copy of the ids.
const artifact = (dir: string) =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../../../../../01-requisitos-funcionais/_artefatos/${dir}/${dir}.json`, import.meta.url)), 'utf8'));
type Item = { id: string; status?: string; core?: boolean };
const active = (items: Item[]) => items.filter((i) => (i.status ?? 'active') === 'active').map((i) => i.id).sort();

describe('reference data follows the requirement artifacts', () => {
  it('nutrients and energy factors (ART-NUTRIENTES)', () => {
    const a = artifact('catalogo-de-nutrientes');
    expect([...OPTIONAL_NUTRIENTS].sort()).toEqual(active(a.nutrients).filter((id: string) => !['energy', 'protein', 'carbohydrate', 'fat'].includes(id)));
    expect(a.energyFactors).toEqual({ carbohydrate: ENERGY_FACTORS.carbs, protein: ENERGY_FACTORS.protein, fat: ENERGY_FACTORS.fat });
  });

  it('allergens and diets (ART-RESTRICOES)', () => {
    const a = artifact('catalogo-de-restricoes-alimentares');
    expect([...ALLERGENS].sort()).toEqual(active(a.allergens));
    expect([...DIETS].sort()).toEqual(active(a.diets));
  });

  it('categories (ART-CATEGORIAS-ALIMENTOS)', () => {
    expect([...CATEGORIES].sort()).toEqual(active(artifact('catalogo-de-categorias-de-alimentos').categories));
  });
});

// The published contract must not promise more than the domain accepts (RN-ALI-ALIMENTO-005; code review of PR 67, B7).
const contract = (name: string) =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../../../../contratos/nutrition/commands/${name}.v1.json`, import.meta.url)), 'utf8'));
type Limited = { maxLength?: number; anyOf?: Limited[]; oneOf?: Limited[] };
const maxLength = (schema: Limited): number | undefined => schema.maxLength ?? [...(schema.anyOf ?? []), ...(schema.oneOf ?? [])].find((s) => s.maxLength)?.maxLength;

describe('command contracts follow the domain limits', () => {
  for (const name of ['CreateFood', 'UpdateFood']) {
    it(`${name}: name, brand and measures`, () => {
      const props = contract(name).properties;
      expect(props.name.maxLength).toBe(NAME_MAX);
      expect(maxLength(props.brand)).toBe(BRAND_MAX);
      expect(props.measures.maxItems).toBe(MEASURES_MAX);
    });
  }
});
