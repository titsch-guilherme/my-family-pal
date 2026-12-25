// Foods of the family catalog (capability catalogo-de-alimentos, RF-ALI-ALIMENTO-*; ADR-0046, ADR-0047).
// Pure rules: values per 100 g (or 100 mL for liquids), measures in g or mL, allergens and diets from the
// restrictions catalog. The base catalog is read-only reference data kept by operators (RN-ALI-ALIMENTO-001).

import { DomainError } from '@mfp/service-kit/errors';
import type { Composition } from './composite.ts';
import { stable } from './stable-json.ts';
import { ALLERGENS, CATEGORIES, DIETS, ENERGY_FACTORS, OPTIONAL_NUTRIENTS, UNIVERSAL_MEASURES } from './reference-data.ts';

export type FoodState = 'solid' | 'liquid';
export type MeasureKind = 'serving' | 'unit' | 'slice' | 'piece' | 'small' | 'medium' | 'large' | 'custom';

export interface Macros {
  readonly kcal: number;
  readonly proteinG: number;
  readonly carbsG: number;
  readonly fatG: number;
}

export interface Measure {
  readonly measureId: string;
  readonly kind: MeasureKind;
  readonly name?: string | undefined;
  /** Grams (solid) or milliliters (liquid) of one measure. */
  readonly baseAmount: number;
}

export interface MeasureInput {
  readonly measureId?: string | undefined;
  readonly kind: MeasureKind;
  readonly name?: string | undefined;
  readonly baseAmount: number;
}

/** Fields shared by base and family foods (the shape QRY-GetFood reads). */
export interface FoodValues {
  readonly name: string;
  readonly brand: string | null;
  readonly barcode: string | null;
  readonly state: FoodState;
  readonly category: string | null;
  readonly per100: Macros;
  readonly nutrientsPer100: Readonly<Record<string, number>>;
  readonly measures: ReadonlyArray<Measure>;
  /** Measure shown by default (RN-ALI-ALIMENTO-013); null means 100 g / 100 mL. */
  readonly defaultMeasureId: string | null;
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
}

/** Item of the base catalog (operators only; RN-ALI-ALIMENTO-001, -017). */
export interface BaseFood extends FoodValues {
  readonly foodId: string;
  readonly origin: 'usda' | 'open-food-facts' | 'seed';
  readonly verified: boolean;
  readonly active: boolean;
  /** The pt-BR name (machine translation, ADR-0075 option D); `name` is the en-US one. */
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
}

/** Language of the app that sent a command (ADR-0075 option D, DEC-347). */
export type Locale = 'pt-BR' | 'en-US';

/**
 * DEC-347: what is recorded from a base item (diary entry, recipe ingredient, family copy) keeps its name in the
 * language of the app that recorded it: pt-BR when the item has one, else the USDA name. Family foods have one name.
 */
export const nameIn = <T extends FoodValues & { readonly names?: BaseFood['names'] }>(food: T, locale: Locale | undefined): string =>
  (locale === 'pt-BR' ? food.names?.['pt-BR'] : undefined) ?? food.name;

/** The food as recorded in `locale`: only the name changes. */
export const named = <T extends FoodValues & { readonly names?: BaseFood['names'] }>(food: T, locale: Locale | undefined): T => {
  const name = nameIn(food, locale);
  return name === food.name ? food : { ...food, name };
};

