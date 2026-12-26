// Words and numbers of the menu screens in the UI language: meal and day names, the week range, servings, the
// macro bar and the service's warning codes (DEC-104).

import type { Macro } from '@mfp/ui';
import { effectiveUnits, fromSi, getMemberPreferences, shownFood, storedFood, uiLocale, withoutThousands } from '@mfp/web-navigation';
import { addDays, AMOUNT_MAX, daysBetween, parseAmount, parseWarning, type FlexibleIngredient, type FoodServing, type Macros, type Meal, type MenuWarning, type Member } from '../../../domain/menu.ts';
import { ALLERGENS, DIETS, MEASURE_KINDS, RESTRICTIONS, UNIVERSAL_MEASURES } from '../../../domain/reference-names.generated.ts';
import type { ShoppingAmount } from '../../../domain/shopping.ts';
import { t } from './texts.ts';

const lang = () => uiLocale();
const at = (date: string) => new Date(`${date}T12:00:00Z`);
const fmt = (date: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang(), { ...options, timeZone: 'UTC' }).format(at(date));
const capital = (s: string) => s.charAt(0).toLocaleUpperCase(lang()) + s.slice(1);
const nameIn = (list: ReadonlyArray<{ id: string; 'pt-BR': string; 'en-US': string }>, id: string) => list.find((x) => x.id === id)?.[lang() === 'en-US' ? 'en-US' : 'pt-BR'] ?? id;

export const mealName = (meal: Meal): string =>
  ({ breakfast: t.nutrition.breakfast, lunch: t.nutrition.lunch, afternoon_snack: t.nutrition.afternoonSnack, dinner: t.nutrition.dinner, late_snack: t.nutrition.lateSnack })[meal];
/** Meal name inside a sentence ("o almoço"): lower case in pt-BR, as written in en-US. */
export const mealInText = (meal: Meal) => (lang() === 'en-US' ? mealName(meal).toLocaleLowerCase('en-US') : mealName(meal).toLocaleLowerCase('pt-BR'));

export const num = (value: number, digits = 2) => new Intl.NumberFormat(lang(), { maximumFractionDigits: digits }).format(value);
export const kcalText = (value: number) => num(Math.round(value), 0);

/** "Seg 7" (day chip). */
export const dayChip = (date: string) => `${capital(fmt(date, { weekday: 'short' }).replace('.', '').replace('-feira', ''))} ${Number(date.slice(8))}`;
/** "Sábado, 12" (day group, the adjust note and the repeat list). */
export const dayLong = (date: string) => t.menu.dayGroup(capital(fmt(date, { weekday: 'long' }).replace('-feira', '')), String(Number(date.slice(8))));
/** "terça" (inside a sentence). */
export const weekdayInText = (date: string) => fmt(date, { weekday: 'long' }).replace('-feira', '').toLocaleLowerCase(lang());
const month = (date: string, form: 'long' | 'short') => fmt(date, { month: form }).replace('.', '');

/** "7 a 13 de dezembro" or "30 de novembro a 6 de dezembro". */
export function weekRange(weekStart: string): string {
  const end = addDays(weekStart, 6);
  const d = (x: string) => String(Number(x.slice(8)));
  return weekStart.slice(5, 7) === end.slice(5, 7)
    ? t.menu.rangeSameMonth(d(weekStart), d(end), month(end, 'long'))
    : t.menu.rangeTwoMonths(d(weekStart), month(weekStart, 'long'), d(end), month(end, 'long'));
}
/** "14 a 20 dez" or "30 nov a 6 dez" (sheet titles and snackbars). */
export function weekRangeShort(weekStart: string): string {
  const end = addDays(weekStart, 6);
  const d = (x: string) => String(Number(x.slice(8)));
  return weekStart.slice(5, 7) === end.slice(5, 7)
    ? t.menu.rangeShortSameMonth(d(weekStart), d(end), month(end, 'short'))
    : t.menu.rangeShortTwoMonths(d(weekStart), month(weekStart, 'short'), d(end), month(end, 'short'));
}

/** "Hoje", "Amanhã", "Esta semana"… */
export function relativeDay(date: string, today: string): string | null {
  const diff = daysBetween(today, date);
  return diff === 0 ? t.nutrition.today : diff === 1 ? t.nutrition.tomorrow : diff === -1 ? t.nutrition.yesterday : null;
}

