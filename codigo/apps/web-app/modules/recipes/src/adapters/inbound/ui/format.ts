// Numbers, units and reference names of the recipe screens, in the UI language (`<html lang>`, RNF-I18N-001).

import { uiLocale } from '@mfp/web-navigation';
import { groupsOfMeals, type MealGroup, type Meal, type Measure, type RecipeIngredient } from '../../../domain/recipe.ts';
import { ALLERGENS, MEASURE_KINDS, NUTRIENTS, RESTRICTIONS, UNIVERSAL_MEASURES } from '../../../domain/reference-names.generated.ts';
import { t } from './texts.ts';
import { foodSystem, foodUnitLabel, plainMeasureBase, plainMeasureName, shownAmount } from './food-units.ts';

const lang = () => uiLocale();

export const num = (value: number, digits = 1) => new Intl.NumberFormat(lang(), { maximumFractionDigits: digits }).format(value);

/** A quantity as its field shows it: as `num`, without the thousands separator, which the field would read back as a decimal ("1.250" as 1,25). */
export const fieldQuantity = (value: number) => new Intl.NumberFormat(lang(), { maximumFractionDigits: 2, useGrouping: false }).format(value);
export const kcal = (value: number) => num(value, 0);
/** Whole grams from 1 g, one decimal below ("25 g", "0,3 g"). */
export const grams = (value: number) => num(value, Math.abs(value) < 1 && value !== 0 ? 1 : 0);
export const percent = (value: number) => new Intl.NumberFormat(lang(), { style: 'percent', maximumFractionDigits: 0 }).format(value / 100);
export const lower = (text: string) => text.toLocaleLowerCase(lang());

const nameIn = (list: ReadonlyArray<{ id: string; 'pt-BR': string; 'en-US': string }>, id: string) => list.find((i) => i.id === id)?.[lang()] ?? id;
export const allergenName = (id: string) => nameIn(ALLERGENS, id);
export const restrictionName = (id: string) => nameIn(RESTRICTIONS, id);
export const nutrientName = (id: string) => nameIn(NUTRIENTS, id);
export const nutrientUnit = (id: string) => NUTRIENTS.find((n) => n.id === id)?.unit ?? 'g';
export const nutrientParent = (id: string): string | null => NUTRIENTS.find((n) => n.id === id)?.parent ?? null;
export const NUTRIENT_ORDER: readonly string[] = NUTRIENTS.map((n) => n.id);

export const groupName = (group: MealGroup) => (group === 'breakfast' ? t.nutrition.breakfast : group === 'lunchAndDinner' ? t.recipes.lunchAndDinner : t.recipes.snacks);
/** "Almoço e jantar, Lanches". */
export const mealsText = (meals: readonly Meal[]) => new Intl.ListFormat(lang(), { style: 'long', type: 'conjunction' }).format(groupsOfMeals(meals).map(groupName));

/** "40 min", "3 h", "1 h 30 min". */
export function prepText(minutes: number): string {
  if (minutes < 60) return t.recipes.minutes(String(minutes));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? t.recipes.hours(String(h)) : t.recipes.hoursMinutes(String(h), String(m));
}

/** Plural of a measure in the UI language ("fatia" → "fatias", "porção" → "porções"), as in the diary and the menu (DIV-2034). */
function plural(name: string): string {
  const [first = '', ...rest] = name.split(' ');
  if (lang() === 'en-US') return /^(small|medium|large|custom)$|s$/.test(name) || (rest.length > 0 && !/^(fluid ounce|standard serving)$/.test(name)) ? name : `${name}s`;
  // "colheres de sopa", "porções padrão": the first word takes the plural; in "onças fluidas" the adjective agrees.
  if (rest[0] === 'de' || rest[0] === 'padrão') return [plural(first), ...rest].join(' ');
  if (rest[0] === 'fluida') return `${plural(first)} fluidas`;
  if (rest.length > 0 || /s$/.test(name)) return name;
  if (/ão$/.test(name)) return name.replace(/ão$/, 'ões');
  if (/[rz]$/.test(name)) return `${name}es`;
  return /l$/.test(name) ? name.replace(/l$/, 'is') : `${name}s`;
}

/**
 * A name the family made up takes the plural when it is a whole word ("3 escumadeiras", RF-ALI-DIARIO-006 C05); an
 * abbreviation ("un") or a phrase ("pote da vó") stays as written (DIV-2035).
 */