export interface FamilyFood extends FoodValues {
  readonly foodId: string;
  readonly familyId: string;
  /** Base item it was copied from (RN-ALI-ALIMENTO-003); null for the family's own foods. */
  readonly fromBaseFoodId: string | null;
  /** Keeps the base item's seal until the first edit (RN-ALI-ALIMENTO-017). */
  readonly verified: boolean;
  /** Only in a composite food: what it is made of (RN-ALI-ALIMENTO-020). */
  readonly composition?: Composition;
  readonly createdBy: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export const NAME_MAX = 80;
export const BRAND_MAX = 60;
export const MEASURES_MAX = 20;
const MEASURE_NAME_MAX = 40;

export const round1 = (n: number) => Math.round(n * 10) / 10;
export const round2 = (n: number) => Math.round(n * 100) / 100;

const fail = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

export const cleanText = (value: string, max: number, code: string, label: string): string => {
  const text = value.trim().replace(/\s+/g, ' ');
  if (text.length === 0 || text.length > max) fail(code, `${label} must have 1 to ${max} characters.`);
  return text;
};

/** Parts of a USDA name that say little about the food: the grade, how much fat was trimmed off. */
const MINOR_PART = /^(trimmed to .*|all grades|(usda )?(choice|select|prime)|gordura aparada.*|todas as classes|classe .*)$/i;

/** Parts that change the values: lean or with fat, with skin, powder or ready to eat, raw or cooked. */
const TELLING_PART =
  /separable lean|parte magra|carne e gordura|meat only|and skin|só a carne|carne e pele|powder|em pó|ready[- ]to|pront[ao] para|concentra|reconstitu|dilu|prepar|\bcook|\braw\b|\bcru[ao]?\b|cozid|assad/i;

/** Of those, the ones that stay even in place of the second part of the name. */
const KEY_PART = /separable lean|parte magra|carne e gordura|meat only|and skin|só a carne|carne e pele|powder|em pó|ready[- ]to|pront[ao] para/i;

/**
 * The name of a base item within the limit of a family food (RN-ALI-ALIMENTO-005: 1 to 80 characters). USDA names go past
 * it ("Beef, chuck, … separable lean only, trimmed to 0" fat, all grades, cooked, braised"). The grade and the trimmed fat
 * go first, then the parts that do not change the values, from the end. The first part always stays, and the
 * second one, often the food itself ("Beverages, fruit punch drink, …"), gives its place only to a key part (DEC-1562).
 */
export function copyName(name: string): string {
  const clean = name.trim().replace(/\s+/g, ' ');
  if (clean.length <= NAME_MAX) return clean;
  // A comma inside parentheses does not end a part.
  const parts = clean.replace(/\s*\(Includes foods for USDA's Food Distribution Program\)/i, '').split(/, (?![^(]*\))/);
  const tooLong = () => parts.length > 2 && parts.join(', ').length > NAME_MAX;
  const drop = (from: number, goes: (part: string) => boolean) => {
    for (let i = parts.length - 2; i >= from && tooLong(); i--) if (goes(parts[i]!)) parts.splice(i, 1);
  };
  if (MINOR_PART.test(parts.at(-1)!) && tooLong()) parts.pop();
  drop(1, (part) => MINOR_PART.test(part));
  drop(2, (part) => part === 'cooked'); // How it was cooked comes next.
  drop(2, (part) => !TELLING_PART.test(part));
  drop(2, (part) => !KEY_PART.test(part));
  // Only a key part takes the place of the second one; otherwise the end of the name is cut.
  if (parts.slice(1, -1).some((part) => KEY_PART.test(part))) {
    drop(1, (part) => !KEY_PART.test(part));
    drop(1, () => true);
  }
  const text = parts.join(', ');
  if (text.length <= NAME_MAX) return text;
  // Cut at a word, never inside parentheses left open nor after a loose "and" or "with".
  return text
    .slice(0, NAME_MAX + 1)
    .replace(/\s+\S*$/, '')
    .replace(/\s*\([^)]*$/, '')
    .replace(/(\s+(e|ou|com|sem|de|da|do|em|and|or|with|without|of|in|from))+$/i, '')
    .replace(/[\s,;]+$/, '');
}

/** RN-ALI-ALIMENTO-005: the three macros are required and add up to at most 100 g per 100 g (or mL). */
export function checkPer100(values: Macros): Macros {
  const out = { kcal: round1(values.kcal), proteinG: round1(values.proteinG), carbsG: round1(values.carbsG), fatG: round1(values.fatG) };
  if (out.proteinG + out.carbsG + out.fatG > 100 + 1e-9) {
    fail('macros-over-100', 'Protein, carbs and fat add up to more than 100 g per 100 g.');
  }
  return out;
}

/** RN-ALI-ALIMENTO-018: values of a label serving become values per 100 (value ÷ serving × 100). */
export function servingToPer100(values: Macros, servingAmount: number): Macros {
  if (!(servingAmount > 0)) fail('invalid-serving', 'The label serving must be greater than 0.');
  const k = 100 / servingAmount;
  return { kcal: values.kcal * k, proteinG: values.proteinG * k, carbsG: values.carbsG * k, fatG: values.fatG * k };
}

export function scaleNutrients(nutrients: Readonly<Record<string, number>>, factor: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, value] of Object.entries(nutrients)) out[id] = round2(value * factor);
  return out;
}

export function checkNutrients(nutrients: Readonly<Record<string, number>> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, value] of Object.entries(nutrients ?? {})) {
    if (!(OPTIONAL_NUTRIENTS as readonly string[]).includes(id)) fail('unknown-nutrient', `Unknown nutrient: ${id}.`);
    out[id] = round2(value);
  }
  return out;
}

