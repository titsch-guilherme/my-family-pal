import { dayBefore } from '../../../domain/local-date.ts';
import type { Locale } from '../../../domain/message-request.ts';
import { shownFromSi, unitsOf, type UnitChoice } from '../../../domain/units.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import type { MemberContext } from '../../../ports/member-context.ts';
import { FOOD_KINDS, MEASURES, TEXTS, UNIVERSAL_PORTIONS } from './card-lines.generated.ts';

export type TextKey = keyof typeof TEXTS;
export type Params = Readonly<Record<string, string>>;

/** Limit of the contract for the value of a line. */
export const MAX_VALUE = 200;

/** What does not fit ends in an ellipsis, between two items when it can: nobody should think that the line is all there is. */
export const fitted = (text: string, max = MAX_VALUE): string => {
  if (text.length <= max) return text;
  const kept = text.slice(0, max - 2);
  const end = Math.max(kept.lastIndexOf(' · '), kept.lastIndexOf(', '));
  return `${kept.slice(0, end > max / 2 ? end : kept.length).trimEnd()}…`;
};

export const textOf = (key: TextKey, locale: Locale, params: Params = {}, item = 0): string => {
  const lines: readonly string[] = TEXTS[key][locale];
  return (lines[item] ?? '').replace(/\{(\w+)\}/g, (whole, name: string) => params[name] ?? whole).slice(0, MAX_VALUE);
};

/** Pieces of one line of a card. */
export const joined = (...pieces: ReadonlyArray<string | undefined>): string => pieces.filter(Boolean).join(' · ');

export const numberLabel = (value: number, locale: Locale): string => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value);

/** With the year only when it is another one. */
export const dayLabel = (date: string, { locale, today }: Pick<ToolContext, 'locale' | 'today'>): string =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC', ...(date.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }) }).format(new Date(`${date}T00:00:00Z`));

/** For the cards of the conversation. The record of actions is read for 90 days: there, `dayLabel`. */
export const dateLabel = (date: string, context: Pick<ToolContext, 'locale' | 'today'>): string => {
  if (date === context.today) return textOf('goals.dateToday', context.locale);
  if (date === dayBefore(context.today)) return textOf('goals.dateYesterday', context.locale);
  return dayLabel(date, context);
};

export interface Measured {
  readonly measureId?: string | null;
  readonly performanceName?: string | null;
  readonly unit?: string;
}

export const measureLabel = ({ measureId, performanceName }: Measured, locale: Locale): string => (measureId ? MEASURES[measureId]?.[locale] : undefined) ?? performanceName ?? measureId ?? '';

/** Whose card it is: the units are of the person of the chat, also for the data of someone else (RN-IDF-MEMBRO-018). */
export type Reader = { readonly member: Pick<MemberContext, 'units'>; readonly locale: Locale };

/** The unit a measure of the catalog is shown in. */
export const unitShown = (symbol: string, units: UnitChoice): string => (symbol === 'kg' ? units.bodyWeight : symbol === 'cm' ? units.bodyMeasures : symbol);

export const rounded = (value: number): number => Math.round(value * 100) / 100;

/** A value of the catalog of measures, as the screens show it in `unit`. */
export const shownIn = (stored: number, unit: string): number => (unit === 'lb' || unit === 'in' ? shownFromSi(stored, unit) : rounded(stored));

export const withUnit = (shown: number, unit: string, locale: Locale): string => `${numberLabel(shown, locale)}${unit === '%' ? '' : ' '}${unit}`.trim();

/** The services store the unit of the catalog of measures. A performance keeps the unit the person wrote. */
export const amountLabel = (stored: number, { measureId, unit }: Measured, { member, locale }: Reader): string => {
  const inCatalog = measureId ? MEASURES[measureId]?.unit : undefined;
  if (inCatalog === undefined) return withUnit(stored, unit ?? '', locale);
  const symbol = unitShown(inCatalog, unitsOf(member.units, locale));
  return withUnit(shownIn(stored, symbol), symbol, locale);
};

/** The load of a workout, stored in kg. */
export const loadLabel = (loadKg: number, { member, locale }: Reader): string => {
  const unit = unitsOf(member.units, locale).trainingLoad;
  return withUnit(shownIn(loadKg, unit), unit, locale);
};

/** How a food is measured: by weight, or by volume. */
export type FoodBase = 'g' | 'mL';

/** An amount of a food, stored in g or mL. Its nutrients stay in g. */
export const foodAmountLabel = (amount: number, base: FoodBase, { member, locale }: Reader): string => {
  const inOunces = base === 'mL' ? 'fl oz' : 'oz';
  const unit = unitsOf(member.units, locale).food === 'us' ? inOunces : base;
  return withUnit(shownFromSi(amount, unit), unit, locale);
};

export type Meal = 'breakfast' | 'lunch' | 'afternoon_snack' | 'dinner' | 'late_snack';

const MEALS: Readonly<Record<Meal, TextKey>> = {
  breakfast: 'nutrition.breakfast',
  lunch: 'nutrition.lunch',
  afternoon_snack: 'nutrition.afternoonSnack',
  dinner: 'nutrition.dinner',
  late_snack: 'nutrition.lateSnack',
};

export const mealLabel = (meal: Meal, locale: Locale): string => textOf(MEALS[meal], locale);

const PLAIN_UNITS: Readonly<Record<string, FoodBase>> = { gram: 'g', milliliter: 'mL' };

/** Of the one-word names of the catalog; the others stay as they are. */
const plural = (name: string, locale: Locale): string => {
  if (name.includes(' ') || name.endsWith('s')) return name;
  if (locale === 'en-US') return `${name}s`;
  if (name.endsWith('ão')) return name.replace(/ão$/, 'ões');
  if (/[rz]$/.test(name)) return `${name}es`;
  return name.endsWith('l') ? name.replace(/l$/, 'is') : `${name}s`;
};

/** "2 fatias", "200 g", "7.1 oz": the name of a measure is one of the catalog, or what the family wrote for its food. */
export const portionLabel = (quantity: number, measureName: string, reader: Reader): string => {
  const { locale } = reader;
  const plain = PLAIN_UNITS[measureName];
  if (plain) return foodAmountLabel(quantity, plain, reader);
  const many = new Intl.PluralRules(locale).select(quantity) !== 'one';
  const nameOf = (): string => {
    if (measureName === 'serving') return textOf(many ? 'nutrition.servings' : 'nutrition.serving', locale);
    const kind = FOOD_KINDS[measureName]?.[locale].toLocaleLowerCase(locale);
    if (kind) return many ? plural(kind, locale) : kind;
    return UNIVERSAL_PORTIONS[measureName]?.[locale].toLocaleLowerCase(locale) ?? measureName;
  };
  return `${numberLabel(quantity, locale)} ${nameOf()}`;
};

/** A measure that every food has: its id is its name in the diary. */
export const isUniversalPortion = (measureId: string): boolean => measureId in UNIVERSAL_PORTIONS;
