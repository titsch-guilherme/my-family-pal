import { RANGE, type SettingName } from '../../../domain/settings.ts';
import { t } from './texts.ts';

const language = () => document.documentElement.lang || 'pt-BR';

export const whole = (value: number): string => value.toLocaleString(language(), { maximumFractionDigits: 0 });
/** Dollars with cents, without the currency: the texts of the catalog bring it. */
export const cents = (value: number): string => value.toLocaleString(language(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const settingValue = (setting: SettingName, value: number): string => (setting === 'monthlyCap' ? cents(value) : whole(value));
export const settingRange = (setting: SettingName): string => t.opsUsage.range(settingValue(setting, RANGE[setting].min), settingValue(setting, RANGE[setting].max));

/** What the operator typed, in the format of the language; `null` when it is not a number the field takes. */
export const parseSetting = (setting: SettingName, typed: string): number | null => {
  const parts = new Intl.NumberFormat(language()).formatToParts(1234567.8);
  const group = parts.find((p) => p.type === 'group')?.value ?? ',';
  const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
  const [integer = '', fraction, ...rest] = typed.trim().split(decimal);
  // Groups of three only: a "1.5" typed in pt-BR must not become 15.
  const digits = /^\d+$/.test(integer) ? integer : integer.split(group).every((g, i) => (i === 0 ? /^\d{1,3}$/ : /^\d{3}$/).test(g)) ? integer.split(group).join('') : null;
  if (digits === null || rest.length > 0) return null;
  if (fraction !== undefined && !(setting === 'monthlyCap' && /^\d{1,2}$/.test(fraction))) return null;
  return Number(`${digits}.${fraction ?? '0'}`);
};

/** `YYYY-MM-DD` and `YYYY-MM` are days of the calendar, not instants: no time zone moves them. */
const calendarDay = (value: string): Date => {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const fullDate = (value: string | Date): string =>
  (typeof value === 'string' ? calendarDay(value) : value).toLocaleDateString(language(), { day: '2-digit', month: '2-digit', year: 'numeric' });
export const dayAndMonth = (value: string): string => calendarDay(value).toLocaleDateString(language(), { day: '2-digit', month: '2-digit' });
/** The year only when it is not this one. */
export const nearDay = (value: string): string => (calendarDay(value).getFullYear() === new Date().getFullYear() ? dayAndMonth(value) : fullDate(value));
export const dateAndTime = (value: Date): string => `${fullDate(value)}, ${value.toLocaleTimeString(language(), { hour: '2-digit', minute: '2-digit' })}`;
/** The hour matters only on the day itself. The catalog has no "hoje" for this module; Intl names it in the language. */
export const moment = (value: Date): string => {
  if (value.toDateString() !== new Date().toDateString()) return fullDate(value);
  const today = new Intl.RelativeTimeFormat(language(), { numeric: 'auto' }).format(0, 'day');
  return `${today}, ${value.toLocaleTimeString(language(), { hour: '2-digit', minute: '2-digit' })}`;
};
export const monthName = (value: string | Date): string =>
  (typeof value === 'string' ? calendarDay(value) : value).toLocaleDateString(language(), { month: 'long', year: 'numeric' });