export const servingText = (servings: number) => num(servings);
// The language decides where the plural starts: 2 in pt-BR ("1,5 porção"; DIV-215), anything but 1 in en-US.
export const servingUnit = (servings: number) => (new Intl.PluralRules(uiLocale()).select(servings) === 'one' ? t.nutrition.serving : t.nutrition.servings);

/**
 * A name the family made up takes the plural when it is a whole word ("3 escumadeiras", RF-ALI-DIARIO-006 C05); an
 * abbreviation ("un") or a phrase ("pote da vó") stays as written (DIV-2035).
 */
const wholeWord = (name: string) => (lang() === 'en-US' ? /^\p{L}{4,}$/u : /^\p{L}{3,}[aeiouáéíóúrzl]$/iu).test(name);

/** "2 fatias", "3 escumadeiras", "2 un": a kind or a universal measure comes as an id, in the language of the app; a measure of the food has its own name. */
function measureText(quantity: number, measureName: string): string {
  const measures = [...MEASURE_KINDS, ...UNIVERSAL_MEASURES].map((m) => ({ id: m.id as string, name: m[lang()].toLocaleLowerCase(lang()) }));
  const name = measures.find((m) => m.id === measureName)?.name ?? measureName;
  const known = measures.some((m) => m.name === name.toLocaleLowerCase(lang()));
  const many = new Intl.PluralRules(lang()).select(quantity) !== 'one';
  return `${num(quantity)} ${many && (known || wholeWord(name)) ? plural(name) : name}`;
}

/** One serving of a food of the menu: "1 xícara", "2 fatias", or "100 g" ("3,5 oz") in the units of the preferences. */
export function foodPortion({ quantity, measureName }: FoodServing): string {
  const base = measureName === 'gram' ? 'g' : measureName === 'milliliter' ? 'mL' : null;
  if (base) {
    const { food } = effectiveUnits(getMemberPreferences().preferences.units?.value ?? null, lang());
    const unit = food === 'us' ? (base === 'mL' ? t.nutrition.unitFlOz : t.nutrition.unitOz) : base;
    return `${num(shownFood(quantity, food, base), food === 'us' ? 1 : 2)} ${unit}`;
  }
  return measureText(quantity, measureName);
}

const foodSystem = () => effectiveUnits(getMemberPreferences().preferences.units?.value ?? null, lang()).food;

/** Amount of a flexible ingredient without its unit, as its field shows it: "46", or "1,6" in oz. Without the thousands
 * separator, which the field would read back as a decimal ("1.250" as 1,25). */
export const ingredientQuantity = (value: number, unit: 'g' | 'mL'): string =>
  new Intl.NumberFormat(lang(), { maximumFractionDigits: foodSystem() === 'us' ? 1 : 0, useGrouping: false }).format(shownFood(value, foodSystem(), unit));
/** The amount typed for an ingredient, in g or mL; null when invalid. The limit is what the service stores: 400 oz fits the field and does not fit it. */
export function typedIngredient(text: string, unit: 'g' | 'mL'): number | null {
  const typed = parseAmount(withoutThousands(text));
  const stored = typed === null ? null : storedFood(typed, foodSystem(), unit);
  return stored !== null && stored <= AMOUNT_MAX ? stored : null;
}
/** "46 g", "1,6 oz". */
export const ingredientAmount = (value: number, unit: 'g' | 'mL'): string =>
  `${ingredientQuantity(value, unit)} ${foodSystem() === 'us' ? (unit === 'mL' ? t.nutrition.unitFlOz : t.nutrition.unitOz) : unit}`;
/** "gramas", "mililitros", "onças". */
export const ingredientUnitName = (unit: 'g' | 'mL'): string =>
  foodSystem() === 'us' ? (unit === 'mL' ? t.nutrition.fluidOunces : t.nutrition.ounces) : nameIn(UNIVERSAL_MEASURES, unit === 'mL' ? 'milliliter' : 'gram').toLocaleLowerCase(lang());

/** RN-ALI-CARDAPIO-018: "Para você: 60 g de arroz branco cru", only what differs from the recipe; `null` without any. */
export function ownAmounts(ingredients: ReadonlyArray<FlexibleIngredient>, memberId: string): string | null {
  const own = ingredients.flatMap((i) => {
    const mine = i.members.find((m) => m.memberId === memberId);
    return mine?.adjusted ? [t.menu.amountOfFood(ingredientAmount(mine.amount, i.unit), i.name.charAt(0).toLocaleLowerCase(lang()) + i.name.slice(1))] : [];
  });
  return own.length > 0 ? t.menu.ownAmounts(listText(own)) : null;
}

