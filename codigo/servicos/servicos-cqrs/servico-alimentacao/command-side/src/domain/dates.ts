// Local dates (AAAA-MM-DD) as the client sends them (RN-ALI-DIARIO-001: the date of the device of who records). The
// service does not know the member's time zone, so "not in the future" accepts up to one day ahead of UTC: a person in
// UTC+14 is already on the next day while UTC is not.

import { DomainError } from '@mfp/service-kit/errors';

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export const isDate = (value: string): boolean => {
  const m = DATE.exec(value);
  if (!m) return false;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
};

export const addDays = (date: string, days: number): string => {
  const d = new Date(`${date}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const utcDate = (now: Date): string => now.toISOString().slice(0, 10);

/** Today or a past day for the client (RN-ALI-DIARIO-005): 422 `future-date` beyond one day ahead of UTC. */
export const assertNotFuture = (date: string, now: Date): void => {
  if (!isDate(date)) throw new DomainError('invalid-date', 'The date must be AAAA-MM-DD.');
  if (date > addDays(utcDate(now), 1)) throw new DomainError('future-date', 'Only today and past days can be recorded.');
};
