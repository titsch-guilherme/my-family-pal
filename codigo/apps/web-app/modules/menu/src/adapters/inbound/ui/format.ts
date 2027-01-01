// Words and numbers of the menu screens in the UI language: meal and day names, the week range, servings, the
// macro bar and the service's warning codes (DEC-104).

import type { Macro } from '@mfp/ui';
import { effectiveUnits, fromSi, getMemberPreferences, shownFood, storedFood, uiLocale, withoutThousands } from '@mfp/web-navigation';
import { addDays, AMOUNT_MAX, daysBetween, MEALS, parseAmount, parseWarning, QUANTITY_MAX, servesMeal, weekPosition, type Dish, type FoodServing, type IngredientMeasure, type Macros, type Meal, type MenuItem, type MenuMeal, type MenuWarning, type Member, type PreviewItem, type PreviewMeal } from '../../../domain/menu.ts';
import { ALLERGENS, DIETS, MEASURE_KINDS, RESTRICTIONS, UNIVERSAL_MEASURES } from '../../../domain/reference-names.generated.ts';
import type { ShoppingAmount } from '../../../domain/shopping.ts';
import { pluralOf, takesPlural } from './measure-plural.ts';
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
/** "sábado, 12" (inside a sentence): lower case in pt-BR, as written in en-US. */
export const dayInText = (date: string) => t.menu.dayGroup(fmt(date, { weekday: 'long' }).replace('-feira', ''), String(Number(date.slice(8))));
/** "Sábado". */
export const weekdayName = (date: string) => capital(fmt(date, { weekday: 'long' }).replace('-feira', ''));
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

/** "Esta semana", "Próxima semana", or the week's days. */
export function weekTitle(weekStart: string, today: string) {
  const position = weekPosition(weekStart, today);
  if (position === 'current') return t.menu.thisWeek;
  if (position === 'next') return t.menu.nextWeek;
  if (position === 'past') return t.menu.pastWeek;
  return t.menu.weekOf(weekRangeShort(weekStart));
}

/** "Hoje", "Amanhã", "Esta semana"… */
export function relativeDay(date: string, today: string): string | null {
  const diff = daysBetween(today, date);
  return diff === 0 ? t.nutrition.today : diff === 1 ? t.nutrition.tomorrow : diff === -1 ? t.nutrition.yesterday : null;
}

export const servingText = (servings: number) => num(servings);
// The language decides where the plural starts: 2 in pt-BR ("1,5 porção"; DIV-215), anything but 1 in en-US.
export const servingUnit = (servings: number) => (new Intl.PluralRules(uiLocale()).select(servings) === 'one' ? t.nutrition.serving : t.nutrition.servings);

