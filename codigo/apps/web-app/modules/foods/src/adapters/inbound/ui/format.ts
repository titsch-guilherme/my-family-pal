// Numbers, units and reference names of the food screens, in the UI language (`<html lang>`, RNF-I18N-001).

import { uiLocale } from '@mfp/web-navigation';
import type { FoodDetail, FoodSummary, Measure, MenuMealGroup } from '../../../domain/food.ts';
import { ALLERGENS, CATEGORIES, DIETS, MEASURE_KINDS, NUTRIENTS, RESTRICTIONS } from '../../../domain/reference-names.generated.ts';
import { foodSystem, foodUnitLabel, shownAmount } from './food-units.ts';
import { t } from './texts.ts';

const lang = () => uiLocale();

/** Up to `digits` decimals, no trailing zeros ("2,5", "28", "0,3"). */
export const num = (value: number, digits = 1) => new Intl.NumberFormat(lang(), { maximumFractionDigits: digits }).format(value);

/** A quantity as its field shows it: as `num`, without the thousands separator, which the field would read back as a decimal ("1.250" as 1,25). */
export const fieldQuantity = (value: number) => new Intl.NumberFormat(lang(), { maximumFractionDigits: 2, useGrouping: false }).format(value);

/** Grams on a list or legend: whole grams from 1 g, one decimal below ("25 g", "0,3 g"). */
export const grams = (value: number) => num(value, Math.abs(value) < 1 && value !== 0 ? 1 : 0);

export const percent = (value: number) => new Intl.NumberFormat(lang(), { style: 'percent', maximumFractionDigits: 0 }).format(value / 100);

const nameIn = (list: ReadonlyArray<{ id: string; 'pt-BR': string; 'en-US': string }>, id: string | null | undefined) => {
  const item = list.find((i) => i.id === id);
  return item ? item[lang()] : (id ?? '');
};

export const categoryName = (id: string | null | undefined) => nameIn(CATEGORIES, id);
export const allergenName = (id: string) => nameIn(ALLERGENS, id);
export const dietName = (id: string) => nameIn(DIETS, id);
export const restrictionName = (id: string) => nameIn(RESTRICTIONS, id);
export const nutrientName = (id: string) => nameIn(NUTRIENTS, id);
/** The kind a food gets by default is "porção", as in the screens, and not the "Porção padrão" of the catalog (DIV-2224). */
export const measureKindName = (id: string) => (id === 'serving' ? t.nutrition.serving : nameIn(MEASURE_KINDS, id));
export const nutrientUnit = (id: string) => NUTRIENTS.find((n) => n.id === id)?.unit ?? 'g';
export const nutrientParent = (id: string): string | null => NUTRIENTS.find((n) => n.id === id)?.parent ?? null;

export const categoryOptions = () => CATEGORIES.map((c) => ({ value: c.id, label: c[lang()] }));

/** "unidade", "copo": the measure's own name, else the kind's name in lower case. */
export const measureName = (m: Pick<Measure, 'kind' | 'name'>) => m.name ?? measureKindName(m.kind).toLocaleLowerCase(lang());

/** "Café da manhã", "Almoço e jantar" or "Lanches": the groups of the meals a food can enter in the menu. */
export const menuGroupName = (group: MenuMealGroup) => ({ breakfast: t.nutrition.breakfast, lunchAndDinner: t.recipes.lunchAndDinner, snacks: t.recipes.snacks })[group];

export const unitOf = (food: Pick<FoodDetail, 'state'> | Pick<FoodSummary, 'baseUnit'>) =>
  ('state' in food ? food.state === 'liquid' : food.baseUnit === 'mL') ? 'mL' : 'g';

/** A food amount in the unit of the preferences: "250 g", or "8,8 oz" in US (RN-ALI-ALIMENTO-011). */
export const amount = (value: number, unit: string) =>
  unit === 'g' || unit === 'mL'
    ? `${num(shownAmount(value, unit), foodSystem() === 'us' ? 1 : 2)} ${foodUnitLabel(unit)}`
    : `${num(value, 2)} ${unit}`;

/** The basis of the nutrient values, always 100 g or 100 mL: the nutrients keep the unit of the label. */
export const basis = (unit: 'g' | 'mL') => `${num(100, 0)} ${unit}`;

/** "3 nov" ("Nov 3") short date of an instant (`createdAt`, `changedAt`), in the UI language and the time zone of the device, as the prototypes write it. */
export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short' })
    .formatToParts(new Date(iso))
    .filter((p) => p.type === 'day' || p.type === 'month')
    .map((p) => p.value.replace('.', ''))
    .join(' ');

/** Allergen names joined as a sentence ("leite e ovo"). */
export const joinNames = (names: readonly string[]) => new Intl.ListFormat(lang(), { style: 'long', type: 'conjunction' }).format(names);

/** The items of a meal by name: up to three, or two and how many are left (RN-ALI-CARDAPIO-026 d). */
export function plateName(names: readonly string[]): string {
  const inside = names.map((name, i) => (i > 0 && lang() === 'pt-BR' && !/^\p{Lu}{2}/u.test(name) ? name.charAt(0).toLocaleLowerCase(lang()) + name.slice(1) : name));
  return inside.length > 3 ? t.menu.plateMore(inside[0]!, inside[1]!, String(inside.length - 2)) : joinNames(inside);
}

export const lower = (text: string) => text.toLocaleLowerCase(lang());

/** Calories of `base` g (or mL) of a food stored per 100. */
export const scaleKcal = (food: { readonly per100: { readonly kcal: number } }, base: number) => num((food.per100.kcal * base) / 100, 0);
