import { DomainError } from '@mfp/service-kit/errors';

// The client's local calendar (DEC-333, as DEC-120 in the health service). Every call to `/api/nutrition` carries
// `X-Time-Zone` with the device's IANA time zone; "today" is computed in it (RN-ALI-DIARIO-001: the date of the device
// of who records). This is the ONLY place that turns an instant into a calendar date.

/** Time zone used when the request has no `X-Time-Zone` header. */
export const DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

const formatters = new Map<string, Intl.DateTimeFormat>();

const formatterOf = (timeZone: string): Intl.DateTimeFormat | undefined => {
  const cached = formatters.get(timeZone);
  if (cached) return cached;
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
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

/** Local date (YYYY-MM-DD) of an instant in the time zone. */
export const localDateOf = (instant: Date, timeZone: string = DEFAULT_TIME_ZONE): string => {
  const formatter = formatterOf(timeZone) ?? (formatterOf(DEFAULT_TIME_ZONE) as Intl.DateTimeFormat);
  const parts = Object.fromEntries(formatter.formatToParts(instant).map((p) => [p.type, p.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};
