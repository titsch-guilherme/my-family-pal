import { ValidationError } from '@mfp/service-kit';

/** Time zone used when the request has no `X-Time-Zone` header, as in the health service (DEC-120). */
const DEFAULT_TIME_ZONE = 'America/Sao_Paulo';

const isTimeZone = (value: string): boolean => {
  try {
    return Boolean(new Intl.DateTimeFormat('en-US', { timeZone: value }));
  } catch {
    return false;
  }
};

/** Only an IANA name gets through: the value goes to the model and to the services. */
export const timeZoneOf = (header: string | string[] | undefined): string => {
  const value = (Array.isArray(header) ? header[0] : header)?.trim();
  if (!value) return DEFAULT_TIME_ZONE;
  if (value.length > 64 || !isTimeZone(value)) {
    throw new ValidationError('X-Time-Zone must be an IANA time zone (e.g. America/Sao_Paulo).', [{ pointer: 'header:x-time-zone', detail: 'invalid time zone' }]);
  }
  return value;
};
