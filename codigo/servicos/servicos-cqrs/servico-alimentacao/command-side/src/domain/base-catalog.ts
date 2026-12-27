// The base catalog as the operators keep it (RF-BKO-CATBASE-*, RN-BKO-CATBASE-002 to -008; ADR-0046). An item has the
// fields and the checks of a food, plus where it came from, its state and the seal. Every change makes a new version and
// an entry in the item's history; nothing is ever deleted.
import { DomainError } from '@mfp/service-kit/errors';
import {
  BRAND_MAX,
  NAME_MAX,
  checkAllergens,
  checkBarcode,
  checkCategory,
  checkMeasures,
  checkNutrients,
  checkPer100,
  cleanText,
  foodValuesOf,
  round1,
  round2,
  scaleNutrients,
  servingToPer100,
  type DescribedFood,
  type FoodState,
  type FoodValues,
  type Macros,
  type MeasureInput,
} from './food.ts';

/** RN-BKO-CATBASE-002: where an item came from. */
export type BaseOrigin = 'usda' | 'open-food-facts' | 'reviewed-suggestion' | 'team';
/** What happened to the item, as `EVT-BaseFoodChanged` says it. */
export type BaseChangeKind = 'created' | 'updated' | 'deactivated' | 'reactivated' | 'verified';
export type OperatorChannel = 'web' | 'api' | 'mcp';

/** The item as stored: the load's artifact and the operators write the same shape. */
export interface BaseItem extends FoodValues {
  readonly foodId: string;
  readonly active: boolean;
  readonly verified: boolean;
  /** The pt-BR name the load translated from `name` (ADR-0075 option D); `translation` says how. */
  readonly names?: { readonly 'pt-BR'?: string } | undefined;
  readonly translation?: string | undefined;
  /** Dataset of the load (`usda-foundation`), or the origin given by an operator. */
  readonly source?: string | undefined;
}

export interface StoredBaseItem {
  readonly item: BaseItem;
  /** An item no operator has touched is in version 1. */
  readonly version: number;
  /** Version of the load that wrote the item last: a load makes no new version of the item, and a write must notice it. */
  readonly loadVersion?: string | undefined;
  readonly loadedAt?: string | undefined;
}

export interface BaseItemChanges {
  readonly name?: string | undefined;
  readonly brand?: string | null | undefined;
  readonly barcode?: string | null | undefined;
  readonly state?: FoodState | undefined;
  readonly category?: string | undefined;
  readonly basis?: { readonly kind: 'per100' | 'perServing'; readonly servingAmount?: number | undefined } | undefined;
  readonly values?: Macros | undefined;
  readonly nutrients?: Readonly<Record<string, number>> | undefined;
  readonly measures?: ReadonlyArray<MeasureInput> | undefined;
  readonly allergens?: ReadonlyArray<string> | undefined;
  readonly notForDiets?: ReadonlyArray<string> | undefined;
  readonly status?: 'active' | 'inactive' | undefined;
}

/** The names of the measures the load brings go up to here (`mapeamento.ts`); a family's own measure keeps its 40. */
const BASE_MEASURE_NAME_MAX = 60;

/** One field of a change, with the names of the management contract. */
export interface FieldChange {
  readonly field: string;
  readonly before: unknown;
  readonly after: unknown;
}

/** Who changed the catalog, and why (RN-BKO-CATBASE-008). */
export interface Authorship {
  readonly operatorId: string;
  readonly operatorName: string;
  readonly channel: OperatorChannel;
  readonly reason: string;
  readonly batchId: string | null;
}

/** Entry of an item's history. `previous` is what an undo goes back to; `null` when the entry created the item. */
export interface HistoryEntry extends Authorship {
  readonly foodId: string;
  readonly version: number;
  readonly at: string;
  readonly change: BaseChangeKind;
  readonly changes: ReadonlyArray<FieldChange>;
  readonly previous: BaseItem | null;
}

export interface ItemRevision {
  readonly item: BaseItem;
  readonly change: BaseChangeKind;
  readonly changes: ReadonlyArray<FieldChange>;
}

const invalid = (code: string, message: string): never => {
  throw new DomainError(code, message);
};

const MACROS = ['kcal', 'proteinG', 'carbsG', 'fatG'] as const;

type Nutrients = Readonly<Record<string, number>>;

/** The load keeps more decimals than the operators see: a value sent back as it was shown is not a change. */
const keepUnchanged = (stored: Macros, given: Macros): Macros => {
  const value = (macro: (typeof MACROS)[number]) => (round1(stored[macro]) === given[macro] ? stored[macro] : given[macro]);
  return { kcal: value('kcal'), proteinG: value('proteinG'), carbsG: value('carbsG'), fatG: value('fatG') };
};

const keepUnchangedNutrients = (stored: Nutrients, given: Nutrients): Nutrients =>
  Object.fromEntries(Object.entries(given).map(([id, value]) => [id, stored[id] !== undefined && round2(stored[id]) === value ? stored[id] : value]));

/** The values given for 100 g (or mL) or for the label's serving, as the item keeps them: per 100. */
const valuesPer100 = (item: BaseItem, changes: BaseItemChanges, keepsNutrients: boolean): Pick<BaseItem, 'per100' | 'nutrientsPer100'> => {
  const perServing = changes.basis?.kind === 'perServing';
  const serving = changes.basis?.servingAmount ?? 0;
  if (perServing && !(serving > 0)) invalid('invalid-serving', 'The label serving must be greater than 0.');
  const { values, nutrients } = changes;
  return {
    per100: values ? keepUnchanged(item.per100, checkPer100(perServing ? servingToPer100(values, serving) : values)) : item.per100,
    nutrientsPer100: nutrients
      ? { ...(keepsNutrients ? item.nutrientsPer100 : {}), ...keepUnchangedNutrients(item.nutrientsPer100, checkNutrients(perServing ? scaleNutrients(nutrients, 100 / serving) : nutrients)) }
      : item.nutrientsPer100,
  };
};

