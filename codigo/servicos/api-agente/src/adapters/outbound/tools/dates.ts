import type { Locale } from '../../../domain/message-request.ts';
import { textOf } from './labels.ts';

export const daysAfter = (date: string, days: number): string => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** "7 a 13 de dezembro". */
export const rangeOf = (weekStart: string, locale: Locale): string => {
  const end = daysAfter(weekStart, 6);
  const monthOf = (date: string): string => new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  const dayOf = (date: string): string => String(Number(date.slice(8)));
  return monthOf(weekStart) === monthOf(end)
    ? textOf('menu.rangeSameMonth', locale, { start: dayOf(weekStart), end: dayOf(end), month: monthOf(end) })
    : textOf('menu.rangeTwoMonths', locale, { start: dayOf(weekStart), startMonth: monthOf(weekStart), end: dayOf(end), endMonth: monthOf(end) });
};