/** Plural of a measure in the UI language ("grande" → "grandes", "porção" → "porções"); sizes and compound names stay as they are in en-US. */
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

/** Rounded up to a multiple of `step`; the noise of adding decimals does not count as more. */
const upTo = (value: number, step: number) => Math.ceil(value / step - 1e-6) * step;

/**
 * An amount easy to buy, always rounded up (RN-ALI-COMPRAS-006): "2 grandes", "325 g", "1,4 kg", or "30,9 oz" in the
 * units of the preferences.
 */
export function shoppingAmount({ value, unit, measure }: ShoppingAmount): string {
  if (measure) return measureText(upTo(measure.quantity, 1), measure.measureName);
  const { food } = effectiveUnits(getMemberPreferences().preferences.units?.value ?? null, lang());
  if (food === 'us') return `${num(upTo(fromSi(value, unit === 'mL' ? 'fl oz' : 'oz'), 0.1), 1)} ${unit === 'mL' ? t.nutrition.unitFlOz : t.nutrition.unitOz}`;
  const rounded = upTo(value, 5);
  return rounded < 1000 ? `${num(rounded)} ${unit}` : `${num(upTo(value / 1000, 0.01))} ${unit === 'mL' ? 'L' : 'kg'}`;
}

/** The bar of the meal card: share of the calories of protein, carbs and fat (as the prototype's aria-label). */
export function macroShares(m: Macros): { readonly macros: Macro[]; readonly label: string } {
  const p = m.proteinG * 4;
  const c = m.carbsG * 4;
  const f = m.fatG * 9;
  const total = p + c + f || 1;
  const pp = Math.round((p / total) * 100);
  const cp = Math.round((c / total) * 100);
  const fp = Math.max(0, 100 - pp - cp);
  return {
    macros: [
      { kind: 'proteina', label: `${t.nutrition.protein} ${pp}%`, grams: pp },
      { kind: 'carboidrato', label: `${t.nutrition.carbs} ${cp}%`, grams: cp },
      { kind: 'gordura', label: `${t.nutrition.fat} ${fp}%`, grams: fp },
    ],
    label: t.menu.macroBarLabel(String(pp), String(cp), String(fp)),
  };
}

export const macroName = (macro: 'kcal' | 'protein' | 'carbs' | 'fat') =>
  ({ kcal: t.nutrition.calories, protein: t.nutrition.protein, carbs: t.nutrition.carbs, fat: t.nutrition.fat })[macro].toLocaleLowerCase(lang());

/** "alergia a amendoim", "dieta vegetariana" of `restrictions:allergen:x,diet:y`. */
export function restrictionCodeName(code: string): string {
  const [kind, id = ''] = code.split(':');
  if (kind === 'allergen') return nameIn(ALLERGENS, id).toLocaleLowerCase(lang());
  if (kind === 'diet') return nameIn(DIETS, id).toLocaleLowerCase(lang());
  return code;
}

export const allergenName = (id: string) => nameIn(ALLERGENS, id).toLocaleLowerCase(lang());
export const dietName = (id: string) => nameIn(DIETS, id).toLocaleLowerCase(lang());

/** "e" / "and" list of the locale. */
export const listText = (items: ReadonlyArray<string>) => new Intl.ListFormat(lang(), { type: 'conjunction' }).format(items);

/** What the generator respects, per member (prototype Cardapio, `gerando`): "sem leite para Guilherme, dieta
 * vegetariana para Marina e sem amendoim para Lia". */
export const tableRestrictionsText = (
  members: ReadonlyArray<Member>,
  restrictions: ReadonlyArray<{ readonly memberId: string; readonly diet: string | null; readonly excludedAllergens: ReadonlyArray<string> }>,
) => {
  const parts = members.flatMap((m) => {
    const r = restrictions.find((x) => x.memberId === m.memberId);
    if (!r) return [];
    return [
      ...(r.excludedAllergens.length ? [t.menu.withoutFor(listText(r.excludedAllergens.map(allergenName)), m.displayName)] : []),
      ...(r.diet ? [t.menu.dietFor(dietName(r.diet), m.displayName)] : []),
    ];
  });
  return parts.length ? listText(parts) : t.menu.noRestrictionsAtTable;
};
export const restrictionName = (id: string) => nameIn(RESTRICTIONS, id).toLocaleLowerCase(lang());