export function checkCategory(category: string | null | undefined): string | null {
  if (category == null) return null;
  if (!(CATEGORIES as readonly string[]).includes(category)) fail('unknown-category', `Unknown category: ${category}.`);
  return category;
}

export function checkAllergens(allergens: ReadonlyArray<string> | undefined, diets: ReadonlyArray<string> | undefined) {
  const a = [...new Set(allergens ?? [])];
  const d = [...new Set(diets ?? [])];
  for (const id of a) if (!(ALLERGENS as readonly string[]).includes(id)) fail('unknown-allergen', `Unknown allergen: ${id}.`);
  for (const id of d) if (!(DIETS as readonly string[]).includes(id)) fail('unknown-diet', `Unknown diet: ${id}.`);
  return { allergens: a, notForDiets: d };
}

export function checkMeasures(inputs: ReadonlyArray<MeasureInput>, nextId: () => string, nameMax = MEASURE_NAME_MAX): Measure[] {
  if (inputs.length > MEASURES_MAX) fail('too-many-measures', `A food has at most ${MEASURES_MAX} measures.`);
  // A measure of its own never takes a universal id nor repeats one: the diary would read "100 g" as the custom measure
  // (cr01 ALI-003, DEC-338).
  const ids = inputs.flatMap((m) => (m.measureId === undefined ? [] : [m.measureId]));
  if (ids.some((id) => id in UNIVERSAL_MEASURES) || new Set(ids).size !== ids.length) fail('invalid-measure', 'A measure id is repeated or reserved.');
  return inputs.map((m) => {
    if (!(m.baseAmount > 0)) fail('invalid-measure', 'A measure must weigh more than 0.');
    const name = m.name === undefined ? undefined : cleanText(m.name, nameMax, 'invalid-measure', 'The measure name');
    // RF-ALI-ALIMENTO-016 C03: a custom measure needs a name ("fatia", "pote").
    if (m.kind === 'custom' && !name) fail('measure-name-required', 'A custom measure needs a name.');
    return { measureId: m.measureId ?? nextId(), kind: m.kind, ...(name ? { name } : {}), baseAmount: round2(m.baseAmount) };
  });
}

/** RN-ALI-ALIMENTO-006: 8 to 14 digits (EAN-8, UPC-A, EAN-13, GTIN-14). */
export function checkBarcode(barcode: string | null | undefined): string | null {
  if (barcode == null) return null;
  if (!/^[0-9]{8,14}$/.test(barcode)) fail('invalid-barcode', 'A barcode has 8 to 14 digits.');
  return barcode;
}

/** RN-ALI-ALIMENTO-016: share of the calories of each macro, largest remainder so the three add up to 100. */
export function calorieSplit(per: Pick<Macros, 'proteinG' | 'carbsG' | 'fatG'>): { carbs: number; protein: number; fat: number } {
  const kcal = { carbs: per.carbsG * ENERGY_FACTORS.carbs, protein: per.proteinG * ENERGY_FACTORS.protein, fat: per.fatG * ENERGY_FACTORS.fat };
  const total = kcal.carbs + kcal.protein + kcal.fat;
  if (total <= 0) return { carbs: 0, protein: 0, fat: 0 };
  const keys = ['carbs', 'protein', 'fat'] as const;
  const raw = keys.map((k) => (kcal[k] / total) * 100);
  const floors = raw.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, rest: r - Math.floor(r) })).sort((a, b) => b.rest - a.rest);
  for (const { i } of order) {
    if (left <= 0) break;
    floors[i]! += 1;
    left -= 1;
  }
  return { carbs: floors[0]!, protein: floors[1]!, fat: floors[2]! };
}

/** A food as a person describes it, by 100 g (or mL) or by the label's serving. */
export interface DescribedFood {
  readonly name: string;
  readonly brand?: string | undefined;
  readonly barcode?: string | undefined;
  readonly state: FoodState;
  readonly category?: string | undefined;
  readonly basis: { readonly kind: 'per100' | 'perServing'; readonly servingAmount?: number | undefined };
  readonly values: Macros;
  readonly nutrients?: Readonly<Record<string, number>> | undefined;
  readonly measures?: ReadonlyArray<MeasureInput> | undefined;
  readonly allergens?: ReadonlyArray<string> | undefined;
  readonly notForDiets?: ReadonlyArray<string> | undefined;
}

