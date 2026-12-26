// Words and numbers of the diary screens in the UI language: meal names, the day title, an entry's line, the
// restriction warnings (the service sends codes) and the summary values (RN-ALI-DIARIO-003).

import { uiLocale } from '@mfp/web-navigation';
import { effectiveKcal, type DiaryEntry, type FoodDiary, type Meal, type PlannedMeal, type Targets } from '../../../../domain/diary.ts';
import { round2, type Macros } from '../../../../domain/food.ts';
import { MEASURE_KINDS, UNIVERSAL_MEASURES } from '../../../../domain/reference-names.generated.ts';
import { allergenName, amount, dietName, lower, num } from '../format.ts';
import { foodUnitLabel, plainMeasureBase, shownAmount } from '../food-units.ts';
import { t } from '../texts.ts';

const lang = () => uiLocale();

export const mealName = (meal: Meal): string =>
  ({ breakfast: t.nutrition.breakfast, lunch: t.nutrition.lunch, afternoon_snack: t.nutrition.afternoonSnack, dinner: t.nutrition.dinner, late_snack: t.nutrition.lateSnack })[meal];

/** Whole kilocalories with the thousands separator ("1.247"). */
export const kcal = (value: number) => num(Math.round(value), 0);

/** "Hoje", "Ontem", "Amanhã" or the weekday ("Quinta"), and the long date under it ("sábado, 12 de dezembro"). */
export function dayTitle(date: string, today: string): { title: string; subtitle: string } {
  const d = new Date(`${date}T12:00:00Z`);
  const long = new Intl.DateTimeFormat(lang(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d);
  const diff = Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
  const named = diff === 0 ? t.nutrition.today : diff === -1 ? t.nutrition.yesterday : diff === 1 ? t.nutrition.tomorrow : null;
  if (named) return { title: named, subtitle: long };
  const weekday = new Intl.DateTimeFormat(lang(), { weekday: 'long', timeZone: 'UTC' }).format(d);
  return { title: weekday.charAt(0).toLocaleUpperCase(lang()) + weekday.slice(1), subtitle: long };
}

/** "Ontem" or "Quinta, 10 dez" (copy sources). */
export function shortDay(date: string, today: string): string {
  const named = dayTitle(date, today);
  if (named.title === t.nutrition.yesterday || named.title === t.nutrition.today) return named.title;
  const d = new Date(`${date}T12:00:00Z`);
  const text = new Intl.DateTimeFormat(lang(), { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d).replace('.', '');
  return text.charAt(0).toLocaleUpperCase(lang()) + text.slice(1).replace('-feira', '');
}

/** Hour of a record in the UI language ("7:42"). */
export const timeOf = (iso: string) => new Intl.DateTimeFormat(lang(), { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** Plural of a measure name in pt-BR or en-US ("fatia" → "fatias", "porção" → "porções"); compound names stay. */
function plural(name: string): string {
  // "colher de sopa" → "colheres de sopa" (prototype AdicionarAlimento: "3 colheres de sopa · 30 g").
  const [first, ...rest] = name.split(' ');
  if (first && rest[0] === 'de' && lang() === 'pt-BR') return [plural(first), ...rest].join(' ');
  // The fluid ounce is the compound measure of the catalog without "de": "2 onças fluidas", "2 fluid ounces" (DIV-2033).
  if (first && rest[0] === 'fluida') return `${plural(first)} fluidas`;
  if (first && rest[0] === 'ounce') return `${first} ounces`;
  if (rest.length > 0) return name;
  // A size is an adjective in English: "2 large", as in the shopping list.
  if (lang() === 'en-US') return /s$|^(small|medium|large|custom)$/.test(name) ? name : `${name}s`;
  if (/ão$/.test(name)) return name.replace(/ão$/, 'ões');
  if (/[rzs]$/.test(name)) return /s$/.test(name) ? name : `${name}es`;
  if (/l$/.test(name)) return name.replace(/l$/, 'is');
  return `${name}s`;
}

/**
 * A name the family made up takes the plural when it is a whole word ("3 escumadeiras", RF-ALI-DIARIO-006 C05); an
 * abbreviation ("un") or a phrase ("pote da vó") stays as written (DIV-2035).
 */
const wholeWord = (name: string) => (lang() === 'en-US' ? /^\p{L}{4,}$/u : /^\p{L}{3,}[aeiouáéíóúrzl]$/iu).test(name);

/** Name of the measure of an entry: the custom name, a kind ("fatia") or a universal one ("g", "xícara"). */
export function measureLabel(measureName: string | undefined, quantity: number | undefined): string {
  if (!measureName) return '';
  // The language decides where the plural starts: 2 in pt-BR ("1,5 porção", RF-ALI-DIARIO-005 C01; DIV-215), anything
  // but 1 in en-US ("1.5 servings").
  const many = quantity !== undefined && new Intl.PluralRules(lang()).select(quantity) !== 'one';
  if (measureName === 'serving') return many ? lower(t.nutrition.servings) : t.nutrition.serving;
  const kind = MEASURE_KINDS.find((k) => k.id === measureName);
  if (kind) {
    const name = lower(kind[lang()]);
    return many ? plural(name) : name;
  }
  const universal = UNIVERSAL_MEASURES.find((m) => m.id === measureName);
  const plain = plainMeasureBase(universal?.id);
  if (plain) return foodUnitLabel(plain);
  if (universal) return many ? plural(lower(universal[lang()])) : lower(universal[lang()]);
  // A food names its own measures; one written as a known measure ("colher de chá") takes the plural as it does (DIV-2032).
  const known = [...UNIVERSAL_MEASURES, ...MEASURE_KINDS].some((m) => lower(m[lang()]) === lower(measureName));
  return many && (known || wholeWord(measureName)) ? plural(measureName) : measureName;
}

/** "2 fatias · 100 g", "1 porção · do cardápio", "80 g"; nothing for quick calories. */
export function entryMeta(entry: Pick<DiaryEntry, 'kind' | 'quantity' | 'measureName' | 'baseAmount' | 'baseUnit' | 'fromMenu'>): string {
  if (entry.kind === 'quick') return '';
  const q = entry.quantity ?? 1;
  // An amount in grams or millilitres shows in the unit of the preferences ("80 g", "2,8 oz"; RN-ALI-ALIMENTO-011).
  const plain = plainMeasureBase(entry.measureName);
  const main = quantityText(q, entry.measureName);
  const parts = [main];
  if (entry.kind === 'planned' || entry.fromMenu) parts.push(t.diary.fromMenu);
  else if (entry.baseAmount !== undefined && !plain) parts.push(baseAmountText(entry.baseAmount, entry.baseUnit ?? 'g'));
  return parts.join(' · ');
}

/** "2 fatias", "80 g" or "2,8 oz": a quantity in its measure, grams and millilitres in the unit of the preferences. */
export function quantityText(q: number, measureName: string | undefined): string {
  const plain = plainMeasureBase(measureName);
  return plain ? amount(q, plain) : `${num(q, 2)} ${measureLabel(measureName, q)}`.trim();
}

/** The weight of a measure in a line, whole in g or mL, one decimal in oz or fl oz ("100 g", "3,5 oz"). */
export const baseAmountText = (value: number, base: 'g' | 'mL') => {
  const shown = shownAmount(value, base);
  return `${num(shown, foodUnitLabel(base) === base ? 0 : 1)} ${foodUnitLabel(base)}`;
};

/** Restriction warning of an entry, in words (codes `allergen:<id>` and `diet:<id>` from the service). */
export function warningText(code: string, memberName: string): string {
  const [kind, id = ''] = code.split(':');
  if (kind === 'allergen') return t.diary.allergyWarning(lower(allergenName(id)), memberName);
  if (kind === 'diet') return t.diary.dietWarning(lower(dietName(id)), memberName);
  return code;
}

/** Banner of a warned entry: "Paçoca: Contém amendoim, que está nas alergias de Lia. O aviso apareceu ao registrar…". */
export function warningNote(entryName: string, code: string, memberName: string): string {
  const [kind, id = ''] = code.split(':');
  if (kind === 'allergen') return t.diary.allergyNote(entryName, lower(allergenName(id)), memberName);
  return `${entryName}: ${warningText(code, memberName)}.`;
}

/** "1,25 porção" of the menu strip and the snackbar. */
export const servingsText = (portion: number) => `${num(portion, 2)} ${measureLabel('serving', portion)}`;

/** What the menu planned for the member: "1,25 porção" of a recipe, "2 xícaras" or "150 g" of a food. */
export const plannedPortion = (plan: Pick<PlannedMeal, 'serving'>, portion: number) =>
  plan.serving ? quantityText(round2(portion * plan.serving.quantity), plan.serving.measureName) : servingsText(portion);

/** The unit a planned item is typed in: "porção", the measure of a food ("xícara") or "porção (100 g)". */
export const plannedUnit = (plan: Pick<PlannedMeal, 'serving'>) =>
  !plan.serving ? t.nutrition.serving : plan.serving.quantity === 1 ? measureLabel(plan.serving.measureName, 1) : `${t.nutrition.serving} (${plannedPortion(plan, 1)})`;

export interface SummaryNumbers {
  readonly target: number | null;
  readonly consumed: number;
  readonly remaining: number | null;
  readonly over: boolean;
}

export function summaryNumbers(diary: Pick<FoodDiary, 'targets' | 'totals'>): SummaryNumbers {
  const target = effectiveKcal(diary.targets);
  const consumed = Math.round(diary.totals.kcal);
  const remaining = target === null ? null : target - consumed;
  return { target, consumed, remaining, over: remaining !== null && remaining < 0 };
}

export interface MacroLine {
  readonly kind: 'carbs' | 'protein' | 'fat';
  readonly label: string;
  readonly short: string;
  readonly consumed: number;
  readonly target: number;
}

/** One line per macro the target defines (RN-ALI-MACRO-002: a partial target shows only its macros). */
export function macroLines(targets: Targets | null, totals: Macros): MacroLine[] {
  if (!targets) return [];
  const rows: MacroLine[] = [];
  if (targets.carbsG !== null) rows.push({ kind: 'carbs', label: t.nutrition.carbs, short: t.nutrition.carbs.charAt(0), consumed: totals.carbsG, target: targets.carbsG });
  if (targets.proteinG !== null) rows.push({ kind: 'protein', label: t.nutrition.protein, short: t.nutrition.protein.charAt(0), consumed: totals.proteinG, target: targets.proteinG });
  if (targets.fatG !== null) rows.push({ kind: 'fat', label: t.nutrition.fat, short: t.nutrition.fat.charAt(0), consumed: totals.fatG, target: targets.fatG });
  return rows;
}

export const macroPercent = (m: MacroLine) => (m.target > 0 ? (m.consumed / m.target) * 100 : 0);
