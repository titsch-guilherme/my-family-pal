// Local calendar helpers of the Home (RN-INI-RESUMO-001, -003): everything follows the device clock and time zone,
// never the family's or the server's.

const pad = (n: number) => String(n).padStart(2, '0');

/** Local date `YYYY-MM-DD`. */
export const localDate = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Same local time, `days` later (calendar days, safe across daylight saving changes). */
export function addDays(d: Date, days: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

/** Monday of the local week (`YYYY-MM-DD`), as the menu counts weeks (RF-ALI-CARDAPIO). */
export function weekStartOf(d: Date): string {
  const offset = (d.getDay() + 6) % 7;
  return localDate(addDays(d, -offset));
}

/** Minutes since local midnight. */
export const minuteOfDay = (d: Date): number => d.getHours() * 60 + d.getMinutes();

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export const WEEKDAYS: readonly Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const weekdayOf = (d: Date): Weekday => WEEKDAYS[d.getDay()]!;
