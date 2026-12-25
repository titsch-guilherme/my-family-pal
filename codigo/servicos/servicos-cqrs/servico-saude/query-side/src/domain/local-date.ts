import { DomainError } from '@mfp/service-kit/errors';

// The client's local calendar (DEC-120). Every call to `/api/health` carries `X-Time-Zone` with the device's IANA time
// zone; "today", the weekday and the local clock of `PlanDay.time` are computed in it. This is the ONLY module that
// turns an instant into a calendar date (tests/architecture.test.ts forbids UTC dates anywhere else).

/** Time zone used when the request has no `X-Time-Zone` header. */
export const DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

const formatters = new Map<string, Intl.DateTimeFormat>();

const formatterOf = (timeZone: string): Intl.DateTimeFormat | undefined => {
  const cached = formatters.get(timeZone);
  if (cached) return cached;
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    formatters.set(timeZone, formatter);
    return formatter;
  } catch {
    return undefined;
  }
};

/** Time zone of a request from its `X-Time-Zone` header; 400 `invalid-time-zone` when it is not an IANA zone. */
export const timeZoneOf = (header: string | string[] | undefined): string => {
  const value = (Array.isArray(header) ? header[0] : header)?.trim();
  if (!value) return DEFAULT_TIME_ZONE;
  if (value.length > 64 || !formatterOf(value)) {
    throw new DomainError('invalid-time-zone', 'X-Time-Zone must be an IANA time zone (e.g. America/Sao_Paulo).', 400, [
      { pointer: 'header:x-time-zone', detail: 'invalid time zone' },
    ]);
  }
  return value;
};

/** The local calendar at an instant: date (YYYY-MM-DD), weekday (0 = monday) and clock (HH:MM). */
export interface LocalNow {
  readonly date: string;
  readonly weekday: number;
  readonly time: string;
}

const WEEKDAY_INDEX: Readonly<Record<string, number>> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

export const localNow = (instant: Date, timeZone: string): LocalNow => {
  const formatter = formatterOf(timeZone) ?? (formatterOf(DEFAULT_TIME_ZONE) as Intl.DateTimeFormat);
  const parts = Object.fromEntries(formatter.formatToParts(instant).map((p) => [p.type, p.value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: WEEKDAY_INDEX[parts.weekday as string] ?? 0,
    time: `${parts.hour}:${parts.minute}`,
  };
};

/** Local date (YYYY-MM-DD) of an instant (ISO string or Date) in the time zone. */
export const localDateOf = (instant: Date | string, timeZone: string): string =>
  localNow(typeof instant === 'string' ? new Date(instant) : instant, timeZone).date;

/** Whole years from a birth date to a date, both YYYY-MM-DD (the age on that date; negative for a future birth). */
export const ageOn = (birthDate: string, date: string): number => {
  const [by, bm, bd] = birthDate.split('-').map(Number) as [number, number, number];
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
};

const NOON_UTC = (date: string): Date => new Date(`${date}T12:00:00Z`);

/** Weekday of a calendar date (0 = monday), whatever the time zone. */
export const weekdayOf = (date: string): number => (NOON_UTC(date).getUTCDay() + 6) % 7;

/** Whole days from one calendar date to another (negative when `to` comes first). */
export const daysBetween = (from: string, to: string): number => Math.round((NOON_UTC(to).getTime() - NOON_UTC(from).getTime()) / 86_400_000);

/** The calendar date `days` after `date` (YYYY-MM-DD). */
export const addDays = (date: string, days: number): string => new Date(NOON_UTC(date).getTime() + days * 86_400_000).toISOString().slice(0, 10);

/** Orders two ISO instants. They may come with different offsets, so their text does not tell which one is first. */
export const compareInstants = (a: string, b: string): number => Date.parse(a) - Date.parse(b);