/** "2 fatias", "3 escumadeiras", "2 un": a kind or a universal measure comes as an id, in the language of the app; a measure of the food has its own name. */
function measureText(quantity: number, measureName: string): string {
  // The measure without a name is "porção", as in the foods and in the diary, and not the "Porção padrão" of the catalog (DIV-2224).
  if (measureName === 'serving') return `${num(quantity)} ${servingUnit(quantity)}`;
  const measures = [...MEASURE_KINDS, ...UNIVERSAL_MEASURES].map((m) => ({ id: m.id as string, name: m[lang()].toLocaleLowerCase(lang()) }));
  const name = measures.find((m) => m.id === measureName)?.name ?? measureName;
  const known = measures.some((m) => m.name === name.toLocaleLowerCase(lang()));
  const many = new Intl.PluralRules(lang()).select(quantity) !== 'one';
  return `${num(quantity)} ${many && (known || takesPlural(name, lang())) ? pluralOf(name, lang()) : name}`;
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
export function typedIngredient(text: string, unit: 'g' | 'mL', max = AMOUNT_MAX): number | null {
  const typed = parseAmount(withoutThousands(text));
  const stored = typed === null ? null : storedFood(typed, foodSystem(), unit);
  return stored !== null && stored <= max ? stored : null;
}
/** "46 g", "1,6 oz". */
export const ingredientAmount = (value: number, unit: 'g' | 'mL'): string =>
  `${ingredientQuantity(value, unit)} ${foodSystem() === 'us' ? (unit === 'mL' ? t.nutrition.unitFlOz : t.nutrition.unitOz) : unit}`;
/** "gramas", "mililitros", "onças". */
export const ingredientUnitName = (unit: 'g' | 'mL'): string =>
  foodSystem() === 'us' ? (unit === 'mL' ? t.nutrition.fluidOunces : t.nutrition.ounces) : nameIn(UNIVERSAL_MEASURES, unit === 'mL' ? 'milliliter' : 'gram').toLocaleLowerCase(lang());

export type Measured = { readonly unit: 'g' | 'mL'; readonly measure?: IngredientMeasure | undefined };
const inMeasure = (value: number, measure: IngredientMeasure) => Math.round((value / measure.baseAmount) * 100) / 100;
/** "80 g", "1,6 oz", or "1,5 fatia" when the recipe uses the food's own measure. */
export const amountText = (value: number, { unit, measure }: Measured): string => (measure ? measureText(inMeasure(value, measure), measure.measureName) : ingredientAmount(value, unit));
/** The same, only the number: "80", "1,5". */
export const amountNumber = (value: number, { unit, measure }: Measured): string =>
  measure ? new Intl.NumberFormat(lang(), { maximumFractionDigits: 2, useGrouping: false }).format(inMeasure(value, measure)) : ingredientQuantity(value, unit);
/** The same, only the unit: "g", "fatia". */
export const amountUnit = (value: number, of: Measured): string => amountText(value, of).slice(amountNumber(value, of).length).trim();
/** What was typed, in g or mL; null when it cannot be read. */
export function typedAmount(text: string, { unit, measure }: Measured, max = AMOUNT_MAX): number | null {
  if (!measure) return typedIngredient(text, unit, max);
  const typed = parseAmount(withoutThousands(text));
  return typed !== null && typed * measure.baseAmount <= max ? Math.round(typed * measure.baseAmount * 100) / 100 : null;
}
/** Spoken with the field: "gramas", "fatias". */
export const amountUnitName = ({ unit, measure }: Measured): string => (measure ? measureText(2, measure.measureName).replace(/^\S+ /, '') : ingredientUnitName(unit));

/** "+72", "−120", with the sign always. */
export const signed = (value: number) => `${value > 0 ? '+' : '−'}${kcalText(Math.abs(value))}`;

/** "380 kcal · P 29 g · C 43 g · G 11 g". */
export const macrosLine = (m: Macros) => t.menu.plan.macrosLine(kcalText(m.kcal), kcalText(m.proteinG), kcalText(m.carbsG), kcalText(m.fatG));

/** A name inside a sentence: "arroz integral"; an acronym stays as it is. */
export const nameInText = (name: string) => (/^\p{Lu}{2}/u.test(name) ? name : name.charAt(0).toLocaleLowerCase(lang()) + name.slice(1));
const amountOf = (value: number, of: Measured, name: string) => t.menu.amountOfFood(amountText(value, of), nameInText(name));

/** What a member eats of an item: "265 g de arroz", and only the number when it is counted in units ("1,75 ovo"). */
const ownItem = (quantity: number, item: MenuItem) =>
  item.serving?.measureName === 'unit' ? `${amountNumber(quantity, itemMeasure(item))} ${nameInText(item.name)}` : amountOf(quantity, itemMeasure(item), item.name);

/** The quantity typed for an item; null when it cannot be read or the service does not take it. */
export const typedQuantity = (text: string, of: Measured) => typedAmount(text, of, QUANTITY_MAX);

/** How an item is measured: grams and millilitres as an ingredient, and any other in its own measure ("1,75 concha", "1 porção"). */
export const itemMeasure = ({ serving }: Pick<MenuItem, 'serving'>): Measured => {
  if (serving?.measureId === 'gram') return { unit: 'g' };
  if (serving?.measureId === 'milliliter') return { unit: 'mL' };
  return { unit: serving?.baseUnit ?? 'g', measure: { measureId: serving?.measureId ?? 'serving', measureName: serving?.measureName ?? 'serving', baseAmount: 1 } };
};

/** The items by name: up to three, or two and how many are left (RN-ALI-CARDAPIO-026 d). */
export function plateName(names: ReadonlyArray<string>): string {
  const inside = names.map((name, i) => (i > 0 && lang() === 'pt-BR' ? nameInText(name) : name));
  return inside.length > 3 ? t.menu.plateMore(inside[0]!, inside[1]!, String(inside.length - 2)) : listText(inside);
}
export const mealTitle = (meal: Pick<MenuMeal, 'recipeName'> & { readonly items?: ReadonlyArray<{ readonly name: string }> | undefined }) => (meal.items ? plateName(meal.items.map((i) => i.name)) : meal.recipeName);

/**
 * RN-ALI-CARDAPIO-018: "Para você: 60 g de arroz branco cru", only what differs from the recipe, and every item of a meal
 * that has them (RN-ALI-CARDAPIO-026 d); `null` without any.
 */
export function ownAmounts({ items = [], flexibleIngredients = [] }: Pick<MenuMeal, 'items' | 'flexibleIngredients'>, memberId: string): string | null {
  const ingredients = [...flexibleIngredients, ...items.flatMap((i) => i.flexibleIngredients ?? [])].flatMap((i) => {
    const mine = i.members.find((m) => m.memberId === memberId);
    return mine?.adjusted ? [amountOf(mine.amount, i, i.name)] : [];
  });
  const own = items.flatMap((i) => {
    const quantity = i.members.find((m) => m.memberId === memberId)?.quantity ?? i.quantity;
    return quantity > 0 ? [ownItem(quantity, i)] : [];
  });
  return own.length + ingredients.length > 0 ? t.menu.ownAmounts(listText([...own, ...ingredients])) : null;
}

/** What a member eats of a dish being planned: "80 g de arroz", or "1,25 porção" without flexible ingredients. */
export function plannedAmount(meal: PreviewMeal, memberId: string): string {
  const servings = meal.servings.find((s) => s.memberId === memberId)?.servings ?? 1;
  return flexibleAmounts(meal, memberId) ?? `${servingText(servings)} ${servingUnit(servings)}`;
}
const flexibleAmounts = ({ flexibleIngredients }: Pick<PreviewMeal, 'flexibleIngredients'>, memberId: string) =>
  flexibleIngredients?.length ? listText(flexibleIngredients.map((i) => amountOf(i.members.find((m) => m.memberId === memberId)?.amount ?? i.amountPerServing, i, i.name))) : null;
/** The same of an item of the meal: "265 g", "1,75 concha". */
export const plannedItem = (item: PreviewItem, memberId: string): string => flexibleAmounts(item, memberId) ?? amountText(item.members.find((m) => m.memberId === memberId)?.quantity ?? item.quantity, itemMeasure(item));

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

/** The text as the start of a sentence: "leite" → "Leite". */
const sentence = (text: string) => `${text.charAt(0).toLocaleUpperCase(lang())}${text.slice(1)}`;

/** "alergia a amendoim", "dieta vegetariana" of `restrictions:allergen:x,diet:y`. */
export function restrictionCodeName(code: string): string {
  const [kind, id = ''] = code.split(':');
  if (kind === 'allergen') return nameIn(ALLERGENS, id).toLocaleLowerCase(lang());
  if (kind === 'diet') return nameIn(DIETS, id).toLocaleLowerCase(lang());
  return code;
}

export const allergenName = (id: string) => nameIn(ALLERGENS, id).toLocaleLowerCase(lang());
export const dietName = (id: string) => nameIn(DIETS, id).toLocaleLowerCase(lang());

/**
 * What to know before choosing the dish: "Não combina com a dieta de Marina. Contém leite: Guilherme.", and the meals it is
 * for when it is not for this one (RN-ALI-CARDAPIO-021). Null without anything to say.
 */
export function dishNotice(
  dish: Pick<Dish, 'warnings' | 'meals'>,
  meal: Meal,
  members: ReadonlyArray<Member>,
  restrictions: ReadonlyArray<{ readonly memberId: string; readonly diet: string | null; readonly excludedAllergens: ReadonlyArray<string> }>,
): string | null {
  const names = (matches: (r: (typeof restrictions)[number]) => boolean) => listText(members.filter((m) => restrictions.some((r) => r.memberId === m.memberId && matches(r))).map((m) => m.displayName));
  const codes = [...dish.warnings].sort((a, b) => Number(b.startsWith('diet:')) - Number(a.startsWith('diet:')));
  const notices = codes.flatMap((code) => {
    const [kind, id = ''] = code.split(':');
    const who = names((r) => (kind === 'diet' ? r.diet === id : r.excludedAllergens.includes(id)));
    // The restrictions may still be loading: the code alone already says what the dish has.
    if (!who) return [`${sentence(restrictionCodeName(code))}.`];
    return [kind === 'diet' ? t.menu.plan.dietOf(who) : t.menu.plan.containsFor(allergenName(id), who)];
  });
  const other = dish.meals.length > 0 && !servesMeal(dish, meal) ? [t.menu.plan.otherMeal(listText(dish.meals.map(mealInText)))] : [];
  return notices.length + other.length > 0 ? [...notices, ...other].join(' ') : null;
}

/** "e" / "and" list of the locale. */
export const listText = (items: ReadonlyArray<string>) => new Intl.ListFormat(lang(), { type: 'conjunction' }).format(items);

/**
 * The restrictions of everyone at the table, or null while they are still loading or when the read of somebody, or of the member list, failed: the
 * screen does not say who has none, nor leave somebody out, without having read them (DIV-2580, DIV-2582).
 */
export const restrictionsOfAll = <R extends { readonly memberId: string }>(members: ReadonlyArray<Member>, read: ReadonlyArray<R> | undefined): ReadonlyArray<R> | null =>
  read && members.length > 0 && members.every((m) => read.some((r) => r.memberId === m.memberId)) ? read : null;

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
  const empty = of('empty-meal').sort((a, b) => a.date.localeCompare(b.date) || MEALS.indexOf(a.meal) - MEALS.indexOf(b.meal));
  if (empty.length > 0) {
    const [first] = empty as [(typeof empty)[number]];
    const words = [mealInText(first.meal), weekdayInText(first.date)] as const;
    out.push({
      key: 'empty-meals',
      title: empty.length === 1 ? t.menu.emptyMealTitle : t.menu.emptyMealsTitle,
      body: empty.length === 1 ? t.menu.emptyMealBody(words[1], words[0]) : t.menu.emptyMealsBody(String(empty.length), words[0], words[1]),
      codes: empty.map((w) => w.code),
    });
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