export interface NewFamilyFoodInput extends DescribedFood {
  readonly foodId: string;
  readonly familyId: string;
  readonly createdBy: string;
  readonly now: Date;
  readonly nextId: () => string;
}

/** CMD-CreateFood (RF-ALI-ALIMENTO-005, -011, -012, -013, -016; RF-ALI-RESTRICAO-006). */
export function newFamilyFood(input: NewFamilyFoodInput): FamilyFood {
  const at = input.now.toISOString();
  return {
    foodId: input.foodId,
    familyId: input.familyId,
    ...foodValuesOf(input, input.nextId),
    fromBaseFoodId: null,
    verified: false,
    createdBy: input.createdBy,
    createdAt: at,
    updatedAt: at,
    version: 1,
  };
}

/** The described food with the checks of the catalog, as the items keep it: per 100. */
export function foodValuesOf(input: DescribedFood, nextId: () => string, measureNameMax?: number): FoodValues {
  const perServing = input.basis.kind === 'perServing';
  const serving = input.basis.servingAmount ?? 0;
  if (perServing && !(serving > 0)) fail('invalid-serving', 'The label serving must be greater than 0.');
  const per100 = checkPer100(perServing ? servingToPer100(input.values, serving) : input.values);
  const nutrients = checkNutrients(perServing ? scaleNutrients(input.nutrients ?? {}, 100 / serving) : input.nutrients);
  const measureInputs = [...(input.measures ?? [])];
  // RN-ALI-ALIMENTO-018: the label serving becomes the default measure (named if the form gave it a name).
  if (perServing) {
    const named = measureInputs.findIndex((m) => m.kind === 'serving');
    if (named >= 0) measureInputs[named] = { ...measureInputs[named]!, baseAmount: serving };
    else measureInputs.unshift({ kind: 'serving', baseAmount: serving });
  }
  const measures = checkMeasures(measureInputs, nextId, measureNameMax);
  return {
    name: cleanText(input.name, NAME_MAX, 'invalid-food-name', 'The food name'),
    brand: input.brand === undefined ? null : cleanText(input.brand, BRAND_MAX, 'invalid-brand', 'The brand'),
    barcode: checkBarcode(input.barcode),
    state: input.state,
    category: checkCategory(input.category),
    per100,
    nutrientsPer100: nutrients,
    measures,
    defaultMeasureId: (measures.find((m) => m.kind === 'serving') ?? measures[0])?.measureId ?? null,
    ...checkAllergens(input.allergens, input.notForDiets),
  };
}

/** CMD-AddFoodToFamilyCatalog (RF-ALI-ALIMENTO-004, RN-ALI-ALIMENTO-003): copy of the base item, editable default measure. */
export function copyBaseFood(input: {
  readonly base: BaseFood;
  readonly foodId: string;
  readonly familyId: string;
  readonly defaultMeasure?: MeasureInput | undefined;
  /** Language of the copy's name (DEC-347). */
  readonly locale?: Locale | undefined;
  readonly createdBy: string;
  readonly now: Date;
  readonly nextId: () => string;
}): FamilyFood {
  const { base } = input;
  if (!base.active) fail('base-food-inactive', 'This base food is no longer offered.');
  let measures: Measure[] = base.measures.map((m) => ({ ...m }));
  let defaultMeasureId = base.defaultMeasureId;
  if (input.defaultMeasure) {
    const [measure] = checkMeasures([input.defaultMeasure], input.nextId);
    measures = [measure!, ...measures.filter((m) => m.measureId !== measure!.measureId)];
    defaultMeasureId = measure!.measureId;
  }
  const at = input.now.toISOString();
  return {
    foodId: input.foodId,
    familyId: input.familyId,
    name: copyName(nameIn(base, input.locale)),
    brand: base.brand,
    barcode: base.barcode,
    state: base.state,
    category: base.category,
    per100: base.per100,
    nutrientsPer100: base.nutrientsPer100,
    measures,
    defaultMeasureId,
    allergens: base.allergens,
    notForDiets: base.notForDiets,
    fromBaseFoodId: base.foodId,
    verified: base.verified,
    createdBy: input.createdBy,
    createdAt: at,
    updatedAt: at,
    version: 1,
  };
}