/** What a person sees change: one entry per field, one per value. */
export function differences(before: BaseItem, after: BaseItem): FieldChange[] {
  const out: FieldChange[] = [];
  const compare = (field: string, a: unknown, b: unknown) => {
    if (JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)) out.push({ field, before: a ?? null, after: b ?? null });
  };
  for (const field of ['name', 'brand', 'barcode', 'state', 'category'] as const) compare(field, before[field], after[field]);
  for (const macro of MACROS) compare(`values.${macro}`, round1(before.per100[macro]), round1(after.per100[macro]));
  for (const id of [...new Set([...Object.keys(before.nutrientsPer100), ...Object.keys(after.nutrientsPer100)])].sort()) {
    compare(`nutrients.${id}`, before.nutrientsPer100[id], after.nutrientsPer100[id]);
  }
  const measures = (item: BaseItem) => item.measures.map(({ kind, name, baseAmount }) => ({ kind, ...(name ? { name } : {}), baseAmount }));
  compare('measures', measures(before), measures(after));
  compare('allergens', [...before.allergens].sort(), [...after.allergens].sort());
  compare('notForDiets', [...before.notForDiets].sort(), [...after.notForDiets].sort());
  compare('status', before.active ? 'active' : 'inactive', after.active ? 'active' : 'inactive');
  compare('verified', before.verified, after.verified);
  return out;
}

const isNutritional = ({ field }: FieldChange): boolean => field.startsWith('values.') || field.startsWith('nutrients.');

const kindOf = (changes: ReadonlyArray<FieldChange>, after: BaseItem): BaseChangeKind => {
  const [only, ...others] = changes;
  if (others.length === 0 && only?.field === 'status') return after.active ? 'reactivated' : 'deactivated';
  if (others.length === 0 && only?.field === 'verified' && after.verified) return 'verified';
  return 'updated';
};

/**
 * RF-BKO-CATBASE-005: a correction. A new nutritional value drops the seal, unless the operator checked the label, which
 * gives it (RN-BKO-CATBASE-004, -007). `undefined` when nothing changes. `keepsNutrients`: the nutrients that `changes`
 * does not name stay, instead of leaving the item. `previous`: the item before its last change, whose name comes back
 * with its translation, however long it is.
 */
export function reviseItem(item: BaseItem, changes: BaseItemChanges, labelChecked: boolean, nextId: () => string, keepsNutrients = false, previous?: BaseItem): ItemRevision | undefined {
  const renamed = changes.name !== undefined && changes.name !== item.name;
  const comesBack = renamed && changes.name === previous?.name;
  const measures = changes.measures ? checkMeasures(changes.measures, nextId, BASE_MEASURE_NAME_MAX) : item.measures;
  const keepsDefault = measures.some((m) => m.measureId === item.defaultMeasureId);
  const edited: { -readonly [Field in keyof BaseItem]: BaseItem[Field] } = {
    ...item,
    ...valuesPer100(item, changes, keepsNutrients),
    // The names of the load go past the limit of a new one: sent back as it is, the name is not a change (DEC-1431).
    name: !renamed ? item.name : comesBack ? previous.name : cleanText(changes.name, NAME_MAX, 'invalid-food-name', 'The food name'),
    brand: changes.brand == null ? (changes.brand === null ? null : item.brand) : cleanText(changes.brand, BRAND_MAX, 'invalid-brand', 'The brand'),
    barcode: changes.barcode === undefined ? item.barcode : checkBarcode(changes.barcode),
    state: changes.state ?? item.state,
    category: changes.category === undefined ? item.category : checkCategory(changes.category),
    measures,
    defaultMeasureId: keepsDefault ? item.defaultMeasureId : ((measures.find((m) => m.kind === 'serving') ?? measures[0])?.measureId ?? null),
    ...checkAllergens(changes.allergens ?? item.allergens, changes.notForDiets ?? item.notForDiets),
    active: changes.status === undefined ? item.active : changes.status === 'active',
  };
  // A translation of the old name would hide the new one from the families in pt-BR (DEC-1426).
  if (edited.name !== item.name) {
    delete edited.names;
    delete edited.translation;
    if (comesBack && previous.names) edited.names = previous.names;
    if (comesBack && previous.translation) edited.translation = previous.translation;
  }
  const losesSeal = differences(item, edited).some(isNutritional);
  return revisionTo(item, { ...edited, verified: labelChecked || (item.verified && !losesSeal) });
}

/** The change that takes the item to `next`; `undefined` when they are the same. */
export function revisionTo(item: BaseItem, next: BaseItem): ItemRevision | undefined {
  const changes = differences(item, next);
  return changes.length === 0 ? undefined : { item: next, change: kindOf(changes, next), changes };
}

/** An item an operator adds. It comes without the seal (RN-BKO-CATBASE-007). */
export function createItem(food: DescribedFood, origin: BaseOrigin, active: boolean, nextId: () => string): ItemRevision {
  const item: BaseItem = { foodId: nextId(), ...foodValuesOf(food, nextId, BASE_MEASURE_NAME_MAX), active, verified: false, source: origin };
  return { item, change: 'created', changes: [] };
}