export const nameOf = (member: Member, me: string) => (member.memberId === me ? t.nutrition.you : member.displayName);
/** Null for who left the family: only the id is known, and it is not shown (DIV-2121). */
export const memberName = (members: ReadonlyArray<Member>, memberId: string, me: string): string | null => {
  const member = members.find((m) => m.memberId === memberId);
  return member ? nameOf(member, me) : null;
};

/** One banner per kind of warning, the coverage ones grouped by member and macro (prototype Cardapio, `avisos`). */
export interface WarningView {
  readonly key: string;
  readonly title: string;
  readonly body: string;
  /** The service's codes the banner stands for, dismissed together (RN-ALI-CARDAPIO-015). */
  readonly codes: ReadonlyArray<string>;
  readonly targetOf?: string | undefined;
  readonly recipes?: boolean | undefined;
  /** "Gerar cardápio" again, over the draft (RN-ALI-MACRO-009). */
  readonly generate?: boolean | undefined;
}

/**
 * The banners in the order of RN-ALI-CARDAPIO-015: nobody has a target, target changed after the draft, empty meal, target not met (by day and member),
 * few recipes for the restrictions, few recipes to vary. Codes the app does not know are left out, and so are the
 * ones about someone who left the family (DIV-2121).
 */
export function warningViews(codes: ReadonlyArray<string>, members: ReadonlyArray<Member>, me: string): WarningView[] {
  const all = codes.flatMap((code) => {
    const warning = parseWarning(code);
    return warning ? [{ code, warning }] : [];
  });
  const of = <K extends MenuWarning['kind']>(kind: K) =>
    all.flatMap(({ code, warning }) => (warning.kind === kind ? [{ ...(warning as Extract<MenuWarning, { kind: K }>), code }] : []));
  const out: WarningView[] = [];
  const noTargets = of('no-targets');
  if (noTargets.length > 0) out.push({ key: 'no-targets', title: t.menu.noTargetsTitle, body: t.menu.noTargetsBody, codes: noTargets.map((w) => w.code) });
  for (const w of of('targets-changed')) {
    const name = memberName(members, w.memberId, '');
    if (name !== null) out.push({ key: w.code, title: t.menu.targetChangedTitle(name), body: t.menu.targetChangedBody, generate: true, codes: [w.code] });
  }
  for (const w of of('no-recipes')) out.push({ key: `no-recipes:${w.meal}`, title: t.menu.fewCompatibleRecipes, body: t.menu.noRecipesForMeal(mealInText(w.meal)), recipes: true, codes: [w.code] });

  const position = (memberId: string) => members.findIndex((m) => m.memberId === memberId);
  const coverage = new Map<string, ReturnType<typeof of<'coverage'>>>();
  for (const w of of('coverage').sort((a, b) => a.date.localeCompare(b.date) || position(a.memberId) - position(b.memberId))) {
    const key = `${w.memberId}:${w.macro}`;
    coverage.set(key, [...(coverage.get(key) ?? []), w]);
  }
  for (const [key, list] of coverage) {
    const first = list[0]!;
    const name = memberName(members, first.memberId, '');
    if (name === null) continue;
    out.push({
      key: `coverage:${key}`,
      title: t.menu.targetNotMetTitle(macroName(first.macro), name),
      body: [
        t.menu.targetNotMetBody(macroName(first.macro), name, String(Math.round(first.percent)), dayLong(first.date)),
        list.length > 1 ? t.menu.moreDaysNotMet(String(list.length - 1)) : null,
        t.menu.targetNotMetHint,
      ].filter(Boolean).join(' '),
      targetOf: first.memberId === me ? undefined : first.memberId,
      recipes: true,
      codes: list.map((w) => w.code),
    });
  }
  for (const w of of('restrictions')) out.push({ key: 'restrictions', title: t.menu.fewCompatibleRecipes, body: t.menu.restrictionsLimited(w.codes.map(restrictionCodeName).join(', ')), recipes: true, codes: [w.code] });
  const repeated = of('repeated-recipes');
  if (repeated.length > 0) out.push({ key: 'repeated', title: t.menu.fewCompatibleRecipes, body: t.menu.repeatedRecipes, recipes: true, codes: repeated.map((w) => w.code) });
  return out;
}