export interface FoodChanges {
  readonly name?: string | undefined;
  readonly brand?: string | null | undefined;
  readonly category?: string | undefined;
  readonly values?: Macros | undefined;
  readonly nutrients?: Readonly<Record<string, number>> | undefined;
  readonly measures?: ReadonlyArray<MeasureInput> | undefined;
}

/**
 * The base catalog keeps two decimals (0.38 g of fat) and the forms send one (0.4): values that only differ by that
 * rounding are the ones already stored, so they stay as they are and do not count as an edit (RN-ALI-ALIMENTO-017).
 */
function changedPer100(stored: Macros, values: Macros): Macros {
  const next = checkPer100(values);
  const same = (['kcal', 'proteinG', 'carbsG', 'fatG'] as const).every((k) => next[k] === round1(stored[k]));
  return same ? stored : next;
}

/** RN-ALI-ALIMENTO-020: what comes from the ingredients is changed in them, not in the composite food. */
function assertNotComposite(food: FamilyFood): void {
  if (food.composition) fail('composite-food', 'The values of a composite food come from its ingredients.');
}

/** CMD-UpdateFood (RF-ALI-ALIMENTO-006): any edit drops the base item's seal (RN-ALI-ALIMENTO-017). */
export function updateFamilyFood(food: FamilyFood, changes: FoodChanges, now: Date, nextId: () => string): FamilyFood {
  if (changes.values !== undefined || changes.nutrients !== undefined || changes.measures !== undefined) assertNotComposite(food);
  const measures = changes.measures === undefined ? food.measures : checkMeasures(changes.measures, nextId);
  const keepsDefault = measures.some((m) => m.measureId === food.defaultMeasureId);
  const next = {
    ...food,
    name: changes.name === undefined ? food.name : cleanText(changes.name, NAME_MAX, 'invalid-food-name', 'The food name'),
    brand: changes.brand === undefined ? food.brand : changes.brand === null ? null : cleanText(changes.brand, BRAND_MAX, 'invalid-brand', 'The brand'),
    category: changes.category === undefined ? food.category : checkCategory(changes.category),
    per100: changes.values === undefined ? food.per100 : changedPer100(food.per100, changes.values),
    nutrientsPer100: changes.nutrients === undefined ? food.nutrientsPer100 : checkNutrients(changes.nutrients),
    measures,
    defaultMeasureId: keepsDefault ? food.defaultMeasureId : ((measures.find((m) => m.kind === 'serving') ?? measures[0])?.measureId ?? null),
    verified: false,
    updatedAt: now.toISOString(),
    version: food.version + 1,
  };
  // Nothing changed: the seal stays and nothing is written (cr01 ALI-004; RN-ALI-ALIMENTO-017 drops it on a real edit).
  // Compared by stable JSON: the stored food comes back from DynamoDB with its keys in any order.
  const content = (f: FamilyFood) => stable([f.name, f.brand, f.category, f.per100, f.nutrientsPer100, f.measures, f.defaultMeasureId]);
  return content(next) === content(food) ? food : next;
}

/** CMD-AddFoodMeasure (RF-ALI-ALIMENTO-010). A new measure is an edit: the base item's seal goes (RN-ALI-ALIMENTO-017). */
export function addMeasure(food: FamilyFood, input: MeasureInput, now: Date, nextId: () => string): FamilyFood {
  const [measure] = checkMeasures([input], nextId);
  if (food.measures.some((m) => m.measureId === measure!.measureId)) fail('measure-exists', 'This measure already exists.');
  const measures = [...food.measures, measure!];
  if (measures.length > MEASURES_MAX) fail('too-many-measures', `A food has at most ${MEASURES_MAX} measures.`);
  return { ...food, measures, defaultMeasureId: food.defaultMeasureId ?? measure!.measureId, verified: false, updatedAt: now.toISOString(), version: food.version + 1 };
}

/** CMD-SetFoodAllergens (RF-ALI-RESTRICAO-006). Changing allergens or diets is an edit: the seal goes (RN-ALI-ALIMENTO-017). */
export function setAllergens(food: FamilyFood, allergens: ReadonlyArray<string>, notForDiets: ReadonlyArray<string> | undefined, now: Date): FamilyFood {
  assertNotComposite(food);
  return { ...food, ...checkAllergens(allergens, notForDiets ?? food.notForDiets), verified: false, updatedAt: now.toISOString(), version: food.version + 1 };
}
