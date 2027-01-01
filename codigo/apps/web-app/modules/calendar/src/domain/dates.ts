// Dates of the calendar: a day is `YYYY-MM-DD` of the device, whatever the hour and the time zone (DEC-1244).

export const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export const WEEK_DAYS = 7;

export const localDate = (at: Date): string => `${String(at.getFullYear()).padStart(4, '0')}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;

export const dateOf = (day: string): Date => {
  const [y = 0, m = 1, d = 1] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (day: string, days: number): string => {
  const at = dateOf(day);
  at.setDate(at.getDate() + days);
  return localDate(at);
};

export const isDate = (value: string | null | undefined): value is string => !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && localDate(dateOf(value)) === value;

/** Days from `a` to `b`, whatever the daylight saving changes in between. */
export const daysBetween = (a: string, b: string): number => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 86_400_000);

export const weekdayOf = (day: string): Weekday => WEEKDAYS[dateOf(day).getDay()] as Weekday;

/** Sunday in both languages of the app, pt-BR and en-US (RN-TAR-CALENDARIO-001). */
export const weekStartOf = (day: string): string => addDays(day, -dateOf(day).getDay());

export const monthOf = (day: string): string => day.slice(0, 7);
/** The first day of the month `months` away. */
export const firstOfMonth = (day: string, months = 0): string => {
  const at = dateOf(day);
  return localDate(new Date(at.getFullYear(), at.getMonth() + months, 1));
};

export const daysFrom = (from: string, count: number): string[] => Array.from({ length: count }, (_, i) => addDays(from, i));

/** The instant of a local `HH:MM` on a day. */
export const instantOf = (day: string, time: string): string => {
  const at = dateOf(day);
  const [h = 0, m = 0] = time.split(':').map(Number);
  at.setHours(h, m, 0, 0);
  return at.toISOString();
};

/** The local `HH:MM` of an instant. */
export const timeOf = (iso: string): string => {
  const at = new Date(iso);
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
};

export const timeZoneOfDevice = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone;