const wholeWord = (name: string) => (lang() === 'en-US' ? /^\p{L}{4,}$/u : /^\p{L}{3,}[aeiouáéíóúrzl]$/iu).test(name);

/** Name of a measure in a line: "g", "mL", "xícara", "colheres de sopa"; universal ones by their catalog name. */
export function measureLabel(measureName: string | undefined, quantity: number): string {
  if (!measureName) return '';
  // The language decides where the plural starts: 2 in pt-BR, anything but 1 in en-US (DIV-215).
  const many = new Intl.PluralRules(lang()).select(quantity) !== 'one';
  const universal = UNIVERSAL_MEASURES.find((m) => m.id === measureName);
  const plain = plainMeasureBase(universal?.id);
  if (plain) return foodUnitLabel(plain);
  const kind = MEASURE_KINDS.find((k) => k.id === measureName);
  const name = universal ? lower(universal[lang()]) : kind ? lower(kind[lang()]) : measureName;
  const known = [...UNIVERSAL_MEASURES, ...MEASURE_KINDS].some((m) => lower(m[lang()]) === lower(name));
  return many && (known || wholeWord(name)) ? plural(name) : name;
}

/** A food amount kept in g or mL, in the unit of the preferences: "185 g", or "6,5 oz" in US (RN-ALI-ALIMENTO-011). */
export const foodAmount = (value: number, base: 'g' | 'mL', digits = 1) =>
  `${num(shownAmount(value, base), foodSystem() === 'us' ? 1 : digits)} ${foodUnitLabel(base)}`;

/** "500 g", "1 xícara · 185 g", "0,5 colher de sopa (7,5 mL)" style line of an ingredient; oz and fl oz in US. */
export function ingredientMeta(i: Pick<RecipeIngredient, 'quantity' | 'measureName' | 'baseAmount' | 'baseUnit'>): string {
  const plain = plainMeasureBase(i.measureName);
  if (plain) return foodAmount(i.quantity, plain, 2);
  const main = `${num(i.quantity, 2)} ${measureLabel(i.measureName, i.quantity)}`.trim();
  if (i.baseAmount === undefined) return main;
  return `${main} · ${foodAmount(i.baseAmount, i.baseUnit ?? 'g')}`;
}

/** "mililitros", "xícara (240 mL)", "garrafa (200 mL)". */
export function measureOption(m: Measure, unit: 'g' | 'mL'): string {
  const universal = UNIVERSAL_MEASURES.find((u) => u.id === m.measureId);
  const plain = plainMeasureBase(m.measureId);
  if (plain) return plainMeasureName(plain, lower(universal![lang()]));
  const name = universal ? lower(universal[lang()]) : (m.name ?? lower(MEASURE_KINDS.find((k) => k.id === m.kind)?.[lang()] ?? m.kind));
  return `${name} (${foodAmount(m.baseAmount, unit, 2)})`;
}

/** Measures of a food for an ingredient: its own, then the universal ones of its unit (RF-ALI-RECEITA-008 C02). */
export function ingredientMeasures(food: { readonly state: 'solid' | 'liquid'; readonly measures: readonly Measure[] }): Measure[] {
  const unit = food.state === 'liquid' ? 'mL' : 'g';
  const universal = UNIVERSAL_MEASURES.filter((m) => m.unit === unit).map((m): Measure => ({ measureId: m.id, kind: 'custom', name: m.id, baseAmount: m.baseAmount }));
  const base = universal.filter((m) => m.measureId === 'gram' || m.measureId === 'milliliter');
  return [...base, ...food.measures, ...universal.filter((m) => !base.includes(m))];
}

const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const shortMonth = (date: string) => new Intl.DateTimeFormat(lang(), { month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)).replace('.', '');
const longMonth = (date: string) => new Intl.DateTimeFormat(lang(), { month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
/**
 * The weeks in a sentence, month spelled out as the menu's sentences: "7 a 13 de dezembro", or "30 de novembro a 6 de
 * dezembro"; several weeks joined as a list.
 */
export function weeksText(weekStarts: readonly string[]): string {
  const one = (start: string) => {
    const end = addDays(start, 6);
    const d = (x: string) => String(Number(x.slice(8)));
    return start.slice(5, 7) === end.slice(5, 7) ? t.menu.rangeSameMonth(d(start), d(end), longMonth(end)) : t.menu.rangeTwoMonths(d(start), longMonth(start), d(end), longMonth(end));
  };
  return new Intl.ListFormat(lang(), { type: 'conjunction' }).format(weekStarts.map(one));
}
