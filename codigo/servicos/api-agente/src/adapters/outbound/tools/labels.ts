import { dayBefore } from '../../../domain/local-date.ts';
import type { Locale } from '../../../domain/message-request.ts';
import type { ToolContext } from '../../../ports/tools.ts';
import { MEASURES, TEXTS } from './card-lines.generated.ts';

export type TextKey = keyof typeof TEXTS;
export type Params = Readonly<Record<string, string>>;

/** Limit of the contract for the value of a line. */
export const MAX_VALUE = 200;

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

/** In the unit of the catalog of measures: the one the services store. */
export const amountLabel = (value: number, { measureId, unit }: Measured, locale: Locale): string => {
  const symbol = (measureId ? MEASURES[measureId]?.unit : undefined) ?? unit ?? '';
  return `${numberLabel(value, locale)}${symbol === '%' ? '' : ' '}${symbol}`.trim();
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
